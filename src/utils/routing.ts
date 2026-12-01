import { PageRoute } from '../types';

export const VALID_PAGE_ROUTES: readonly PageRoute[] = [
  'home',
  'services',
  'service-business-websites',
  'service-ecommerce',
  'service-custom-crm',
  'service-crm-integration',
  'service-ai-automation',
  'pricing',
  'subscriptions',
  'portfolio',
  'about',
  'contact',
  'privacy-policy',
  'privacy-policy/rubi-mine',
  'terms',
  'terms-and-conditions/rubi-mine',
  'refund-policy',
  'service-delivery-policy',
  'subscription-policy',
  'checkout',
  'admin-login',
  'admin-dashboard'
] as const;

export interface ResolvedLocation {
  route: PageRoute;
  queryStr: string;
}

/**
 * Resolve the active PageRoute from browser pathname, search, and hash.
 * Supports both clean path URLs (e.g. /privacy-policy/rubi-mine) and hash URLs (e.g. #/checkout?plan=...).
 */
export function resolveRouteFromLocation(
  pathname: string,
  hash: string,
  search: string = '',
  hasAdminToken: boolean = false
): ResolvedLocation {
  const rawHash = (hash || '').replace(/^#\/?/, '');
  const rawPath = (pathname || '').replace(/^\/+/, '');
  const rawTarget = rawHash || rawPath;

  const [pathPart, hashQuery = ''] = rawTarget.split('?');
  const normalizedTarget = pathPart.replace(/\/+$/, '');
  const queryStr = hashQuery || (search || '').replace(/^\?/, '');

  if (!normalizedTarget) {
    return { route: 'home', queryStr };
  }

  if (normalizedTarget === 'admin' || normalizedTarget === 'admin/dashboard') {
    return {
      route: hasAdminToken ? 'admin-dashboard' : 'admin-login',
      queryStr
    };
  }

  if (normalizedTarget === 'admin/login') {
    return { route: 'admin-login', queryStr };
  }

  if ((VALID_PAGE_ROUTES as readonly string[]).includes(normalizedTarget)) {
    return { route: normalizedTarget as PageRoute, queryStr };
  }

  return { route: 'not-found', queryStr };
}
