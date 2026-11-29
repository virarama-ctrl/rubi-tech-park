import './src/server/env';
import express, { Request, Response, NextFunction } from 'express';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { crmStorage } from './src/server/storage';
import {
  verifyPassword,
  createSession,
  validateSession,
  destroySession,
  extractBearerToken,
  AdminSession
} from './src/server/auth';
import {
  sanitizeText,
  sanitizeEmail,
  sanitizePhone,
  isHoneypotTriggered
} from './src/server/sanitizer';
import { enquiryRateLimiter, authRateLimiter } from './src/server/rateLimiter';
import { validateLeadForm } from './src/utils/validation';
import { LeadFormData } from './src/types';
import { LeadStatus } from './src/types/crm';
import {
  paymentManager,
  BUSINESS_UPI_ID,
  BUSINESS_NAME,
  TRUSTED_PRICING_CATALOG,
  SUBSCRIPTION_CATALOG,
  getRazorpayConfigStatus,
  getRazorpayHealthStatus,
  verifyRazorpayWebhookSignature
} from './src/server/payments';
import {
  formatBusinessWhatsAppNotification,
  generateBusinessWhatsAppLink,
  sendBusinessEmailNotification,
  BUSINESS_WHATSAPP_NUMBER,
  BUSINESS_EMAIL
} from './src/server/notifications';
import { processCustomerChat } from './src/server/gemini';
import { firebaseCRM } from './src/server/firebaseService';

function resolveServerPort(): number {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--port' && args[i + 1]) {
      const parsed = parseInt(args[i + 1], 10);
      if (!Number.isNaN(parsed) && parsed > 0) return parsed;
    }
    if (args[i].startsWith('--port=')) {
      const parsed = parseInt(args[i].split('=')[1], 10);
      if (!Number.isNaN(parsed) && parsed > 0) return parsed;
    }
  }
  const envPort = process.env.PORT;
  const nginxPort = process.env.NGINX_PORT;
  const defaultAppPort = process.env.DEFAULT_APP_PORT || '3000';
  if (envPort && nginxPort && envPort === nginxPort) {
    return parseInt(defaultAppPort, 10) || 3000;
  }
  return parseInt(envPort || defaultAppPort || '3000', 10) || 3000;
}

function resolveServerHost(): string {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--host' && args[i + 1]) {
      return args[i + 1];
    }
    if (args[i].startsWith('--host=')) {
      return args[i].split('=')[1];
    }
  }
  return '0.0.0.0';
}

const app = express();
const PORT = resolveServerPort();
const HOST = resolveServerHost();

app.use(
  express.json({
    limit: '1mb',
    verify: (req: any, _res, buf) => {
      req.rawBody = buf;
    }
  })
);

// Helper to get real client IP behind proxies
function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || '127.0.0.1';
}

// Security Middleware: Require Admin Authentication
interface AuthenticatedRequest extends Request {
  adminSession?: AdminSession;
}

function requireAdminAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const token = extractBearerToken(authHeader);

  if (!token) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Authentication token is missing. Please sign in to the RUBI TECH PARK CRM admin console.'
    });
    return;
  }

  const session = validateSession(token);
  if (!session) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Your session has expired or is invalid. Please sign in again.'
    });
    return;
  }

  req.adminSession = session;
  next();
}

// -------------------------------------------------------------
// Public Endpoints & Lead Form Submission
// -------------------------------------------------------------

// In-memory cache for duplicate prevention within 15 seconds
interface CachedSubmission {
  timestamp: number;
  referenceId: string;
  lead: any;
}
const recentSubmissions = new Map<string, CachedSubmission>();

// Cleanup old cache entries every 5 minutes (unref so tests & serverless shut down cleanly)
const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, val] of recentSubmissions.entries()) {
    if (now - val.timestamp > 60000) {
      recentSubmissions.delete(key);
    }
  }
}, 300000);
cleanupTimer.unref?.();

/**
 * Common lead submission processor supporting both camelCase and snake_case payloads
 */
async function handleLeadSubmission(req: Request, res: Response) {
  const ip = getClientIp(req);

  // 1. Rate Limiting Check
  const rateLimit = enquiryRateLimiter.check(ip);
  if (!rateLimit.allowed) {
    res.status(429).json({
      error: 'Too Many Requests',
      message: `Enquiry rate limit exceeded. Please wait ${rateLimit.retryAfterSeconds} seconds before submitting again.`
    });
    return;
  }

  // 2. Bot / Honeypot Check
  if (isHoneypotTriggered(req.body) || req.body.honeypot) {
    // Silently acknowledge without polluting the database
    res.status(200).json({
      success: true,
      referenceId: `RTP-${new Date().getFullYear()}-SPAM-TRAP`,
      message: 'Enquiry received.'
    });
    return;
  }

  // 3. Extract and Sanitize Inputs (support camelCase and snake_case)
  const fullName = sanitizeText(req.body.fullName || req.body.customer_name || req.body.name);
  const businessName = sanitizeText(req.body.businessName || req.body.business_name || '');
  const email = sanitizeEmail(req.body.email);
  const phone = sanitizePhone(req.body.phone || req.body.phone_number || req.body.mobileNumber || req.body.mobile);
  const whatsappNumber = sanitizePhone(req.body.whatsappNumber || req.body.whatsapp_number || phone);
  const customerType = sanitizeText(req.body.customerType || req.body.customer_type || 'Business / Individual');
  const serviceCategory = sanitizeText(req.body.serviceCategory || req.body.service_category || 'General');
  const selectedService = sanitizeText(req.body.selectedService || req.body.selected_service || req.body.requiredService || req.body.service_interested || 'General Inquiry');
  const projectDescription = sanitizeText(req.body.projectDescription || req.body.customerRequirement || req.body.requirement || req.body.message || '');
  const businessType = req.body.businessType || 'other';
  const preferredContactMethod = req.body.preferredContactMethod || 'WhatsApp';
  const sourcePage = sanitizeText(req.body.source || req.body.source_page || 'Website');

  // Booking payment rules: If category is E-Services or booking requested, set booking amount to ₹236 (₹200 + ₹36 GST)
  const isEService = serviceCategory.toLowerCase().includes('e-service') ||
    sourcePage.toLowerCase().includes('e-service') ||
    req.body.isEService === true ||
    Boolean(req.body.bookingAmount);

  const bookingAmount = isEService ? 236 : (req.body.bookingAmount ? Number(req.body.bookingAmount) : undefined);
  const bookingPaymentStatus = req.body.bookingPaymentStatus || (isEService ? 'Pending' : undefined);
  const balanceAmount = req.body.balanceAmount ? Number(req.body.balanceAmount) : undefined;
  const consentAgreed = req.body.consentAgreed ?? req.body.consent_agreed ?? true;

  // 4. Duplicate Prevention (15-second window)
  const dedupKey = `${phone}_${email}`.toLowerCase();
  const existing = recentSubmissions.get(dedupKey);
  const now = Date.now();
  if (existing && now - existing.timestamp < 15000) {
    const waUrl = generateBusinessWhatsAppLink(existing.lead);
    res.status(200).json({
      success: true,
      referenceId: existing.referenceId,
      lead: existing.lead,
      duplicate: true,
      whatsappNotificationUrl: waUrl,
      message: 'Your enquiry was already received. A representative will contact you shortly.'
    });
    return;
  }

  // 5. Server-side Validation
  const errors: Record<string, string> = {};
  if (!fullName || fullName.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!email || !emailRegex.test(email)) {
    errors.email = 'Please provide a valid business email address.';
  }
  const digitsOnly = phone.replace(/\D/g, '');
  const indianMobileRegex = /^(?:(?:\+|0{0,2})91(\s*[-]\s*)?|[0]?)?[6-9]\d{9}$/;
  if (!phone || !indianMobileRegex.test(digitsOnly)) {
    errors.phone = 'Please provide a valid 10-digit Indian mobile number.';
  }
  if (!selectedService) {
    errors.requiredService = 'Please select a service.';
  }

  if (Object.keys(errors).length > 0) {
    res.status(400).json({
      error: 'Validation Failed',
      message: 'The submitted inquiry failed server-side validation.',
      errors
    });
    return;
  }

  // 6. Save to Firebase Firestore (Primary CRM Database) + Local Backup
  try {
    const refId = `RTP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const leadPayload = {
      enquiryId: refId,
      referenceNumber: refId,
      customerName: fullName,
      businessName: businessName,
      mobileNumber: phone,
      whatsappNumber: whatsappNumber || phone,
      email: email,
      customerType: customerType,
      serviceCategory: serviceCategory,
      selectedService: selectedService,
      requirement: projectDescription,
      source: sourcePage,
      status: 'New',
      consentStatus: consentAgreed,
      bookingAmount: bookingAmount,
      paymentStatus: bookingPaymentStatus || 'Pending',
      internalNotes: '',
      notes: [],
      activityHistory: [
        {
          id: `act_${Date.now()}`,
          action: 'STATUS_CHANGE',
          details: `Enquiry [${refId}] registered from ${ip} via ${sourcePage}.`,
          timestamp: new Date().toISOString()
        }
      ]
    };

    // Save to Firestore crm_leads collection
    const firestoreResult = await firebaseCRM.createLead(leadPayload);

    // Also mirror to crmStorage for local persistence backup
    try {
      crmStorage.createLead(
        {
          fullName,
          phone,
          whatsappNumber: whatsappNumber || phone,
          email,
          businessName,
          customerType,
          serviceCategory,
          selectedService,
          projectDescription,
          businessType: businessType as any,
          preferredContactMethod: preferredContactMethod as any,
          sourcePage,
          bookingAmount,
          bookingPaymentStatus: bookingPaymentStatus as any,
          balanceAmount,
          consentAgreed
        },
        ip
      );
    } catch (mirrorErr) {
      console.warn('Local mirror storage non-blocking warning:', mirrorErr);
    }

    const formattedNotification = formatBusinessWhatsAppNotification({
      ...leadPayload,
      fullName: leadPayload.customerName,
      phone: leadPayload.mobileNumber,
      selectedService: leadPayload.selectedService,
      customerRequirement: leadPayload.requirement
    } as any);

    const whatsappNotificationUrl = generateBusinessWhatsAppLink({
      ...leadPayload,
      fullName: leadPayload.customerName,
      phone: leadPayload.mobileNumber,
      selectedService: leadPayload.selectedService,
      customerRequirement: leadPayload.requirement
    } as any);

    // Fire server-side email notification logging asynchronously
    sendBusinessEmailNotification(firestoreResult.lead as any, ip).catch((mailErr) => {
      console.warn('[EMAIL NOTIFY NON-BLOCKING ERROR]:', mailErr);
    });

    // Record for duplicate detection
    recentSubmissions.set(dedupKey, {
      timestamp: now,
      referenceId: refId,
      lead: firestoreResult.lead
    });

    res.status(201).json({
      success: true,
      referenceId: refId,
      lead: firestoreResult.lead,
      storage: 'firestore',
      collection: 'crm_leads',
      whatsappNotificationUrl,
      formattedNotification,
      bookingDetails: isEService ? {
        baseCharge: 200,
        gstRatePercent: 18,
        gstAmount: 36,
        totalBookingAmount: 236,
        paymentStatus: 'Pending',
        notice: 'Book your e-service by paying ₹236 (₹200 + 18% GST). The remaining service charges will be communicated after reviewing your requirements and collected after completion of the work. Applicable government fees and additional charges, if any, will be informed separately.'
      } : undefined,
      message: 'Enquiry recorded in Firebase Cloud Firestore (crm_leads).'
    });
  } catch (err) {
    console.error('Error recording lead:', err);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Unable to save enquiry at this moment. Please try again or reach out on WhatsApp.'
    });
  }
}

/**
 * Public Lead Form Submission - Endpoints
 */
app.post('/api/enquiries', handleLeadSubmission);
app.post('/api/leads', handleLeadSubmission);

/**
 * AI Customer Support Chatbot Endpoint (Powered by Google Gemini API)
 * POST /api/chat
 */
app.post('/api/chat', async (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const rateLimit = enquiryRateLimiter.check(ip);
  if (!rateLimit.allowed) {
    res.status(429).json({
      error: 'Too Many Requests',
      reply: 'You have sent several messages in a short time. Please wait a moment or reach out directly to our WhatsApp support at +91 82205 50829.',
      source: 'fallback'
    });
    return;
  }

  const { message, history } = req.body;
  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    res.status(400).json({
      error: 'Bad Request',
      message: 'A message string is required.'
    });
    return;
  }

  try {
    const chatHistory = Array.isArray(history) ? history : [];
    const response = await processCustomerChat(chatHistory, message);
    res.status(200).json({
      success: true,
      ...response
    });
  } catch (err: any) {
    console.error('Chat endpoint error:', err);
    res.status(500).json({
      success: false,
      reply: 'Our AI consultant is temporarily busy. You can speak directly with our team on WhatsApp: +91 82205 50829.',
      source: 'fallback'
    });
  }
});

// -------------------------------------------------------------
// Online Payment & Subscription Endpoints (Razorpay + UPI)
// -------------------------------------------------------------

/**
 * Safe Gateway Health & Configuration Check (Reports ONLY presence booleans & mode — NEVER returns credential values)
 * GET /api/payments/health
 */
app.get('/api/payments/health', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const health = getRazorpayHealthStatus();
  res.status(200).json({
    success: true,
    ...health
  });
});

app.all('/api/payments/health', (req: Request, res: Response) => {
  res.setHeader('Allow', 'GET');
  res.status(405).json({
    success: false,
    error: 'Method Not Allowed',
    message: `Method ${req.method} is not allowed on /api/payments/health. Use HTTP GET.`
  });
});

/**
 * Public Gateway Readiness Config (Never exposes secrets)
 * GET /api/payments/config
 */
app.get('/api/payments/config', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const status = getRazorpayConfigStatus();
  res.status(200).json({
    success: true,
    gatewayConfigured: status.gatewayConfigured,
    canCreateOrder: status.canCreateOrder,
    mode: status.mode,
    keyType: status.keyType,
    modeMatchesKey: status.modeMatchesKey,
    issueCode: status.issueCode,
    status: status.status,
    message: status.message,
    razorpayKeyId: status.keyId,
    businessUpiId: BUSINESS_UPI_ID,
    businessName: BUSINESS_NAME
  });
});

/**
 * Get Pricing Catalog & Payment Configuration
 * GET /api/payments/catalog
 */
app.get('/api/payments/catalog', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    catalog: TRUSTED_PRICING_CATALOG,
    subscriptionCatalog: SUBSCRIPTION_CATALOG,
    businessUpiId: BUSINESS_UPI_ID,
    businessName: BUSINESS_NAME
  });
});

/**
 * Get Subscription Plans Catalog
 * GET /api/subscriptions/catalog
 */
app.get('/api/subscriptions/catalog', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    catalog: SUBSCRIPTION_CATALOG
  });
});

/**
 * Razorpay Standard Checkout Order Endpoint
 * POST /api/create-order
 * Validates amount (>= 100 paise), currency (INR), and receipt, creates Razorpay order via server keys,
 * and returns order ID, amount (paise), and currency without exposing secrets.
 */
app.post('/api/create-order', async (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const {
    planId,
    amount,
    currency,
    receipt,
    customerName,
    customerEmail,
    customerPhone,
    customerBusiness,
    leadId,
    bookingId,
    paymentMethod
  } = req.body || {};

  try {
    const result = await paymentManager.createStandardRazorpayOrder({
      planId: typeof planId === 'string' && planId.trim() ? planId.trim() : undefined,
      amount,
      currency,
      receipt,
      customerName: customerName ? sanitizeText(String(customerName)) : undefined,
      customerEmail: customerEmail ? sanitizeEmail(String(customerEmail)) : undefined,
      customerPhone: customerPhone ? sanitizePhone(String(customerPhone)) : undefined,
      customerBusiness: customerBusiness ? sanitizeText(String(customerBusiness)) : undefined,
      leadId: typeof leadId === 'string' && leadId.trim() ? sanitizeText(leadId) : undefined,
      bookingId: typeof bookingId === 'string' && bookingId.trim() ? sanitizeText(bookingId) : undefined,
      paymentMethod: paymentMethod || 'razorpay_checkout',
      ipAddress: ip
    });

    res.status(201).json({
      success: true,
      id: result.id,
      orderId: result.orderId,
      amount: result.amount,
      currency: result.currency,
      receipt: result.receipt,
      order: result.order
    });
  } catch (err: any) {
    const rawMsg = String(err?.message || 'Unable to create Razorpay order.');
    const activeSecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
    const safeMsg = activeSecret ? rawMsg.split(activeSecret).join('[REDACTED]') : rawMsg;

    if (safeMsg.startsWith('RAZORPAY_NOT_CONFIGURED:')) {
      const rest = safeMsg.slice('RAZORPAY_NOT_CONFIGURED:'.length);
      const colonIdx = rest.indexOf(':');
      const issueCode = colonIdx !== -1 ? rest.slice(0, colonIdx).trim() : 'CREDENTIALS_MISSING';
      const detail = colonIdx !== -1 ? rest.slice(colonIdx + 1).trim() : rest.trim();
      res.status(503).json({
        success: false,
        error: 'Gateway Not Configured',
        code: issueCode,
        message:
          detail ||
          'Razorpay server credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured.'
      });
      return;
    }
    if (safeMsg.startsWith('VALIDATION_ERROR:')) {
      res.status(400).json({
        success: false,
        error: 'Validation Failed',
        message: safeMsg.replace('VALIDATION_ERROR:', '').trim()
      });
      return;
    }
    console.error('Error in POST /api/create-order:', safeMsg);
    res.status(502).json({
      success: false,
      error: 'Order Creation Failed',
      message: safeMsg
    });
  }
});

app.all('/api/create-order', (req: Request, res: Response) => {
  res.setHeader('Allow', 'POST');
  res.status(405).json({
    success: false,
    error: 'Method Not Allowed',
    message: `Method ${req.method} is not allowed on /api/create-order. Use HTTP POST with a JSON body.`
  });
});

/**
 * Create Payment Order (Server calculates trusted amount + 18% GST)
 * POST /api/payments/create-order
 */
app.post('/api/payments/create-order', async (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const {
    planId,
    customerName,
    customerEmail,
    customerPhone,
    customerBusiness,
    leadId,
    bookingId,
    paymentMethod
  } = req.body;

  if (!planId || !customerName || !customerEmail || !customerPhone) {
    res.status(400).json({
      error: 'Validation Failed',
      message: 'Plan ID, customer name, email, and phone number are required.'
    });
    return;
  }

  const sanitizedEmail = sanitizeEmail(customerEmail);
  const sanitizedPhone = sanitizePhone(customerPhone);
  const sanitizedName = sanitizeText(customerName);
  const sanitizedBusiness = customerBusiness ? sanitizeText(customerBusiness) : undefined;
  const config = getRazorpayConfigStatus();

  try {
    const order = await paymentManager.createOrder({
      planId,
      customerName: sanitizedName,
      customerEmail: sanitizedEmail,
      customerPhone: sanitizedPhone,
      customerBusiness: sanitizedBusiness,
      leadId: typeof leadId === 'string' && leadId.trim() ? sanitizeText(leadId) : undefined,
      bookingId: typeof bookingId === 'string' && bookingId.trim() ? sanitizeText(bookingId) : undefined,
      paymentMethod: paymentMethod || 'upi_qr',
      ipAddress: ip
    });

    const upiIntentUri = paymentManager.generateUpiIntentUri(order.orderRef, order.totalAmountINR);

    res.status(201).json({
      success: true,
      order,
      orderId: order.gatewayOrderId,
      amount: order.amountPaise || Math.round(order.totalAmountINR * 100),
      currency: order.currency || 'INR',
      receipt: order.orderRef,
      upiIntentUri,
      businessUpiId: BUSINESS_UPI_ID,
      businessName: BUSINESS_NAME,
      gatewayConfigured: config.gatewayConfigured,
      razorpayKeyId: config.keyId,
      mode: config.mode,
      message: 'Order created successfully with verified pricing.'
    });
  } catch (err: any) {
    console.error('Error creating payment order:', err);
    res.status(500).json({
      error: 'Order Creation Failed',
      message: err?.message || 'Unable to initiate order at this time. Please try again.'
    });
  }
});

/**
 * Create Software Subscription + Initial Mandate Order
 * POST /api/subscriptions/create
 */
app.post('/api/subscriptions/create', async (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const {
    planId,
    billingCycle,
    customerName,
    customerEmail,
    customerPhone,
    customerBusiness,
    paymentMethod,
    autoRenewConsent
  } = req.body;

  if (!planId || !billingCycle || !customerName || !customerEmail || !customerPhone) {
    res.status(400).json({
      error: 'Validation Failed',
      message: 'Plan ID, billing cycle, customer name, email, and phone number are required.'
    });
    return;
  }

  if (billingCycle !== 'monthly' && billingCycle !== 'yearly') {
    res.status(400).json({
      error: 'Validation Failed',
      message: 'Billing cycle must be monthly or yearly.'
    });
    return;
  }

  if (autoRenewConsent !== true) {
    res.status(400).json({
      error: 'Consent Required',
      message: 'You must explicitly agree to recurring auto-renewal terms before starting a subscription.'
    });
    return;
  }

  const config = getRazorpayConfigStatus();

  try {
    const { subscription, initialOrder } = await paymentManager.createSubscription({
      planId,
      billingCycle,
      customerName: sanitizeText(customerName),
      customerEmail: sanitizeEmail(customerEmail),
      customerPhone: sanitizePhone(customerPhone),
      customerBusiness: customerBusiness ? sanitizeText(customerBusiness) : undefined,
      paymentMethod: paymentMethod || 'upi_mandate',
      autoRenewConsent: true,
      ipAddress: ip
    });

    const upiIntentUri = paymentManager.generateUpiIntentUri(
      initialOrder.orderRef,
      initialOrder.totalAmountINR
    );

    res.status(201).json({
      success: true,
      subscription,
      order: initialOrder,
      upiIntentUri,
      businessUpiId: BUSINESS_UPI_ID,
      businessName: BUSINESS_NAME,
      gatewayConfigured: config.gatewayConfigured,
      razorpayKeyId: config.keyId,
      mode: config.mode,
      message: 'Subscription order created. Complete payment/mandate verification to activate.'
    });
  } catch (err: any) {
    console.error('Error creating subscription:', err);
    res.status(400).json({
      error: 'Subscription Creation Failed',
      message: err?.message || 'Unable to create subscription right now.'
    });
  }
});

/**
 * Submit Manual UPI Payment Reference (UTR)
 * Order is moved to 'pending_verification' until confirmed by admin
 * POST /api/payments/submit-manual-upi
 */
app.post('/api/payments/submit-manual-upi', (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const { orderRef, utr } = req.body;

  if (!orderRef || !utr) {
    res.status(400).json({
      error: 'Bad Request',
      message: 'Order reference and UTR/Bank Reference are required.'
    });
    return;
  }

  const result = paymentManager.submitManualUpiPayment(orderRef, utr, ip);
  if (!result.success) {
    res.status(400).json({ error: 'Submission Error', message: result.message });
    return;
  }

  res.status(200).json({
    success: true,
    payment: result.payment,
    message: result.message
  });
});

/**
 * Shared Razorpay Payment Signature Verification Handler
 * Accepts both Razorpay standard keys (razorpay_order_id, razorpay_payment_id, razorpay_signature)
 * and internal camelCase aliases (gatewayOrderId, gatewayPaymentId, gatewaySignature).
 */
async function handleVerifyRazorpayPayment(req: Request, res: Response) {
  const ip = getClientIp(req);
  const body = req.body || {};
  const orderRef = typeof body.orderRef === 'string' ? body.orderRef.trim() : undefined;
  const gatewayOrderId = String(body.razorpay_order_id || body.gatewayOrderId || '').trim();
  const gatewayPaymentId = String(body.razorpay_payment_id || body.gatewayPaymentId || '').trim();
  const gatewaySignature = String(body.razorpay_signature || body.gatewaySignature || '').trim();
  const leadId = typeof body.leadId === 'string' ? sanitizeText(body.leadId) : undefined;
  const bookingId = typeof body.bookingId === 'string' ? sanitizeText(body.bookingId) : undefined;

  if (!gatewayOrderId || !gatewayPaymentId || !gatewaySignature) {
    res.status(400).json({
      error: 'Bad Request',
      message:
        'razorpay_order_id, razorpay_payment_id, and razorpay_signature are required for backend verification.'
    });
    return;
  }

  try {
    const result = await paymentManager.verifyGatewayPayment({
      orderRef,
      gatewayOrderId,
      gatewayPaymentId,
      gatewaySignature,
      leadId,
      bookingId,
      ipAddress: ip
    });

    if (!result.success) {
      const statusCode = result.notConfigured ? 503 : result.conflict ? 409 : 400;
      res.status(statusCode).json({
        success: false,
        error: result.conflict
          ? 'Duplicate Payment Rejected'
          : result.notConfigured
          ? 'Gateway Not Configured'
          : 'Signature Verification Failed',
        message: result.message
      });
      return;
    }

    res.status(200).json({
      success: true,
      verified: true,
      alreadyProcessed: Boolean(result.alreadyProcessed),
      linkedLeadId: result.linkedLeadId || null,
      receiptNumber: result.payment?.receiptNumber,
      payment: result.payment,
      message: result.message
    });
  } catch (err: any) {
    console.error('Error verifying payment signature:', err);
    res.status(500).json({
      error: 'Verification Error',
      message: err?.message || 'Unable to verify payment signature.'
    });
  }
}

app.post('/api/verify-payment', handleVerifyRazorpayPayment);
app.post('/api/payments/verify-gateway', handleVerifyRazorpayPayment);

app.all(['/api/verify-payment', '/api/payments/verify-gateway'], (req: Request, res: Response) => {
  res.setHeader('Allow', 'POST');
  res.status(405).json({
    success: false,
    error: 'Method Not Allowed',
    message: `Method ${req.method} is not allowed on ${req.path}. Use HTTP POST with a JSON body.`
  });
});

/**
 * Verify Razorpay Subscription Mandate Signature
 * POST /api/subscriptions/verify-mandate
 */
app.post('/api/subscriptions/verify-mandate', (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const {
    subscriptionRef,
    orderRef,
    gatewayPaymentId,
    gatewaySubscriptionId,
    gatewayOrderId,
    gatewaySignature
  } = req.body;

  if (!subscriptionRef || !gatewayPaymentId || !gatewaySignature) {
    res.status(400).json({
      error: 'Bad Request',
      message: 'subscriptionRef, gatewayPaymentId, and gatewaySignature are required.'
    });
    return;
  }

  const result = paymentManager.verifySubscriptionMandate({
    subscriptionRef,
    orderRef,
    gatewayPaymentId,
    gatewaySubscriptionId,
    gatewayOrderId,
    gatewaySignature,
    ipAddress: ip
  });

  if (!result.success) {
    res.status(400).json({ error: 'Mandate Verification Failed', message: result.message });
    return;
  }

  res.status(200).json({
    success: true,
    subscription: result.subscription,
    payment: result.payment,
    message: result.message
  });
});

/**
 * Customer Subscription Lookup (Subscription Ref + Email Verification)
 * GET /api/subscriptions/lookup?subscriptionRef=...&email=...
 */
app.get('/api/subscriptions/lookup', (req: Request, res: Response) => {
  const subscriptionRef = typeof req.query.subscriptionRef === 'string' ? req.query.subscriptionRef : '';
  const email = typeof req.query.email === 'string' ? req.query.email : '';

  if (!subscriptionRef.trim() || !email.trim()) {
    res.status(400).json({
      success: false,
      message: 'Subscription reference ID and registered email are required.'
    });
    return;
  }

  const found = paymentManager.lookupSubscription(subscriptionRef, email);
  if (!found) {
    res.status(404).json({
      success: false,
      message: 'No matching subscription found for that Reference ID and email.'
    });
    return;
  }

  res.status(200).json({
    success: true,
    subscription: found.subscription,
    payments: found.payments
  });
});

/**
 * Self-Serve Customer Subscription Cancellation
 * POST /api/subscriptions/:id/cancel
 */
app.post('/api/subscriptions/:id/cancel', async (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const { email, reason } = req.body;

  if (!email) {
    res.status(400).json({ success: false, message: 'Registered email address is required.' });
    return;
  }

  const result = await paymentManager.cancelSubscription({
    subscriptionRef: req.params.id,
    email: sanitizeEmail(email),
    reason: reason ? sanitizeText(reason) : undefined,
    ipAddress: ip
  });

  if (!result.success) {
    res.status(404).json({ success: false, message: result.message });
    return;
  }

  res.status(200).json(result);
});

/**
 * Customer Upgrade / Switch Subscription Plan Request
 * POST /api/subscriptions/:id/change-plan
 */
app.post('/api/subscriptions/:id/change-plan', (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const { email, newPlanId, newBillingCycle } = req.body;

  if (!email || !newPlanId || (newBillingCycle !== 'monthly' && newBillingCycle !== 'yearly')) {
    res.status(400).json({
      success: false,
      message: 'Registered email, new plan ID, and valid billing cycle (monthly/yearly) are required.'
    });
    return;
  }

  const result = paymentManager.requestSubscriptionPlanChange({
    subscriptionRef: req.params.id,
    email: sanitizeEmail(email),
    newPlanId,
    newBillingCycle,
    ipAddress: ip
  });

  if (!result.success) {
    res.status(400).json(result);
    return;
  }

  res.status(200).json(result);
});

/**
 * Public Order Status & Printable Receipt Details
 * GET /api/payments/order/:orderRef
 */
app.get('/api/payments/order/:orderRef', async (req: Request, res: Response) => {
  const localOrder = paymentManager.getOrderByRef(req.params.orderRef);
  const order = localOrder || (await firebaseCRM.getOrderByGatewayOrRef(req.params.orderRef));
  if (!order) {
    res.status(404).json({ error: 'Not Found', message: 'Order reference not found.' });
    return;
  }

  res.status(200).json({
    success: true,
    order: {
      id: order.id,
      orderRef: order.orderRef,
      leadId: order.leadId,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      customerBusiness: order.customerBusiness,
      serviceId: order.serviceId,
      serviceTitle: order.serviceTitle,
      orderType: order.orderType,
      subscriptionRef: order.subscriptionRef,
      billingCycle: order.billingCycle,
      currency: order.currency || 'INR',
      amountPaise: order.amountPaise,
      baseAmountINR: order.baseAmountINR,
      taxAmountINR: order.taxAmountINR,
      totalAmountINR: order.totalAmountINR,
      paymentMethod: order.paymentMethod,
      status: order.status,
      signatureVerified: Boolean(order.signatureVerified),
      refundStatus: order.refundStatus || 'none',
      gatewayProvider: order.gatewayProvider,
      gatewayOrderId: order.gatewayOrderId,
      gatewayPaymentId: order.gatewayPaymentId,
      receiptNumber: order.receiptNumber,
      upiTransactionRef: order.upiTransactionRef,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    }
  });
});

/**
 * Payment Gateway Webhook Receiver (Timing-Safe HMAC & Idempotency Protected)
 * POST /api/payments/webhook and POST /api/webhook
 */
async function handleRazorpayWebhook(req: any, res: Response) {
  const ip = getClientIp(req);
  const signatureHeader = (req.headers['x-razorpay-signature'] ||
    req.headers['x-webhook-signature']) as string | undefined;
  const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();

  if (!webhookSecret) {
    res.status(503).json({
      error: 'Webhook Not Configured',
      message: 'RAZORPAY_WEBHOOK_SECRET is not configured on the server.'
    });
    return;
  }

  const rawBody: Buffer | string = req.rawBody || JSON.stringify(req.body);
  const isSignatureValid = verifyRazorpayWebhookSignature(rawBody, signatureHeader, webhookSecret);

  if (!isSignatureValid) {
    res.status(400).json({ error: 'Invalid Webhook Signature' });
    return;
  }

  const eventType = String(req.body?.event || 'unknown');
  const payload = req.body?.payload || {};
  const headerEventId = req.headers['x-razorpay-event-id'] as string | undefined;
  const fallbackEventId = crypto
    .createHash('sha256')
    .update(rawBody)
    .digest('hex')
    .slice(0, 24);
  const eventId = headerEventId || `${eventType}_${fallbackEventId}`;

  try {
    const result = await paymentManager.processWebhookEvent({
      eventId,
      eventType,
      payload,
      ipAddress: ip
    });
    res.status(200).json({ status: 'ok', received: true, ...result });
  } catch (err: any) {
    console.error('Webhook processing error:', err);
    res.status(500).json({ error: 'Webhook Processing Failed', message: err?.message });
  }
}

app.post('/api/payments/webhook', handleRazorpayWebhook);
app.post('/api/webhook', handleRazorpayWebhook);

app.all(['/api/payments/webhook', '/api/webhook'], (req: Request, res: Response) => {
  res.setHeader('Allow', 'POST');
  res.status(405).json({
    success: false,
    error: 'Method Not Allowed',
    message: `Method ${req.method} is not allowed on ${req.path}. Webhook deliveries must use HTTP POST.`
  });
});

// -------------------------------------------------------------
// Admin Authentication Endpoints
// -------------------------------------------------------------

/**
 * Admin Login
 * POST /api/admin/login
 */
app.post('/api/admin/login', (req: Request, res: Response) => {
  const ip = getClientIp(req);

  // Rate limit login attempts to prevent brute force
  const rateLimit = authRateLimiter.check(ip);
  if (!rateLimit.allowed) {
    res.status(429).json({
      error: 'Too Many Attempts',
      message: `Too many login attempts from this address. Please retry after ${rateLimit.retryAfterSeconds} seconds.`
    });
    return;
  }

  const { email, password } = req.body;
  if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
    res.status(400).json({
      error: 'Bad Request',
      message: 'Email and password are required.'
    });
    return;
  }

  const user = crmStorage.getUserByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    crmStorage.addAuditLog({
      userId: 'unknown',
      userEmail: sanitizeEmail(email),
      userRole: 'developer',
      action: 'LOGIN_FAILURE',
      ipAddress: ip,
      resource: 'AUTH',
      success: false
    });

    res.status(401).json({
      error: 'Invalid Credentials',
      message: 'Incorrect administrator email or password.'
    });
    return;
  }

  // Login successful
  const session = createSession(user);
  crmStorage.addAuditLog({
    userId: user.id,
    userEmail: user.email,
    userRole: user.role,
    action: 'LOGIN_SUCCESS',
    ipAddress: ip,
    resource: 'AUTH',
    success: true
  });

  res.status(200).json({
    success: true,
    token: session.token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    expiresAt: session.expiresAt
  });
});

/**
 * Admin Logout
 * POST /api/admin/logout
 */
app.post('/api/admin/logout', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const authHeader = req.headers.authorization;
  const token = extractBearerToken(authHeader);
  if (token) {
    destroySession(token);
  }
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
});

/**
 * Verify Current Admin Session
 * GET /api/admin/me
 */
app.get('/api/admin/me', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const session = req.adminSession!;
  res.status(200).json({
    authenticated: true,
    user: {
      id: session.userId,
      email: session.userEmail,
      name: session.userName,
      role: session.userRole
    },
    expiresAt: session.expiresAt
  });
});

// -------------------------------------------------------------
// Protected Admin CRM Endpoints
// -------------------------------------------------------------

/**
 * Extract optional Firebase ID token passed by authenticated admin clients for Firestore REST sync
 */
function extractFirebaseIdToken(req: Request): string | undefined {
  const raw = req.headers['x-firebase-id-token'];
  if (typeof raw === 'string' && raw.trim()) {
    return raw.trim();
  }
  return undefined;
}

/**
 * Firebase Admin Login & Role Authorization Check
 * POST /api/admin/firebase-login
 */
app.post('/api/admin/firebase-login', async (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const { email, password, idToken } = req.body || {};
  const cleanIdToken = typeof idToken === 'string' ? idToken.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim() : '';
  const cleanPassword = typeof password === 'string' ? password : '';

  if (!cleanIdToken && !cleanEmail) {
    res.status(400).json({
      error: 'Bad Request',
      message: 'Administrator email or Firebase ID token is required.'
    });
    return;
  }

  // Path A: Cryptographically verify Firebase ID token when provided
  if (cleanIdToken) {
    const verifiedUser = await firebaseCRM.verifyFirebaseIdToken(cleanIdToken);
    if (!verifiedUser) {
      crmStorage.addAuditLog({
        userId: 'invalid_token',
        userEmail: sanitizeEmail(cleanEmail || 'unknown@invalid'),
        userRole: 'developer',
        action: 'FIREBASE_TOKEN_INVALID',
        ipAddress: ip,
        resource: 'FIREBASE_AUTH',
        success: false
      });
      res.status(401).json({
        error: 'Unauthorized',
        code: 'INVALID_FIREBASE_TOKEN',
        message: 'Invalid or expired Firebase authentication token. Please sign in again.'
      });
      return;
    }

    const authz = await firebaseCRM.authorizeFirebaseAdmin(verifiedUser, cleanIdToken);
    if (!authz.authorized || !authz.role) {
      crmStorage.addAuditLog({
        userId: verifiedUser.uid,
        userEmail: sanitizeEmail(verifiedUser.email || cleanEmail),
        userRole: 'developer',
        action: 'ADMIN_ACCESS_DENIED',
        ipAddress: ip,
        resource: `FIREBASE_AUTH:${verifiedUser.uid}`,
        success: false
      });
      res.status(403).json({
        error: 'Forbidden',
        code: 'ACCESS_DENIED',
        message: 'Access Denied: Your account is authenticated with Firebase, but does not have administrator privileges for RUBI TECH PARK CRM.'
      });
      return;
    }

    const storedUser = crmStorage.getUserByEmail(verifiedUser.email);
    const adminProfile = {
      id: verifiedUser.uid,
      email: verifiedUser.email,
      name: storedUser?.name || verifiedUser.displayName || 'RUBI TECH PARK Admin',
      role: authz.role,
      firebaseUid: verifiedUser.uid
    };

    const session = createSession(adminProfile);
    crmStorage.addAuditLog({
      userId: verifiedUser.uid,
      userEmail: adminProfile.email,
      userRole: adminProfile.role,
      action: 'FIREBASE_LOGIN_SUCCESS',
      ipAddress: ip,
      resource: `FIREBASE_AUTH:${authz.matchedBy || 'verified'}`,
      success: true
    });

    res.status(200).json({
      success: true,
      token: session.token,
      user: {
        id: adminProfile.id,
        uid: verifiedUser.uid,
        email: adminProfile.email,
        name: adminProfile.name,
        role: adminProfile.role
      },
      expiresAt: session.expiresAt
    });
    return;
  }

  // Path B: Server-side credential verification when no idToken is provided
  // 1. Check whether the requested account is an authorized administrator
  const isAuthAdmin = firebaseCRM.isAuthorizedAdmin(cleanEmail);
  if (!isAuthAdmin) {
    crmStorage.addAuditLog({
      userId: 'unauthorized_attempt',
      userEmail: sanitizeEmail(cleanEmail),
      userRole: 'developer',
      action: 'ADMIN_ACCESS_DENIED',
      ipAddress: ip,
      resource: 'FIREBASE_AUTH',
      success: false
    });
    res.status(403).json({
      error: 'Forbidden',
      code: 'ACCESS_DENIED',
      message: 'Access Denied: Your account is authenticated with Firebase, but does not have administrator privileges for RUBI TECH PARK CRM.'
    });
    return;
  }

  if (!cleanPassword) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Administrator password or verified Firebase ID token is required.'
    });
    return;
  }

  // 2. Verify password via Firebase Auth Identity Toolkit first, then local hashed credentials
  const fbSignIn = await firebaseCRM.signInWithFirebasePassword(cleanEmail, cleanPassword);
  let verifiedUid: string | undefined;
  let verifiedRole: 'super_admin' | 'admin' = 'super_admin';

  if (fbSignIn) {
    const verifiedUser = await firebaseCRM.verifyFirebaseIdToken(fbSignIn.idToken);
    if (verifiedUser) {
      const authz = await firebaseCRM.authorizeFirebaseAdmin(verifiedUser, fbSignIn.idToken);
      if (!authz.authorized || !authz.role) {
        res.status(403).json({
          error: 'Forbidden',
          code: 'ACCESS_DENIED',
          message: 'Access Denied: Your account is authenticated with Firebase, but does not have administrator privileges for RUBI TECH PARK CRM.'
        });
        return;
      }
      verifiedUid = verifiedUser.uid;
      verifiedRole = authz.role;
    }
  } else {
    const storedUser = crmStorage.getUserByEmail(cleanEmail);
    const passwordValid = storedUser ? verifyPassword(cleanPassword, storedUser.passwordHash) : false;
    if (!passwordValid) {
      crmStorage.addAuditLog({
        userId: 'unknown',
        userEmail: sanitizeEmail(cleanEmail),
        userRole: 'developer',
        action: 'LOGIN_FAILURE',
        ipAddress: ip,
        resource: 'FIREBASE_AUTH',
        success: false
      });
      res.status(401).json({
        error: 'Invalid Credentials',
        message: 'Incorrect administrator email or password.'
      });
      return;
    }
  }

  // 3. Issue authenticated admin session
  const user = crmStorage.getUserByEmail(cleanEmail) || {
    id: verifiedUid || 'usr_admin_rtp',
    email: cleanEmail.toLowerCase(),
    name: 'RUBI TECH PARK Admin',
    role: verifiedRole
  };

  const session = createSession({
    id: verifiedUid || user.id,
    email: user.email,
    name: user.name,
    role: verifiedRole,
    firebaseUid: verifiedUid
  });

  crmStorage.addAuditLog({
    userId: session.userId,
    userEmail: user.email,
    userRole: session.userRole,
    action: 'FIREBASE_LOGIN_SUCCESS',
    ipAddress: ip,
    resource: 'FIREBASE_AUTH',
    success: true
  });

  res.status(200).json({
    success: true,
    token: session.token,
    firebaseIdToken: fbSignIn?.idToken,
    user: {
      id: session.userId,
      uid: verifiedUid,
      email: user.email,
      name: user.name,
      role: session.userRole
    },
    expiresAt: session.expiresAt
  });
});

/**
 * Check live Firebase Firestore connection & collection status
 * GET /api/admin/firebase-status
 */
app.get('/api/admin/firebase-status', async (_req: Request, res: Response) => {
  try {
    const leadsData = await firebaseCRM.getLeads({});
    res.status(200).json({
      configured: true,
      connected: true,
      mode: 'firestore',
      projectId: 'possible-coral-nkx2q',
      firestoreDatabaseId: 'ai-studio-elloradigitalhub-35dc3c4c-5034-468a-b790-b34c0a6de92e',
      collection: 'crm_leads',
      totalLeads: leadsData.stats.total,
      stats: leadsData.stats
    });
  } catch (err: any) {
    res.status(500).json({
      configured: false,
      connected: false,
      error: err.message
    });
  }
});

/**
 * Trigger Migration from JSON to Firestore
 * POST /api/admin/migrate-json
 */
app.post('/api/admin/migrate-json', requireAdminAuth, async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await firebaseCRM.migrateFromJSON('./data/crm_leads.json');
    res.status(200).json(result);
  } catch (err: any) {
    res.status(500).json({ error: 'Migration Failed', message: err.message });
  }
});

/**
 * Get All Leads with Filters and Dashboard Metrics (Directly from Firestore)
 * GET /api/admin/leads
 */
app.get('/api/admin/leads', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { searchTerm, status, category, dateFilter } = req.query;
    const fbToken = extractFirebaseIdToken(req);

    const result = await firebaseCRM.getLeads(
      {
        searchTerm: typeof searchTerm === 'string' ? searchTerm : undefined,
        status: typeof status === 'string' ? status : undefined,
        category: typeof category === 'string' ? category : undefined,
        dateFilter: typeof dateFilter === 'string' ? dateFilter : undefined
      },
      fbToken
    );

    res.status(200).json(result);
  } catch (err: any) {
    console.error('Error in /api/admin/leads from Firestore:', err);
    // Fallback to crmStorage
    const fallbackLeads = crmStorage.getAllLeads();
    res.status(200).json({ success: true, leads: fallbackLeads, storage: 'local_fallback' });
  }
});

/**
 * Get Single Lead Details from Firestore
 * GET /api/admin/leads/:id
 */
app.get('/api/admin/leads/:id', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const fbToken = extractFirebaseIdToken(req);
    const lead =
      (await firebaseCRM.getLeadById(req.params.id, fbToken)) ||
      crmStorage.getLeadById(req.params.id);
    if (!lead) {
      res.status(404).json({ error: 'Not Found', message: 'Lead not found in Firestore.' });
      return;
    }
    res.status(200).json({ lead });
  } catch (err: any) {
    res.status(500).json({ error: 'Server Error', message: err.message });
  }
});

/**
 * Update Lead Status in Firestore
 * PATCH /api/admin/leads/:id/status
 */
app.patch('/api/admin/leads/:id/status', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
  const { status } = req.body;
  const validStatuses: string[] = [
    'New',
    'Contacted',
    'Quotation Sent',
    'Work In Progress',
    'Completed',
    'Pending Payments',
    'Interested',
    'Converted',
    'Not Interested',
    'Qualified',
    'Proposal Sent',
    'Won',
    'Lost'
  ];

  if (!status || !validStatuses.includes(status)) {
    res.status(400).json({
      error: 'Invalid Status',
      message: `Status must be one of: ${validStatuses.join(', ')}`
    });
    return;
  }

  const fbToken = extractFirebaseIdToken(req);
  const updated = await firebaseCRM.updateLeadStatus(
    req.params.id,
    status,
    req.adminSession!.userName,
    fbToken
  );

  // Mirror update to local crmStorage
  let localUpdated: any = null;
  try {
    localUpdated = crmStorage.updateLeadStatus(req.params.id, status as any, req.adminSession!.userName);
  } catch {}

  const finalLead = updated || localUpdated;
  if (!finalLead) {
    res.status(404).json({ error: 'Not Found', message: 'Lead not found in Firestore.' });
    return;
  }

  res.status(200).json({ success: true, lead: finalLead, storage: updated ? 'firestore' : 'local_fallback' });
});

/**
 * Add Internal Note to Lead in Firestore
 * POST /api/admin/leads/:id/notes
 */
app.post('/api/admin/leads/:id/notes', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
  const content = sanitizeText(req.body.content);
  if (!content || content.length < 2) {
    res.status(400).json({
      error: 'Bad Request',
      message: 'Note content cannot be empty.'
    });
    return;
  }

  const session = req.adminSession!;
  const fbToken = extractFirebaseIdToken(req);
  const note = await firebaseCRM.addNote(
    req.params.id,
    content,
    session.userName,
    fbToken
  );

  let localNote: any = null;
  try {
    localNote = crmStorage.addLeadNote(req.params.id, session.userId, session.userName, content);
  } catch {}

  const finalNote = note || localNote;
  if (!finalNote) {
    res.status(404).json({ error: 'Not Found', message: 'Lead not found in Firestore.' });
    return;
  }

  res.status(201).json({ success: true, note: finalNote, storage: note ? 'firestore' : 'local_fallback' });
});

/**
 * Delete Lead by ID (Admin Only with Audit Trail)
 * DELETE /api/admin/leads/:id
 */
app.delete('/api/admin/leads/:id', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
  const fbToken = extractFirebaseIdToken(req);
  const success = await firebaseCRM.deleteLead(req.params.id, fbToken);
  if (!success) {
    res.status(404).json({ error: 'Not Found', message: 'Lead not found or could not be deleted.' });
    return;
  }

  crmStorage.addAuditLog({
    userId: req.adminSession!.userId,
    userEmail: req.adminSession!.userEmail,
    userRole: req.adminSession!.userRole,
    action: 'LEAD_DELETE',
    ipAddress: getClientIp(req),
    resource: `LEAD_${req.params.id}`,
    success: true
  });

  res.status(200).json({ success: true, message: 'Lead successfully deleted.' });
});

/**
 * Schedule Follow-Up Date
 * PATCH /api/admin/leads/:id/followup
 */
app.patch('/api/admin/leads/:id/followup', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const { followUpDate } = req.body;
  if (!followUpDate || typeof followUpDate !== 'string') {
    res.status(400).json({ error: 'Bad Request', message: 'Valid date string is required.' });
    return;
  }

  const updated = crmStorage.updateFollowUpDate(
    req.params.id,
    followUpDate,
    req.adminSession!.userName
  );

  if (!updated) {
    res.status(404).json({ error: 'Not Found', message: 'Lead not found.' });
    return;
  }

  res.status(200).json({ success: true, lead: updated });
});

/**
 * Update Internal Estimated Value
 * PATCH /api/admin/leads/:id/value
 */
app.patch('/api/admin/leads/:id/value', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const value = parseInt(req.body.value, 10);
  if (isNaN(value) || value < 0) {
    res.status(400).json({ error: 'Bad Request', message: 'Value must be a positive integer.' });
    return;
  }

  const updated = crmStorage.updateEstimatedValue(
    req.params.id,
    value,
    req.adminSession!.userName
  );

  if (!updated) {
    res.status(404).json({ error: 'Not Found', message: 'Lead not found.' });
    return;
  }

  res.status(200).json({ success: true, lead: updated });
});

/**
 * Export Leads as CSV
 * GET /api/admin/export-csv
 */
app.get('/api/admin/export-csv', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  crmStorage.addAuditLog({
    userId: req.adminSession!.userId,
    userEmail: req.adminSession!.userEmail,
    userRole: req.adminSession!.userRole,
    action: 'CSV_EXPORT',
    ipAddress: getClientIp(req),
    resource: 'LEADS_CSV',
    success: true
  });

  const csv = crmStorage.generateCSV();
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="rubitechpark_leads_${new Date().toISOString().slice(0, 10)}.csv"`
  );
  res.status(200).send(csv);
});

/**
 * Audit Logs Retrieval
 * GET /api/admin/audit-logs
 */
app.get('/api/admin/audit-logs', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const logs = crmStorage.getAuditLogs(100);
  res.status(200).json({ logs });
});

/**
 * Trigger System Backup
 * POST /api/admin/backup
 */
app.post('/api/admin/backup', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const backup = crmStorage.createBackup();
  crmStorage.addAuditLog({
    userId: req.adminSession!.userId,
    userEmail: req.adminSession!.userEmail,
    userRole: req.adminSession!.userRole,
    action: 'SYSTEM_BACKUP',
    ipAddress: getClientIp(req),
    resource: backup.filename,
    success: true
  });
  res.status(200).json({ success: true, backup });
});

/**
 * Get All Payments & Revenue Metrics (Admin Only)
 * GET /api/admin/payments
 */
app.get('/api/admin/payments', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const { status, searchTerm } = req.query;
  const payments = paymentManager.getAllPayments({
    status: typeof status === 'string' ? (status as any) : undefined,
    searchTerm: typeof searchTerm === 'string' ? searchTerm : undefined
  });

  const allPayments = paymentManager.getAllPayments();
  const stats = {
    totalOrders: allPayments.length,
    paidCount: allPayments.filter((p) => p.status === 'paid').length,
    pendingVerificationCount: allPayments.filter((p) => p.status === 'pending_verification').length,
    failedCount: allPayments.filter((p) => p.status === 'failed').length,
    totalRevenueINR: allPayments
      .filter((p) => p.status === 'paid')
      .reduce((sum, p) => sum + p.totalAmountINR, 0)
  };

  res.status(200).json({ success: true, payments, stats });
});

/**
 * Admin Verify Manual UPI Payment (Confirms receipt in bank account)
 * POST /api/admin/payments/:id/verify
 */
app.post('/api/admin/payments/:id/verify', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const ip = getClientIp(req);
  const result = paymentManager.adminVerifyManualPayment(
    req.params.id,
    req.adminSession!.userName,
    ip
  );

  if (!result.success) {
    res.status(404).json({ error: 'Error', message: result.message });
    return;
  }

  res.status(200).json({ success: true, payment: result.payment, message: result.message });
});

/**
 * Admin Reject Manual Payment (Invalid UTR / funds not credited)
 * POST /api/admin/payments/:id/reject
 */
app.post('/api/admin/payments/:id/reject', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const ip = getClientIp(req);
  const reason = sanitizeText(req.body.reason || 'No corresponding bank credit found for submitted UTR');

  const result = paymentManager.adminRejectPayment(
    req.params.id,
    reason,
    req.adminSession!.userName,
    ip
  );

  if (!result.success) {
    res.status(404).json({ error: 'Error', message: result.message });
    return;
  }

  res.status(200).json({ success: true, payment: result.payment, message: result.message });
});

/**
 * Admin Update Refund Status
 * POST /api/admin/payments/:id/refund-status
 */
app.post('/api/admin/payments/:id/refund-status', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const ip = getClientIp(req);
  const { refundStatus, refundAmountINR, refundId, refundNotes } = req.body;
  const validRefundStatuses = ['none', 'requested', 'processing', 'processed', 'rejected'];

  if (!refundStatus || !validRefundStatuses.includes(refundStatus)) {
    res.status(400).json({
      error: 'Validation Failed',
      message: `refundStatus must be one of: ${validRefundStatuses.join(', ')}`
    });
    return;
  }

  const result = paymentManager.adminUpdateRefundStatus({
    paymentId: req.params.id,
    refundStatus,
    refundAmountINR: refundAmountINR !== undefined ? Number(refundAmountINR) : undefined,
    refundId: refundId ? sanitizeText(refundId) : undefined,
    refundNotes: refundNotes ? sanitizeText(refundNotes) : undefined,
    adminName: req.adminSession!.userName,
    ipAddress: ip
  });

  if (!result.success) {
    res.status(404).json({ error: 'Error', message: result.message });
    return;
  }

  res.status(200).json(result);
});

/**
 * Get All Customer Subscriptions (Admin Only)
 * GET /api/admin/subscriptions
 */
app.get('/api/admin/subscriptions', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const { status, searchTerm } = req.query;
  const subscriptions = paymentManager.getAllSubscriptions({
    status: typeof status === 'string' ? (status as any) : undefined,
    searchTerm: typeof searchTerm === 'string' ? searchTerm : undefined
  });

  const allSubs = paymentManager.getAllSubscriptions();
  const stats = {
    total: allSubs.length,
    active: allSubs.filter((s) => s.status === 'active').length,
    pending: allSubs.filter((s) => s.status === 'pending').length,
    paused: allSubs.filter((s) => s.status === 'paused').length,
    cancelled: allSubs.filter((s) => s.status === 'cancelled').length,
    failed: allSubs.filter((s) => s.status === 'failed').length
  };

  res.status(200).json({ success: true, subscriptions, stats });
});

/**
 * Admin Update Subscription Status
 * PATCH /api/admin/subscriptions/:id/status
 */
app.patch('/api/admin/subscriptions/:id/status', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const ip = getClientIp(req);
  const { status } = req.body;
  const validStatuses = ['pending', 'active', 'paused', 'cancelled', 'failed'];

  if (!status || !validStatuses.includes(status)) {
    res.status(400).json({
      error: 'Validation Failed',
      message: `status must be one of: ${validStatuses.join(', ')}`
    });
    return;
  }

  const result = paymentManager.adminUpdateSubscriptionStatus({
    subscriptionRef: req.params.id,
    status,
    adminName: req.adminSession!.userName,
    ipAddress: ip
  });

  if (!result.success) {
    res.status(404).json({ error: 'Not Found', message: result.message });
    return;
  }

  res.status(200).json(result);
});

// -------------------------------------------------------------
// Service Reference Images Management Endpoints
// -------------------------------------------------------------

/**
 * Get Service Reference Images
 * GET /api/services/images
 */
app.get('/api/services/images', async (_req: Request, res: Response) => {
  try {
    const images = await firebaseCRM.getServiceImages();
    res.status(200).json({
      success: true,
      images
    });
  } catch (err: any) {
    res.status(200).json({
      success: true,
      images: crmStorage.getServiceImages()
    });
  }
});

/**
 * Update / Upload Reference Image for a Specific Service
 * POST /api/admin/services/:id/image
 */
app.post('/api/admin/services/:id/image', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const serviceId = req.params.id;
    const { imageUrl } = req.body;

    if (!imageUrl || typeof imageUrl !== 'string' || !imageUrl.trim()) {
      res.status(400).json({
        error: 'Validation Failed',
        message: 'A valid imageUrl string or data URL is required.'
      });
      return;
    }

    const updatedBy = req.adminSession?.userEmail || 'admin@rubitechpark.com';
    await firebaseCRM.setServiceImage(serviceId, imageUrl.trim(), updatedBy);

    res.status(200).json({
      success: true,
      serviceId,
      imageUrl: imageUrl.trim(),
      message: 'Service reference image successfully updated and persisted.'
    });
  } catch (err: any) {
    res.status(500).json({
      error: 'Failed to update service image',
      message: err.message
    });
  }
});

/**
 * Reset / Delete Custom Reference Image for a Specific Service
 * DELETE /api/admin/services/:id/image
 */
app.delete('/api/admin/services/:id/image', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const serviceId = req.params.id;
    const deletedBy = req.adminSession?.userEmail || 'admin@rubitechpark.com';
    await firebaseCRM.deleteServiceImage(serviceId, deletedBy);

    res.status(200).json({
      success: true,
      serviceId,
      message: 'Service reference image successfully reset to standard professional default.'
    });
  } catch (err: any) {
    res.status(500).json({
      error: 'Failed to reset service image',
      message: err.message
    });
  }
});

// JSON API fallback & error handling (never let /api/* fall through to SPA HTML)
app.all('/api/*', (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Not Found',
    message: `API endpoint ${req.method} ${req.originalUrl} was not found.`
  });
});

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (req.path.startsWith('/api/')) {
    const status = typeof err?.status === 'number' ? err.status : 400;
    res.status(status).json({
      success: false,
      error: err?.type === 'entity.parse.failed' ? 'Invalid JSON Payload' : 'API Error',
      message: err?.message || 'Unable to process API request.'
    });
    return;
  }
  next(err);
});

// Explicit Web App Manifest route with application/manifest+json MIME type
app.get('/manifest.webmanifest', (_req: Request, res: Response) => {
  const distManifest = path.resolve(process.cwd(), 'dist', 'manifest.webmanifest');
  const publicManifest = path.resolve(process.cwd(), 'public', 'manifest.webmanifest');
  const manifestPath =
    process.env.NODE_ENV === 'production' && fs.existsSync(distManifest)
      ? distManifest
      : publicManifest;

  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.sendFile(manifestPath);
});

// Vite Frontend Middleware / Static Serve
// -------------------------------------------------------------
async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const isHmrDisabled = process.env.DISABLE_HMR === 'true';

    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: !isHmrDisabled,
        ...(isHmrDisabled ? {} : { ws: { server: httpServer } })
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(process.cwd(), 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(process.cwd(), 'dist', 'index.html'));
    });
  }

  httpServer.on('error', (err) => {
    console.error(`RUBI TECH PARK Server failed to bind ${HOST}:${PORT}:`, err);
    process.exit(1);
  });

  httpServer.listen(PORT, HOST, () => {
    console.log(`RUBI TECH PARK Full-Stack CRM Server listening on http://${HOST}:${PORT}`);
  });
}

if (!process.env.VERCEL && !process.env.NODE_TEST_CONTEXT) {
  startServer().catch((err) => {
    console.error('Fatal error during server startup:', err);
    process.exit(1);
  });
}

export default app;
