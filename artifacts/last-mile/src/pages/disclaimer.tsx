import { LegalLayout, Section } from "@/components/lm/LegalLayout";

export default function DisclaimerPage() {
  return (
    <LegalLayout title="Disclaimers" description="Important limits on Zakat eligibility information, campaign data, sandbox payments, and self-reported pledges in Last Mile.">
      <Section title="Zakat eligibility is not a religious ruling">
        <p>The Zakat-Verified badge and the eligibility proof drawer present reference passages retrieved from the Qaf API (Shamela corpus), showing the book, author, volume, and printed page where available. They are evidence for you to review, not a fatwa and not a guarantee that a campaign qualifies for your Zakat.</p>
        <p>Where live passages are not available, the app shows an illustrative fiqh principle summary and labels it as such, with no volume or page number. Please consult a qualified scholar about your own Zakat obligations and the eligibility of a specific recipient.</p>
      </Section>

      <Section title="Campaign information">
        <p>Campaign details, goals, amounts raised, and deadlines are supplied by LaunchGood or, in demo mode, by an illustrative dataset. They can be out of date. Always confirm details on the campaign's own page before giving.</p>
      </Section>

      <Section title="Sandbox payments">
        <p>Payments made through the PayGood Sandbox are test transactions. They do not transfer money to any campaign, and transaction IDs shown on receipts are test references, not proof of a real donation.</p>
      </Section>

      <Section title="Self-reported pledges">
        <p>In live mode, confirming a pledge in Last Mile records Self-Reported Squad Progress. It does not verify that you donated on LaunchGood. Only the campaign's own total on LaunchGood reflects real contributions.</p>
      </Section>

      <Section title="All-or-Nothing campaigns">
        <p>An All-or-Nothing campaign only keeps funds if it reaches its goal before the deadline. Last Mile cannot guarantee that a campaign will be funded, even when seats are claimed.</p>
      </Section>

      <Section title="Affiliation">
        <p>Last Mile is an independent buildathon project. It is not operated by, endorsed by, or affiliated with LaunchGood, PayGood, or Qaf beyond using their public APIs.</p>
      </Section>
    </LegalLayout>
  );
}
