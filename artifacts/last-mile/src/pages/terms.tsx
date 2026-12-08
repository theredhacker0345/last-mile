import { LegalLayout, Section } from "@/components/lm/LegalLayout";

export default function TermsPage() {
  return (
    <LegalLayout title="Terms of Use" description="The rules for using Last Mile, including squad seats, the Solo Finisher, the Rescue Pool, and how sandbox and live modes differ.">
      <p>By using Last Mile you agree to these terms. If you do not agree, please do not use the app.</p>

      <Section title="What Last Mile is">
        <p>Last Mile helps supporters find All-or-Nothing Ramadan campaigns that are close to their goal and coordinate the final gap through squad seats, a Solo Finisher option, or a shared Rescue Pool. Last Mile is not a charity, a payment processor, or a fundraising platform of its own.</p>
      </Section>

      <Section title="Demo mode, sandbox mode, and live mode">
        <ul className="list-disc space-y-2 pl-6">
          <li><strong>Demo mode</strong> shows an illustrative dataset. Campaigns, amounts, and activity in demo mode are not real, and no money moves.</li>
          <li><strong>PayGood Sandbox</strong> is a test environment. Sandbox checkouts create test records only and do not charge a real card.</li>
          <li><strong>Live mode</strong> shows real campaigns from LaunchGood. Donations are completed on LaunchGood, not on Last Mile. A pledge you confirm in Last Mile is recorded as Self-Reported Squad Progress and is not verified payment.</li>
        </ul>
        <p>The status badges at the top of each page show which mode each connected service is in.</p>
      </Section>

      <Section title="Pricing and amounts">
        <p>The charge for squad seats is always calculated on our server as the number of seats multiplied by the campaign's seat price. Amounts sent from your browser are not trusted. Rescue Pool contributions must be whole dollar amounts.</p>
      </Section>

      <Section title="Rescue Pool">
        <p>The Rescue Pool is described as funds intended to cover the final gap on a campaign only when that campaign can reach 100% of its goal. During the buildathon the pool runs in the sandbox and holds no real funds.</p>
      </Section>

      <Section title="Acceptable use">
        <ul className="list-disc space-y-2 pl-6">
          <li>Do not submit names or du'a messages that are abusive, unlawful, or that impersonate others.</li>
          <li>Do not attempt to bypass rate limits, tamper with prices, or probe the service for weaknesses.</li>
          <li>Do not use automated scripts to claim seats or generate activity.</li>
        </ul>
        <p>We may remove content or block access that breaks these rules. Requests are limited to 15 write operations per minute per address.</p>
      </Section>

      <Section title="Third-party content">
        <p>Campaign information comes from LaunchGood and other third parties. Campaign owners are responsible for their own content and for delivering what they promise. Zakat eligibility information comes from the Qaf API and is described in our Disclaimers.</p>
      </Section>

      <Section title="No warranty and limitation of liability">
        <p>Last Mile is provided as is, without warranties of any kind. As a buildathon project it may change, reset, or go offline without notice. To the extent the law allows, the Last Mile contributors are not liable for any loss arising from your use of the app or from reliance on its content.</p>
      </Section>

      <Section title="Changes">
        <p>We may update these terms. Continued use after an update means you accept the revised terms.</p>
      </Section>
    </LegalLayout>
  );
}
