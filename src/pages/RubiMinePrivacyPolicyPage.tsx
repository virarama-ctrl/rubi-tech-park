import React from 'react';
import { PageRoute } from '../types';
import {
  ArrowLeft,
  Shield,
  Calendar,
  Building2,
  Globe,
  Mail,
  Phone,
  ExternalLink,
  Gamepad2
} from 'lucide-react';

interface RubiMinePrivacyPolicyPageProps {
  onNavigate: (route: PageRoute) => void;
}

const POLICY_TOC = [
  { id: 'section-1', label: '1. Introduction' },
  { id: 'section-2', label: '2. Google Sign-In and Authentication' },
  { id: 'section-3', label: '3. Information Collected' },
  { id: 'section-4', label: '4. Firebase Cloud Storage' },
  { id: 'section-5', label: '5. Firebase Analytics' },
  { id: 'section-6', label: '6. Game Progress and Player Activity' },
  { id: 'section-7', label: '7. Google AdMob Advertisements' },
  { id: 'section-8', label: '8. Rewarded Video Advertisements' },
  { id: 'section-9', label: '9. Google Play Billing and In-App Purchases' },
  { id: 'section-10', label: '10. Purchase Verification and Restore Purchases' },
  { id: 'section-11', label: '11. Information Sharing' },
  { id: 'section-12', label: '12. Data Security' },
  { id: 'section-13', label: '13. Data Retention and Deletion' },
  { id: 'section-14', label: "14. Children's Privacy" },
  { id: 'section-15', label: '15. User Privacy Choices' },
  { id: 'section-16', label: '16. Third-Party Services and Privacy Policies' },
  { id: 'section-17', label: '17. Policy Updates' },
  { id: 'section-18', label: '18. Contact Information' }
] as const;

export const RubiMinePrivacyPolicyPage: React.FC<RubiMinePrivacyPolicyPageProps> = ({
  onNavigate
}) => {
  const handleAnchorClick = (event: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    event.preventDefault();
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <article
      lang="en"
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10 text-[#182638] dark:text-[#F1F5F9]"
    >
      {/* Top Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="text-xs font-semibold text-[#315D82] dark:text-[#6F9FC5] hover:underline transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Home</span>
        </button>

        <a
          href="/privacy-policy"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('privacy-policy');
          }}
          className="text-xs font-medium text-[#526477] dark:text-[#B8C5D4] hover:text-[#315D82] dark:hover:text-[#6F9FC5] hover:underline transition-colors"
        >
          View General RUBI TECH PARK Privacy Policy
        </a>
      </div>

      {/* Header */}
      <header className="space-y-5 pb-8 border-b border-[#D5DEE8] dark:border-[#30445B]">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#315D82] dark:text-[#6F9FC5] uppercase tracking-wider">
          <Gamepad2 className="w-4 h-4 shrink-0" />
          <span>Android Mobile Game · Privacy Policy</span>
        </div>

        <div className="space-y-2.5">
          <h1 className="text-3xl sm:text-4xl font-bold font-display text-[#182638] dark:text-[#F1F5F9] tracking-tight">
            RUBI MINE Privacy Policy
          </h1>
          <p className="text-sm sm:text-base text-[#526477] dark:text-[#B8C5D4] leading-relaxed">
            Dedicated Privacy Policy for the RUBI MINE Android mobile game, published and maintained
            by RUBI TECH PARK.
          </p>
        </div>

        {/* Metadata Summary Card */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
          <div className="rounded-xl border border-[#D5DEE8] dark:border-[#30445B] bg-white dark:bg-[#17263A] px-4 py-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#526477] dark:text-[#8A9CAE]">
              <Building2 className="w-3.5 h-3.5 text-[#315D82] dark:text-[#6F9FC5]" />
              <span>Developer</span>
            </div>
            <p className="text-sm font-semibold text-[#182638] dark:text-[#F1F5F9]">RUBI TECH PARK</p>
          </div>

          <div className="rounded-xl border border-[#D5DEE8] dark:border-[#30445B] bg-white dark:bg-[#17263A] px-4 py-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#526477] dark:text-[#8A9CAE]">
              <Calendar className="w-3.5 h-3.5 text-[#315D82] dark:text-[#6F9FC5]" />
              <span>Effective Date</span>
            </div>
            <p className="text-sm font-semibold text-[#182638] dark:text-[#F1F5F9]">
              December 2, 2026
            </p>
          </div>

          <div className="rounded-xl border border-[#D5DEE8] dark:border-[#30445B] bg-white dark:bg-[#17263A] px-4 py-3 space-y-1 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#526477] dark:text-[#8A9CAE]">
              <Globe className="w-3.5 h-3.5 text-[#315D82] dark:text-[#6F9FC5]" />
              <span>Official Website</span>
            </div>
            <a
              href="https://rubitechpark.live"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-[#315D82] dark:text-[#6F9FC5] hover:underline break-all"
            >
              https://rubitechpark.live
            </a>
          </div>
        </div>
      </header>

      {/* Quick Navigation Table of Contents */}
      <nav
        aria-label="RUBI MINE Privacy Policy Sections"
        className="rounded-xl border border-[#D5DEE8] dark:border-[#30445B] bg-white dark:bg-[#17263A] p-5 sm:p-6 space-y-3"
      >
        <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#315D82] dark:text-[#6F9FC5]">
          <Shield className="w-4 h-4 shrink-0" />
          <span>Policy Contents</span>
        </div>
        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs sm:text-sm">
          {POLICY_TOC.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(e) => handleAnchorClick(e, item.id)}
                className="text-[#526477] dark:text-[#B8C5D4] hover:text-[#315D82] dark:hover:text-[#6F9FC5] hover:underline transition-colors"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {/* Policy Sections 1–18 */}
      <div className="space-y-9 text-sm sm:text-[15px] text-[#526477] dark:text-[#B8C5D4] leading-relaxed">
        {/* 1. Introduction */}
        <section id="section-1" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            1. Introduction
          </h2>
          <p>
            This Privacy Policy explains how <strong>RUBI TECH PARK</strong> (&ldquo;we&rdquo;,
            &ldquo;us&rdquo;, or &ldquo;our&rdquo;) collects, uses, stores, and shares information
            when you download, install, or play the <strong>RUBI MINE</strong> Android mobile game
            (the &ldquo;App&rdquo;).
          </p>
          <p>
            This policy applies specifically to the RUBI MINE Android application and is maintained
            separately from our general corporate website Privacy Policy. By using RUBI MINE, you
            acknowledge the data practices described in this Privacy Policy.
          </p>
        </section>

        {/* 2. Google Sign-In and Authentication */}
        <section id="section-2" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            2. Google Sign-In and Authentication
          </h2>
          <p>
            RUBI MINE supports Google Sign-In so you can sign in using your Google account and link
            your gameplay progress to an authenticated account. Authentication is handled through
            Google and Firebase Authentication services.
          </p>
          <p>
            When you sign in with Google, Google may share basic account and authentication
            information with the App in accordance with your Google account settings and Google&rsquo;s
            authentication flow, such as an account identifier, display name, email address, or
            profile image if permitted. We do not receive or store your Google account password.
          </p>
        </section>

        {/* 3. Information Collected */}
        <section id="section-3" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            3. Information Collected
          </h2>
          <p>
            Depending on how you use RUBI MINE and the features you interact with, the App and its
            integrated third-party services may collect or process the following categories of
            information:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Account and Authentication Information:</strong> Information made available
              through Google Sign-In and Firebase Authentication when you sign in to the App.
            </li>
            <li>
              <strong>Gameplay and Cloud Save Data:</strong> Game progress, unlocked levels, keys,
              achievements, and related player state needed to save and sync your progress.
            </li>
            <li>
              <strong>App Usage, Device, and Interaction Data:</strong> Information collected
              through Firebase Analytics regarding how you interact with the App, such as session
              activity, feature usage, general device characteristics, operating system details, and
              app performance signals.
            </li>
            <li>
              <strong>Advertising and Measurement Data:</strong> Advertising identifiers (such as
              the Android Advertising ID), IP-based approximate location, device information, and ad
              interaction events processed by Google AdMob to serve and measure advertisements.
            </li>
            <li>
              <strong>In-App Purchase Records:</strong> Transaction status, product entitlements,
              and purchase verification records provided by Google Play Billing for eligible in-app
              purchases and full game unlock.
            </li>
            <li>
              <strong>Support Communications:</strong> Information you voluntarily provide if you
              contact us by email or phone for customer support or privacy inquiries.
            </li>
          </ul>
          <p>
            Please note that RUBI MINE does <strong>not</strong> use Firebase Crashlytics.
          </p>
        </section>

        {/* 4. Firebase Cloud Storage */}
        <section id="section-4" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            4. Firebase Cloud Storage
          </h2>
          <p>
            RUBI MINE uses Google Firebase services for cloud data storage so that eligible gameplay
            data can be stored securely in the cloud and synchronized across sessions or supported
            devices when you sign in.
          </p>
          <p>
            Data stored in Firebase is hosted and processed by Google Firebase infrastructure on our
            behalf in accordance with Google&rsquo;s Firebase terms and privacy documentation. We
            use this cloud storage to maintain gameplay continuity, support account-linked progress,
            and deliver core game functionality.
          </p>
        </section>

        {/* 5. Firebase Analytics */}
        <section id="section-5" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            5. Firebase Analytics
          </h2>
          <p>
            RUBI MINE uses Google Firebase Analytics to understand how players interact with the
            game, evaluate feature usage, and improve gameplay balance and overall app experience.
          </p>
          <p>
            Firebase Analytics may automatically collect app usage, device, and interaction
            information, including app opens, screen or level engagement, general device and
            operating system characteristics, app version, and related analytics identifiers managed
            by Google Firebase. This information is used to generate aggregated insights and
            understand how the App performs.
          </p>
        </section>

        {/* 6. Game Progress and Player Activity */}
        <section id="section-6" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            6. Game Progress and Player Activity
          </h2>
          <p>
            To deliver a consistent gaming experience, RUBI MINE tracks and stores your in-game
            state and player activity. Game progress, levels, keys, and achievements may be stored
            in Firebase and associated with your signed-in account so you can continue where you
            left off.
          </p>
          <p>
            Gameplay activity information may also be used to support level progression, unlock
            rewards, maintain fairness, and improve game design.
          </p>
        </section>

        {/* 7. Google AdMob Advertisements */}
        <section id="section-7" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            7. Google AdMob Advertisements
          </h2>
          <p>
            RUBI MINE displays advertisements served through <strong>Google AdMob</strong> to
            support the development and operation of the App.
          </p>
          <p>
            To deliver, personalize (where permitted), cap frequency, detect ad fraud, and measure
            advertisements, Google AdMob and its advertising partners may collect and use device
            information, advertising identifiers (such as the Android Advertising ID), diagnostic
            and performance data, IP address, and ad interaction information. How Google uses
            information for advertising is governed by Google&rsquo;s Privacy Policy and Advertising
            Technologies documentation.
          </p>
        </section>

        {/* 8. Rewarded Video Advertisements */}
        <section id="section-8" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            8. Rewarded Video Advertisements
          </h2>
          <p>
            RUBI MINE includes optional rewarded video advertisements powered by Google AdMob. You
            may choose to watch a rewarded video ad in exchange for in-game rewards or benefits.
          </p>
          <p>
            Watching rewarded video advertisements is voluntary. When you choose to view a rewarded
            ad, Google AdMob processes ad delivery and completion events so the App can confirm that
            the advertisement finished playing and grant the corresponding in-game reward.
          </p>
        </section>

        {/* 9. Google Play Billing and In-App Purchases */}
        <section id="section-9" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            9. Google Play Billing and In-App Purchases
          </h2>
          <p>
            RUBI MINE uses <strong>Google Play Billing</strong> for eligible in-app purchases,
            including the full game unlock and other supported digital items offered within the App.
          </p>
          <p>
            All payment transactions are processed directly by Google Play through your Google Play
            account. <strong>RUBI TECH PARK does not directly collect, view, or store</strong> your
            credit or debit card numbers, CVV codes, bank account credentials, or UPI PIN details.
            Your billing information is handled by Google Play in accordance with Google Play&rsquo;s
            Terms of Service and Google&rsquo;s Privacy Policy.
          </p>
        </section>

        {/* 10. Purchase Verification and Restore Purchases */}
        <section id="section-10" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            10. Purchase Verification and Restore Purchases
          </h2>
          <p>
            When you make an eligible in-app purchase or unlock the full game through Google Play
            Billing, the App may receive non-financial purchase confirmation data from Google Play
            (such as purchase status, product entitlement, or verification tokens) to confirm the
            transaction and activate your purchased content.
          </p>
          <p>
            Entitlement and purchase verification information may also be used to support restoring
            eligible purchases if you reinstall RUBI MINE, switch to a supported Android device, or
            sign back into your Google Play account.
          </p>
        </section>

        {/* 11. Information Sharing */}
        <section id="section-11" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            11. Information Sharing
          </h2>
          <p>
            We share information only as necessary to operate RUBI MINE, provide its features, and
            meet legal obligations. Specifically, information may be shared in the following
            circumstances:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Integrated Service Providers:</strong> Information is processed by and shared
              with third-party platforms integrated into the App — including Google Sign-In, Google
              Firebase (cloud storage and analytics), Google AdMob (advertising and rewarded ads),
              and Google Play Billing (in-app purchases and entitlements) — strictly to provide
              their respective services.
            </li>
            <li>
              <strong>Legal and Regulatory Requirements:</strong> We may disclose information if
              required to do so by applicable law, legal process, or valid governmental request, or
              to protect the rights, safety, and integrity of RUBI TECH PARK, our users, or the
              public.
            </li>
            <li>
              <strong>Business Transfers:</strong> If RUBI TECH PARK undergoes a merger,
              acquisition, restructuring, or transfer of assets involving the App, relevant
              information may be transferred as part of that transaction subject to applicable
              privacy protections.
            </li>
          </ul>
        </section>

        {/* 12. Data Security */}
        <section id="section-12" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            12. Data Security
          </h2>
          <p>
            We take reasonable administrative and technical steps to help protect information
            associated with RUBI MINE from unauthorized access, misuse, or disclosure, and we rely
            on established Google and Firebase cloud infrastructure for authentication, cloud
            storage, analytics, advertising, and billing services.
          </p>
          <p>
            However, no method of electronic transmission over the internet or digital storage can
            be guaranteed to be completely secure. While we strive to use commercially reasonable
            measures to protect your information, we cannot guarantee absolute security.
          </p>
        </section>

        {/* 13. Data Retention and Deletion */}
        <section id="section-13" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            13. Data Retention and Deletion
          </h2>
          <p>
            We retain account-linked gameplay data and support records only for as long as needed
            to provide RUBI MINE, preserve your cloud-saved progress, verify purchase entitlements,
            resolve support inquiries, or comply with applicable legal obligations. Data processed
            by third-party services such as Google Firebase, Google AdMob, and Google Play is also
            subject to Google&rsquo;s own retention practices.
          </p>
          <p>
            <strong>Requesting Data Deletion:</strong> You may request deletion of your RUBI MINE
            cloud-stored account and gameplay data by contacting us at{' '}
            <a
              href="mailto:rubienterprisesgst@gmail.com"
              className="text-[#315D82] dark:text-[#6F9FC5] font-semibold underline"
            >
              rubienterprisesgst@gmail.com
            </a>{' '}
            or by calling{' '}
            <a
              href="tel:+918220550829"
              className="text-[#315D82] dark:text-[#6F9FC5] font-semibold underline"
            >
              +91 8220550829
            </a>
            . Please include the Google account email address associated with your RUBI MINE
            sign-in so we can verify your request. Certain purchase or legal compliance records
            maintained by Google Play or required under applicable law may be retained where
            legally required.
          </p>
        </section>

        {/* 14. Children's Privacy */}
        <section id="section-14" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            14. Children&rsquo;s Privacy
          </h2>
          <p>
            RUBI MINE is not specifically directed to children under the age of 13 (or the
            applicable minimum age of digital consent in your jurisdiction), and we do not knowingly
            collect personal information from children without appropriate parental or guardian
            consent where required by law.
          </p>
          <p>
            If you are a parent or legal guardian and believe that a child has provided personal
            information through RUBI MINE without your consent, please contact us at{' '}
            <a
              href="mailto:rubienterprisesgst@gmail.com"
              className="text-[#315D82] dark:text-[#6F9FC5] font-semibold underline"
            >
              rubienterprisesgst@gmail.com
            </a>{' '}
            so that we can review the request and take appropriate action, including deleting
            applicable data.
          </p>
        </section>

        {/* 15. User Privacy Choices */}
        <section id="section-15" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            15. User Privacy Choices
          </h2>
          <p>You have choices regarding how information is used when playing RUBI MINE:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Advertising Preferences:</strong> You can manage ad personalization or reset
              or delete your Android Advertising ID through your Android device&rsquo;s Google
              Settings (Ads settings) and Google Ad Settings.
            </li>
            <li>
              <strong>Google Sign-In Management:</strong> You can review or revoke RUBI MINE&rsquo;s
              access to your Google account at any time through your Google Account security and
              third-party connections settings.
            </li>
            <li>
              <strong>Rewarded Ads:</strong> Viewing rewarded video ads is optional; you may choose
              whether or not to initiate them during gameplay.
            </li>
            <li>
              <strong>Uninstalling the App:</strong> You can stop all collection of information by
              the App at any time by uninstalling RUBI MINE from your device.
            </li>
            <li>
              <strong>Access and Deletion Requests:</strong> You may contact us directly to request
              assistance with accessing or deleting cloud-stored RUBI MINE gameplay data associated
              with your account.
            </li>
          </ul>
        </section>

        {/* 16. Third-Party Services and Privacy Policies */}
        <section id="section-16" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            16. Third-Party Services and Privacy Policies
          </h2>
          <p>
            RUBI MINE integrates third-party services provided by Google. We encourage you to review
            Google&rsquo;s privacy policies and terms to understand how Google collects, processes,
            and protects data across its platforms:
          </p>
          <ul className="space-y-2.5 pt-1">
            <li>
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#315D82] dark:text-[#6F9FC5] font-medium hover:underline break-all"
              >
                <span>Google Privacy Policy (https://policies.google.com/privacy)</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </li>
            <li>
              <a
                href="https://policies.google.com/technologies/partner-sites"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#315D82] dark:text-[#6F9FC5] font-medium hover:underline break-all"
              >
                <span>
                  How Google Uses Information From Sites or Apps That Use Our Services
                  (https://policies.google.com/technologies/partner-sites)
                </span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </li>
            <li>
              <a
                href="https://firebase.google.com/support/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#315D82] dark:text-[#6F9FC5] font-medium hover:underline break-all"
              >
                <span>
                  Firebase Privacy and Security (https://firebase.google.com/support/privacy)
                </span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </li>
            <li>
              <a
                href="https://policies.google.com/technologies/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#315D82] dark:text-[#6F9FC5] font-medium hover:underline break-all"
              >
                <span>
                  Google Advertising &amp; AdMob Privacy Technologies
                  (https://policies.google.com/technologies/ads)
                </span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </li>
            <li>
              <a
                href="https://play.google.com/about/play-terms/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#315D82] dark:text-[#6F9FC5] font-medium hover:underline break-all"
              >
                <span>
                  Google Play Terms of Service (https://play.google.com/about/play-terms/)
                </span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </li>
          </ul>
        </section>

        {/* 17. Policy Updates */}
        <section id="section-17" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            17. Policy Updates
          </h2>
          <p>
            We may update this RUBI MINE Privacy Policy from time to time to reflect changes in game
            features, third-party services, or applicable legal requirements. When we make updates,
            we will revise the Effective Date displayed on this page and publish the updated policy
            at{' '}
            <a
              href="https://rubitechpark.live/privacy-policy/rubi-mine"
              className="text-[#315D82] dark:text-[#6F9FC5] font-medium underline break-all"
            >
              https://rubitechpark.live/privacy-policy/rubi-mine
            </a>
            . We encourage you to review this Privacy Policy periodically.
          </p>
        </section>

        {/* 18. Contact Information */}
        <section id="section-18" className="scroll-mt-24 space-y-4">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            18. Contact Information
          </h2>
          <p>
            If you have any questions, concerns, or privacy requests regarding RUBI MINE or this
            Privacy Policy, please contact the developer:
          </p>

          <div className="rounded-xl border border-[#D5DEE8] dark:border-[#30445B] bg-white dark:bg-[#17263A] p-5 sm:p-6 space-y-3">
            <div className="text-base font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
              RUBI TECH PARK
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-start gap-2.5">
                <Globe className="w-4 h-4 mt-0.5 text-[#315D82] dark:text-[#6F9FC5] shrink-0" />
                <div>
                  <span className="font-medium text-[#182638] dark:text-[#F1F5F9]">Website: </span>
                  <a
                    href="https://rubitechpark.live"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#315D82] dark:text-[#6F9FC5] hover:underline break-all"
                  >
                    https://rubitechpark.live
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 mt-0.5 text-[#315D82] dark:text-[#6F9FC5] shrink-0" />
                <div>
                  <span className="font-medium text-[#182638] dark:text-[#F1F5F9]">Email: </span>
                  <a
                    href="mailto:rubienterprisesgst@gmail.com"
                    className="text-[#315D82] dark:text-[#6F9FC5] hover:underline break-all"
                  >
                    rubienterprisesgst@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 mt-0.5 text-[#315D82] dark:text-[#6F9FC5] shrink-0" />
                <div>
                  <span className="font-medium text-[#182638] dark:text-[#F1F5F9]">Phone: </span>
                  <a
                    href="tel:+918220550829"
                    className="text-[#315D82] dark:text-[#6F9FC5] hover:underline"
                  >
                    +91 8220550829
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
};
