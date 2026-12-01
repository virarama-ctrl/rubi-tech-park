import React from 'react';
import { PageRoute } from '../types';
import {
  ArrowLeft,
  FileText,
  Shield,
  Calendar,
  Building2,
  Globe,
  Mail,
  Phone,
  ExternalLink,
  Gamepad2
} from 'lucide-react';

interface RubiMineTermsPageProps {
  onNavigate: (route: PageRoute) => void;
}

const TERMS_TOC = [
  { id: 'section-1', label: '1. Introduction and Acceptance' },
  { id: 'section-2', label: '2. About RUBI MINE' },
  { id: 'section-3', label: '3. Eligibility' },
  { id: 'section-4', label: '4. User Accounts and Google Sign-In' },
  { id: 'section-5', label: '5. Game Progress and Cloud Storage' },
  { id: 'section-6', label: '6. Free Gameplay' },
  { id: 'section-7', label: '7. In-Game Keys and Virtual Rewards' },
  { id: 'section-8', label: '8. Advertisements and AdMob' },
  { id: 'section-9', label: '9. Google Play Billing and Full Game Unlock' },
  { id: 'section-10', label: '10. Payments, Refunds and Purchase Issues' },
  { id: 'section-11', label: '11. Restore Purchases' },
  { id: 'section-12', label: '12. Fair Play and Prohibited Activities' },
  { id: 'section-13', label: '13. Intellectual Property Rights' },
  { id: 'section-14', label: '14. Account Suspension and Termination' },
  { id: 'section-15', label: '15. Game Updates and Availability' },
  { id: 'section-16', label: '16. Third-Party Services' },
  { id: 'section-17', label: '17. Disclaimer of Warranties' },
  { id: 'section-18', label: '18. Limitation of Liability' },
  { id: 'section-19', label: '19. Changes to the Game and These Terms' },
  { id: 'section-20', label: '20. Governing Law and Jurisdiction' },
  { id: 'section-21', label: '21. Contact Information' }
] as const;

export const RubiMineTermsPage: React.FC<RubiMineTermsPageProps> = ({ onNavigate }) => {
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
          href="/privacy-policy/rubi-mine"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('privacy-policy/rubi-mine');
          }}
          className="text-xs font-semibold text-[#315D82] dark:text-[#6F9FC5] hover:underline transition-colors flex items-center gap-1.5"
        >
          <Shield className="w-3.5 h-3.5 shrink-0" />
          <span>Read RUBI MINE Privacy Policy</span>
        </a>
      </div>

      {/* Header */}
      <header className="space-y-5 pb-8 border-b border-[#D5DEE8] dark:border-[#30445B]">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#315D82] dark:text-[#6F9FC5] uppercase tracking-wider">
          <Gamepad2 className="w-4 h-4 shrink-0" />
          <span>Android Mobile Game · Legal Agreement</span>
        </div>

        <div className="space-y-2.5">
          <h1 className="text-3xl sm:text-4xl font-bold font-display text-[#182638] dark:text-[#F1F5F9] tracking-tight">
            RUBI MINE – Terms &amp; Conditions
          </h1>
          <p className="text-sm sm:text-base text-[#526477] dark:text-[#B8C5D4] leading-relaxed">
            Dedicated Terms &amp; Conditions governing your access to and use of the RUBI MINE
            Android mobile game developed and published by RUBI TECH PARK.
          </p>
        </div>

        {/* Metadata Summary Cards */}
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

        {/* Dedicated Privacy Policy Notice Banner */}
        <div className="rounded-xl border border-[#D5DEE8] dark:border-[#30445B] bg-[#F2F5F8] dark:bg-[#17263A] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#182638] dark:text-[#F1F5F9]">
              <Shield className="w-4 h-4 text-[#315D82] dark:text-[#6F9FC5] shrink-0" />
              <span>Companion Privacy Policy</span>
            </div>
            <p className="text-xs text-[#526477] dark:text-[#B8C5D4] leading-relaxed">
              Your use of RUBI MINE is also governed by our separate RUBI MINE Privacy Policy, which
              explains how Google Sign-In, Firebase, AdMob, and Google Play Billing data are handled.
            </p>
          </div>
          <a
            href="/privacy-policy/rubi-mine"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('privacy-policy/rubi-mine');
            }}
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-xs font-semibold bg-[#315D82] hover:bg-[#274C6C] dark:bg-[#416F98] dark:hover:bg-[#4B7EA9] text-white transition-colors shrink-0"
          >
            RUBI MINE Privacy Policy
          </a>
        </div>
      </header>

      {/* Quick Navigation Table of Contents */}
      <nav
        aria-label="RUBI MINE Terms & Conditions Sections"
        className="rounded-xl border border-[#D5DEE8] dark:border-[#30445B] bg-white dark:bg-[#17263A] p-5 sm:p-6 space-y-3"
      >
        <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#315D82] dark:text-[#6F9FC5]">
          <FileText className="w-4 h-4 shrink-0" />
          <span>Table of Contents</span>
        </div>
        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs sm:text-sm">
          {TERMS_TOC.map((item) => (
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

      {/* Terms & Conditions Sections 1–21 */}
      <div className="space-y-9 text-sm sm:text-[15px] text-[#526477] dark:text-[#B8C5D4] leading-relaxed">
        {/* 1. Introduction and Acceptance */}
        <section id="section-1" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            1. Introduction and Acceptance
          </h2>
          <p>
            These Terms &amp; Conditions (&ldquo;Terms&rdquo;) form a legally binding agreement
            between you (&ldquo;you&rdquo;, &ldquo;your&rdquo;, or &ldquo;Player&rdquo;) and{' '}
            <strong>RUBI TECH PARK</strong> (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or
            &ldquo;our&rdquo;), the developer and publisher of the <strong>RUBI MINE</strong>{' '}
            Android mobile game (&ldquo;RUBI MINE&rdquo; or the &ldquo;Game&rdquo;).
          </p>
          <p>
            By downloading, installing, accessing, signing in to, or playing RUBI MINE on your
            Android device, you confirm that you have read, understood, and agreed to be bound by
            these Terms and our companion{' '}
            <a
              href="/privacy-policy/rubi-mine"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('privacy-policy/rubi-mine');
              }}
              className="text-[#315D82] dark:text-[#6F9FC5] font-semibold underline"
            >
              RUBI MINE Privacy Policy
            </a>
            . If you do not agree to these Terms, please do not download, install, or use RUBI MINE.
          </p>
          <p>
            These Terms apply solely to the RUBI MINE Android mobile game and are maintained
            separately from the general Terms &amp; Conditions governing RUBI TECH PARK&rsquo;s
            corporate website and commercial software services.
          </p>
        </section>

        {/* 2. About RUBI MINE */}
        <section id="section-2" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            2. About RUBI MINE
          </h2>
          <p>
            RUBI MINE is an Android puzzle and strategy mobile game designed strictly for casual
            entertainment and interactive gameplay. Players progress through multiple game levels
            and chapters, solve puzzles, collect in-game Keys, and unlock additional stages.
          </p>
          <p>
            RUBI MINE is offered for personal, non-commercial entertainment only. It does not offer
            gambling, real-money wagering, cash prizes, or financial payouts of any kind.
          </p>
        </section>

        {/* 3. Eligibility */}
        <section id="section-3" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            3. Eligibility
          </h2>
          <p>
            You may use RUBI MINE only if you are legally permitted to use mobile applications and
            enter into a binding agreement under the applicable laws of your country or jurisdiction.
            If you are under the applicable legal age of majority or digital consent in your
            jurisdiction, you may download, access, or play RUBI MINE only with the consent and
            supervision of a parent or legal guardian who reviews and agrees to these Terms on your
            behalf.
          </p>
          <p>
            Parents and legal guardians are responsible for monitoring a minor&rsquo;s use of the
            Game, including Google Sign-In usage, viewing of advertisements, and any optional in-app
            purchase made through Google Play Billing.
          </p>
        </section>

        {/* 4. User Accounts and Google Sign-In */}
        <section id="section-4" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            4. User Accounts and Google Sign-In
          </h2>
          <p>
            RUBI MINE supports <strong>Google Sign-In</strong> to authenticate your player account
            and associate your saved progress with your Google account. Authentication is provided
            through Google and Firebase Authentication services.
          </p>
          <p>
            You are responsible for maintaining the confidentiality and security of your Google
            account credentials and Android device, and for all gameplay activity or purchases
            conducted through your signed-in account. RUBI TECH PARK does not have access to your
            Google account password. If you suspect unauthorized access to your Google account, you
            should immediately secure your account through Google Account security settings.
          </p>
          <p>
            You agree to provide accurate account access through a legitimate Google account that
            you are authorized to use, and not to impersonate another individual or use another
            person&rsquo;s account without permission.
          </p>
        </section>

        {/* 5. Game Progress and Cloud Storage */}
        <section id="section-5" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            5. Game Progress and Cloud Storage
          </h2>
          <p>
            RUBI MINE uses <strong>Google Firebase Cloud Storage</strong> to save and synchronize
            eligible game progress — including completed levels, chapters, in-game Keys, and
            achievements — when you are signed in with Google Sign-In and connected to the internet.
          </p>
          <p>
            While cloud storage is designed to help preserve your progress across sessions and
            supported Android devices, synchronization depends on active internet connectivity,
            device compatibility, and third-party cloud infrastructure availability. Occasional
            technical interruptions, network timeouts, device changes without prior sync, or
            uninstalling the Game before progress is synced may result in temporary delays or loss
            of unsynchronized local progress.
          </p>
          <p>
            You are encouraged to stay signed in with your Google account and ensure a stable
            network connection before switching devices or reinstalling the Game.
          </p>
        </section>

        {/* 6. Free Gameplay */}
        <section id="section-6" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            6. Free Gameplay
          </h2>
          <p>
            RUBI MINE is free to download and offers free gameplay across available levels and
            chapters. Players can progress through the Game&rsquo;s progression system without being
            required to make a financial purchase.
          </p>
          <p>
            Certain levels or chapters may require unlocking through in-game Keys earned during
            gameplay or via optional rewarded video advertisements, or by choosing the optional
            one-time Full Game Unlock purchase. We may adjust level pacing, chapter structure, or
            unlock requirements in future updates to improve game balance and player experience.
          </p>
        </section>

        {/* 7. In-Game Keys and Virtual Rewards */}
        <section id="section-7" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            7. In-Game Keys and Virtual Rewards
          </h2>
          <p>
            <strong>In-Game Keys</strong> are virtual items used within RUBI MINE to unlock levels
            and progress through the Game. Players can earn Keys by choosing to watch optional
            rewarded video advertisements served through Google AdMob or through other gameplay
            progression mechanics available in the App.
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Virtual Nature Only:</strong> Keys and any other virtual rewards or
              achievements are purely digital gameplay items licensed for use solely within RUBI
              MINE.
            </li>
            <li>
              <strong>No Monetary Value:</strong> Keys have <strong>no real-world monetary value</strong>{' '}
              and do not represent currency, property, or a redeemable credit balance.
            </li>
            <li>
              <strong>No Cash Exchange or Transfers:</strong> Keys cannot be sold, redeemed for cash
              or real-world goods, or transferred to other players or accounts unless such a
              feature is explicitly introduced and supported by RUBI TECH PARK.
            </li>
            <li>
              <strong>Game Balance Adjustments:</strong> We reserve the right to manage, modify,
              or rebalance how Keys are earned or required for level unlocks to maintain fair and
              enjoyable gameplay.
            </li>
          </ul>
        </section>

        {/* 8. Advertisements and AdMob */}
        <section id="section-8" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            8. Advertisements and AdMob
          </h2>
          <p>
            To support free gameplay and ongoing development, RUBI MINE displays advertisements
            provided by <strong>Google AdMob</strong>, including optional rewarded video
            advertisements.
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Rewarded Video Advertisements:</strong> You may voluntarily choose to watch a
              rewarded video advertisement in order to earn in-game Keys. To receive the reward, you
              must watch the advertisement to completion as confirmed by Google AdMob&rsquo;s reward
              callback. Closing, skipping, or interrupting an advertisement early will prevent the
              reward from being granted.
            </li>
            <li>
              <strong>Advertisement Availability:</strong> Ad inventory, formats, and fill rates are
              controlled by Google AdMob and third-party advertisers. Advertisements — including
              rewarded video ads — may occasionally be unavailable due to network connectivity
              issues, regional ad inventory limits, device ad settings, or temporary third-party
              service disruptions.
            </li>
            <li>
              <strong>Third-Party Ad Content:</strong> Advertisements shown in RUBI MINE are served
              by Google AdMob and link to third-party products or services that are not controlled
              by RUBI TECH PARK. Any interaction with an advertised product or third-party website
              is strictly between you and that advertiser.
            </li>
          </ul>
        </section>

        {/* 9. Google Play Billing and Full Game Unlock */}
        <section id="section-9" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            9. Google Play Billing and Full Game Unlock
          </h2>
          <p>
            RUBI MINE offers an optional <strong>One-Time Full Game Unlock</strong> in-app purchase
            processed exclusively through <strong>Google Play Billing</strong>. Purchasing the Full
            Game Unlock is entirely optional and is not required to play the free version of the
            Game.
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>One-Time Purchase Only (No Subscriptions):</strong> Full Game Unlock is a
              single, one-time digital purchase. RUBI MINE does <strong>not</strong> offer recurring
              monthly or yearly subscription plans.
            </li>
            <li>
              <strong>Google Play Payment Requirements:</strong> All payments are processed directly
              by Google Play using the payment methods configured in your Google Play account, and
              are subject to Google Play&rsquo;s Terms of Service, pricing display, and applicable
              taxes. RUBI TECH PARK does not directly collect or store your card numbers, CVV,
              banking credentials, or UPI PIN details.
            </li>
            <li>
              <strong>Purchase Verification Required:</strong> Before granting Full Game Unlock
              access, the App performs purchase verification using transaction and entitlement
              information provided by Google Play Billing to confirm that the purchase was
              successfully completed.
            </li>
            <li>
              <strong>Paid Entitlement and Restoration:</strong> Once verified, your Full Game
              Unlock entitlement is linked to your eligible Google Play account and may be restored
              in accordance with Section 11 (Restore Purchases).
            </li>
          </ul>
        </section>

        {/* 10. Payments, Refunds and Purchase Issues */}
        <section id="section-10" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            10. Payments, Refunds and Purchase Issues
          </h2>
          <p>
            Because all in-app purchases in RUBI MINE are processed by Google Play Billing, payment
            authorization, billing receipts, pending transactions, failed charges, and refund
            processing are managed through Google Play.
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Pending or Failed Transactions:</strong> If a payment is marked as pending by
              your bank, UPI provider, or Google Play, Full Game Unlock access will not be activated
              until Google Play confirms successful settlement and purchase verification succeeds.
              Failed or cancelled charges are handled directly by Google Play and your payment
              provider.
            </li>
            <li>
              <strong>Duplicate Charges or Activation Issues:</strong> If you experience a duplicate
              charge or your Full Game Unlock does not activate after a confirmed Google Play
              payment, first try using the Restore Purchases option while signed in to the same
              Google Play account. If the issue persists, please contact us with your Google Play
              Order ID (without sharing sensitive banking or UPI PIN information) so we can assist
              you.
            </li>
            <li>
              <strong>Refund Policy:</strong> All refund requests for RUBI MINE in-app purchases are
              handled in accordance with applicable <strong>Google Play refund policies</strong> and
              procedures, as well as any mandatory consumer protection rights available under
              applicable law. You may submit a refund request directly through your Google Play
              Order History or Google Play Help Center. If a purchase is refunded or reversed by
              Google Play, the corresponding Full Game Unlock entitlement may be revoked.
            </li>
          </ul>
        </section>

        {/* 11. Restore Purchases */}
        <section id="section-11" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            11. Restore Purchases
          </h2>
          <p>
            If you previously purchased the optional One-Time Full Game Unlock and later reinstall
            RUBI MINE, clear app data, or switch to another supported Android device, you can
            restore your Full Game Unlock without paying again.
          </p>
          <p>
            To restore your purchase, ensure that you are signed in on your Android device with the{' '}
            <strong>same Google Play account</strong> that originally completed the purchase, have
            an active internet connection, and use the in-app Restore Purchases option (or sign in
            with your linked Google account where applicable). Restoration requires successful
            verification of your valid purchase entitlement through Google Play Billing. Purchases
            made on one Google Play account cannot be transferred to a different Google Play
            account.
          </p>
        </section>

        {/* 12. Fair Play and Prohibited Activities */}
        <section id="section-12" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            12. Fair Play and Prohibited Activities
          </h2>
          <p>
            To maintain a fair, safe, and enjoyable experience for all players, you agree to play
            RUBI MINE honestly and lawfully. You must not engage in any of the following prohibited
            activities:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              Cheating, using bots, automation scripts, emulators designed for manipulation, or
              unauthorized third-party tools to alter gameplay outcomes or artificially generate
              Keys or level progress.
            </li>
            <li>
              Hacking, reverse-engineering, decompiling, disassembling, or attempting to extract the
              source code or protected assets of RUBI MINE, except where expressly permitted by
              applicable law.
            </li>
            <li>
              Modifying, tampering with, or patching game files, APK packages, local save data, or
              cloud storage records.
            </li>
            <li>
              Intentionally exploiting software bugs, glitches, or advertisement reward mechanisms
              for unfair advantage.
            </li>
            <li>
              Copying, redistributing, hosting, selling, or sharing unauthorized or modified copies
              of RUBI MINE outside official distribution channels such as Google Play.
            </li>
            <li>
              Interfering with, disrupting, overloading, or attempting unauthorized access to game
              services, Firebase cloud storage, analytics endpoints, or purchase verification
              systems.
            </li>
            <li>
              Engaging in fraudulent purchase activities, fake purchase receipts, chargeback abuse,
              or attempting to bypass Google Play Billing verification.
            </li>
          </ul>
        </section>

        {/* 13. Intellectual Property Rights */}
        <section id="section-13" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            13. Intellectual Property Rights
          </h2>
          <p>
            RUBI MINE — including its name, logo, RUBI TECH PARK branding, game design, puzzles,
            level layouts, artwork, graphics, visual elements, user interface, audio, text, and
            underlying software code — is the intellectual property of <strong>RUBI TECH PARK</strong>{' '}
            or its licensors and is protected by applicable copyright, trademark, and intellectual
            property laws.
          </p>
          <p>
            Subject to your compliance with these Terms, RUBI TECH PARK grants you a limited,
            personal, non-exclusive, non-transferable, revocable license to download, install, and
            play RUBI MINE on a supported Android device solely for your personal, non-commercial
            entertainment. Nothing in these Terms transfers any ownership rights in the Game or its
            content to you.
          </p>
        </section>

        {/* 14. Account Suspension and Termination */}
        <section id="section-14" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            14. Account Suspension and Termination
          </h2>
          <p>
            We may temporarily restrict, suspend, or terminate your access to RUBI MINE or its cloud
            storage features if we reasonably determine that you have committed a serious violation
            of these Terms — such as fraudulent purchase activity, hacking, tampering with game
            files or servers, or repeated abuse of game systems — or if required to comply with
            applicable law or protect the integrity of the Game and other users.
          </p>
          <p>
            We are committed to fair treatment. Where reasonable and legally permissible, we will
            review disputes in good faith if you believe a restriction was applied in error. You
            may contact us using the contact details in Section 21 to request a review. Any
            restriction or termination will remain subject to your applicable statutory consumer
            rights and Google Play&rsquo;s purchase and refund policies.
          </p>
          <p>
            You may stop using RUBI MINE at any time by uninstalling the App from your device. To
            request deletion of your cloud-stored RUBI MINE data, please follow the data deletion
            instructions in our{' '}
            <a
              href="/privacy-policy/rubi-mine"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('privacy-policy/rubi-mine');
              }}
              className="text-[#315D82] dark:text-[#6F9FC5] font-semibold underline"
            >
              RUBI MINE Privacy Policy
            </a>
            .
          </p>
        </section>

        {/* 15. Game Updates and Availability */}
        <section id="section-15" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            15. Game Updates and Availability
          </h2>
          <p>
            We may periodically release updates to RUBI MINE through Google Play to introduce bug
            fixes, security improvements, compatibility updates for newer Android versions, level
            adjustments, or feature enhancements. Certain updates may be required to continue using
            cloud sync, Google Play Billing, or online features smoothly.
          </p>
          <p>
            While we strive to keep RUBI MINE reliable and accessible, we do not guarantee
            continuous, uninterrupted, or error-free availability. Access to cloud storage, Google
            Sign-In, advertisements, or purchase verification may be temporarily interrupted during
            maintenance, updates, network outages, or third-party service disruptions.
          </p>
        </section>

        {/* 16. Third-Party Services */}
        <section id="section-16" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            16. Third-Party Services
          </h2>
          <p>
            RUBI MINE integrates trusted third-party services provided by Google to deliver core
            authentication, cloud storage, analytics, advertising, and billing functionality:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Google Sign-In:</strong> Provides account authentication so you can sign in
              and link your game progress.
            </li>
            <li>
              <strong>Firebase Cloud Storage:</strong> Stores and synchronizes eligible gameplay
              progress, levels, keys, and achievements in the cloud.
            </li>
            <li>
              <strong>Firebase Analytics:</strong> Collects aggregated app usage, device, and
              interaction insights to help us evaluate gameplay performance and improve RUBI MINE.
              (Note: RUBI MINE does <strong>not</strong> use Firebase Crashlytics.)
            </li>
            <li>
              <strong>Google AdMob:</strong> Serves advertisements, including optional rewarded
              video ads that grant in-game Keys upon verified completion.
            </li>
            <li>
              <strong>Google Play Billing:</strong> Processes the optional One-Time Full Game Unlock
              purchase, purchase verification, and purchase restoration.
            </li>
          </ul>
          <p>
            Your use of these third-party services is also governed by their respective terms and
            privacy policies:
          </p>
          <ul className="space-y-2.5 pt-1">
            <li>
              <a
                href="https://policies.google.com/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#315D82] dark:text-[#6F9FC5] font-medium hover:underline break-all"
              >
                <span>Google Terms of Service (https://policies.google.com/terms)</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </li>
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
                href="https://firebase.google.com/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#315D82] dark:text-[#6F9FC5] font-medium hover:underline break-all"
              >
                <span>Google Firebase Terms of Service (https://firebase.google.com/terms)</span>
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
                  Google Advertising &amp; AdMob Policies (https://policies.google.com/technologies/ads)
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

        {/* 17. Disclaimer of Warranties */}
        <section id="section-17" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            17. Disclaimer of Warranties
          </h2>
          <p>
            To the fullest extent permitted by applicable law, RUBI MINE is provided on an
            &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. While RUBI TECH PARK works to
            deliver a well-engineered and enjoyable puzzle game, we do not make warranties or
            guarantees — whether express or implied — that the Game will always be uninterrupted,
            error-free, compatible with every Android device or operating system configuration, or
            free from occasional technical issues or third-party service outages.
          </p>
          <p>
            Nothing in this section excludes or limits any warranty or statutory right that cannot
            lawfully be excluded or limited under applicable consumer protection laws.
          </p>
        </section>

        {/* 18. Limitation of Liability */}
        <section id="section-18" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            18. Limitation of Liability
          </h2>
          <p>
            To the maximum extent permitted by applicable law, RUBI TECH PARK shall not be liable
            for indirect, incidental, consequential, or special damages — including loss of
            unsynchronized local gameplay progress, mobile data charges, or interruptions caused by
            network failures or third-party platforms such as Google Sign-In, Firebase, Google
            AdMob, or Google Play — arising out of or relating to your use of or inability to use
            RUBI MINE.
          </p>
          <p>
            For any direct claim arising from a verified paid purchase in RUBI MINE, our liability
            shall be reasonably limited to the amount you actually paid for the relevant Full Game
            Unlock purchase, except where a different remedy is required by applicable law.
          </p>
          <p>
            <strong>Consumer Rights Preserved:</strong> Nothing in these Terms limits or excludes
            liability for fraud, willful misconduct, gross negligence, or any other liability or
            statutory consumer right that cannot legally be excluded or limited under applicable
            consumer protection laws.
          </p>
        </section>

        {/* 19. Changes to the Game and These Terms */}
        <section id="section-19" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            19. Changes to the Game and These Terms
          </h2>
          <p>
            We may update, modify, add, or refine levels, chapters, gameplay features, or technical
            integrations in RUBI MINE from time to time to improve the Game or maintain compliance
            with platform and legal requirements.
          </p>
          <p>
            We may also revise these Terms &amp; Conditions periodically. When we make changes, we
            will update the Effective Date at the top of this page and publish the updated Terms at{' '}
            <a
              href="https://rubitechpark.live/terms-and-conditions/rubi-mine"
              className="text-[#315D82] dark:text-[#6F9FC5] font-medium underline break-all"
            >
              https://rubitechpark.live/terms-and-conditions/rubi-mine
            </a>
            . Your continued use of RUBI MINE after updated Terms take effect indicates your
            acceptance of the revised Terms. If you do not agree to the updated Terms, you should
            discontinue using the Game.
          </p>
        </section>

        {/* 20. Governing Law and Jurisdiction */}
        <section id="section-20" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            20. Governing Law and Jurisdiction
          </h2>
          <p>
            These Terms &amp; Conditions and any dispute or claim arising out of or in connection
            with your use of RUBI MINE shall be governed by and construed in accordance with the
            applicable laws of <strong>India</strong>, subject to mandatory consumer protection laws
            and applicable jurisdiction requirements in your place of residence where required by
            law.
          </p>
          <p>
            Before initiating formal legal proceedings, we encourage you to contact RUBI TECH PARK
            directly using the contact details below so that we can try to resolve your concern
            promptly and amicably.
          </p>
        </section>

        {/* 21. Contact Information */}
        <section id="section-21" className="scroll-mt-24 space-y-4">
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#182638] dark:text-[#F1F5F9]">
            21. Contact Information
          </h2>
          <p>
            If you have any questions about these Terms &amp; Conditions, purchase restoration, or
            support for RUBI MINE, please contact the developer:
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

              <div className="flex items-start gap-2.5 pt-2 border-t border-[#D5DEE8] dark:border-[#30445B]">
                <Shield className="w-4 h-4 mt-0.5 text-[#315D82] dark:text-[#6F9FC5] shrink-0" />
                <div>
                  <span className="font-medium text-[#182638] dark:text-[#F1F5F9]">
                    Privacy Policy:{' '}
                  </span>
                  <a
                    href="/privacy-policy/rubi-mine"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('privacy-policy/rubi-mine');
                    }}
                    className="text-[#315D82] dark:text-[#6F9FC5] hover:underline break-all"
                  >
                    https://rubitechpark.live/privacy-policy/rubi-mine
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
