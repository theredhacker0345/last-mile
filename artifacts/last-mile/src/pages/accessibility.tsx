import { LegalLayout, Section } from "@/components/lm/LegalLayout";

export default function AccessibilityPage() {
  return (
    <LegalLayout title="Accessibility Statement" description="How Last Mile supports keyboard, screen reader, and reduced-motion users, and how to report an accessibility problem.">
      <p>We want Last Mile to be usable by everyone giving in Ramadan, and we work toward WCAG 2.1 AA.</p>

      <Section title="What we have done">
        <ul className="list-disc space-y-2 pl-6">
          <li>A skip link and landmark regions on each page.</li>
          <li>Visible focus rings and a minimum 44px target size for interactive controls.</li>
          <li>Dialogs and drawers with labels, Escape to close, and focus kept inside while open.</li>
          <li>Funding bars with progressbar semantics, and seats that announce their state and selection to screen readers.</li>
          <li>Arabic source passages marked for automatic text direction.</li>
          <li>Reduced-motion preferences respected for animations.</li>
        </ul>
      </Section>

      <Section title="Known limits">
        <p>Focus does not yet return to the triggering button when a dialog closes, and we have not completed a full audit with assistive technology. Some Arabic passages come directly from source texts and are not vocalized.</p>
      </Section>

      <Section title="Report a problem">
        <p>If something on Last Mile is hard to use, tell the maintainers through the project's repository. Include the page, your device and browser, and any assistive technology you use.</p>
      </Section>
    </LegalLayout>
  );
}
