const faqs = [
  {
    question: "What is Last Mile?",
    answer:
      "Last Mile is a Ramadan campaign rescue platform. Its Rescue Radar surfaces near-goal campaigns so supporters can help close the final funding gap.",
  },
  {
    question: "How does an All-or-Nothing Ramadan campaign work?",
    answer:
      "An All-or-Nothing campaign must reach its stated funding goal before its deadline to unlock the funds. Last Mile helps supporters coordinate a final push for campaigns that have not reached the goal yet.",
  },
  {
    question: "How does Qaf help verify Zakat eligibility?",
    answer:
      "Last Mile displays campaign-level Zakat eligibility information and supporting references from Qaf when available. This information is evidence for review, not a personal religious ruling; illustrative fallback information is labeled.",
  },
  {
    question: "What is the PayGood Rescue Pool?",
    answer:
      "The PayGood Rescue Pool is a shared pool intended to cover final funding gaps on eligible near-goal campaigns. The app states that contributions are released to a campaign only when it crosses 100% of its goal.",
  },
  {
    question: "How can supporters rescue a campaign?",
    answer:
      "Supporters can claim one or more available squad seats, or use the Solo Finisher option to cover the remaining amount. Payment behavior depends on whether the app is in demo or live mode.",
  },
];

export default function SeoFaqSection() {
  return (
    <section aria-labelledby="last-mile-faq-title" className="mx-auto max-w-7xl px-5 md:px-8 py-16 md:py-24">
      <div className="max-w-5xl">
        <p className="inline-flex items-center gap-3 text-sm font-medium text-gold-deep"><span className="h-px w-10 bg-[hsl(var(--gold-deep))]" />Straight answers</p>
        <h2 id="last-mile-faq-title" className="display mt-3 text-3xl md:text-4xl">
          Frequently asked questions
        </h2>
        <dl className="mt-8 overflow-hidden rounded-2xl border hairline paper divide-y divide-[hsl(160_30%_8%/0.1)]">
          {faqs.map(({ question, answer }) => (
            <div key={question} className="grid gap-2 px-6 py-6 md:grid-cols-[1fr_1.3fr] md:gap-10 md:px-8">
              <dt className="display text-xl md:text-[1.4rem] leading-snug">{question}</dt>
              <dd className="max-w-2xl text-sm leading-relaxed text-foreground/75 md:text-base">
                {answer}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
