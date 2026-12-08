import { LegalLayout, Section } from "@/components/lm/LegalLayout";

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy" description="What data Last Mile collects when you claim a squad seat or sponsor the Rescue Pool, who processes it, and how long it is kept.">
      <p>Last Mile is a Ramadan campaign rescue app built for the BuildGood Ramadan Global Buildathon. This policy explains what information the app handles. We collect only what the features need.</p>

      <Section title="Information you give us">
        <ul className="list-disc space-y-2 pl-6">
          <li><strong>Donor name</strong> (optional, up to 40 characters). Shown on the seat you claim unless you choose to give anonymously.</li>
          <li><strong>Du'a message</strong> (optional, up to 140 characters). Shown in the public activity feed for the campaign.</li>
          <li><strong>Anonymous preference.</strong> When selected, your name is replaced with "Anonymous" everywhere in the app.</li>
          <li><strong>Payment details.</strong> Last Mile does not collect or store card numbers. Checkout runs against the PayGood Sandbox, a test environment. The app keeps only a transaction ID, the amount, the seat count, and a test card's last four digits.</li>
        </ul>
        <p>Do not enter personal information you do not want displayed publicly in the name or du'a fields.</p>
      </Section>

      <Section title="Information collected automatically">
        <p>Our server uses your IP address in memory to enforce a limit of 15 write requests per minute. The address is not saved to the database and is cleared when the server restarts. Standard server logs record the request method, path, status code, and response time. Last Mile does not use advertising cookies, analytics trackers, or fingerprinting.</p>
      </Section>

      <Section title="Third-party services">
        <ul className="list-disc space-y-2 pl-6">
          <li><strong>LaunchGood</strong> supplies live campaign data. In live mode, donations are made on LaunchGood and are governed by its own terms and privacy policy. Last Mile shows anonymous LaunchGood donors only as "Anonymous" and omits amounts the provider does not disclose.</li>
          <li><strong>PayGood Sandbox</strong> receives a test customer record and a test payment when you complete a sandbox checkout.</li>
          <li><strong>Qaf API</strong> receives a search query about Zakat categories when you open a Zakat eligibility proof. No personal information is sent.</li>
          <li><strong>Google Fonts</strong> serves the typefaces used by the site, which means your browser contacts Google when the page loads.</li>
        </ul>
      </Section>

      <Section title="How we use and retain information">
        <p>We use the information only to display seat claims and activity, generate your receipt, and keep the demo working. Seat claims, du'a messages, and receipts are stored in the app's database for the life of the campaign record. Demo campaigns can be reset at any time.</p>
        <p>We do not sell your information or use it for advertising.</p>
      </Section>

      <Section title="Your choices">
        <p>Give anonymously to keep your name off the public seat grid and feed. To ask for a specific entry to be removed, contact the Last Mile maintainers through the project's repository and include the campaign and the approximate time of your claim.</p>
      </Section>

      <Section title="Children">
        <p>Last Mile is not directed to children under 13, and we do not knowingly collect their information.</p>
      </Section>

      <Section title="Changes">
        <p>We may update this policy as the app moves from the sandbox to live payments. The date at the top shows the latest revision.</p>
      </Section>
    </LegalLayout>
  );
}
