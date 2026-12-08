import { Link } from "wouter";

const links = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Use" },
  { href: "/disclaimer", label: "Disclaimers" },
  { href: "/accessibility", label: "Accessibility" },
];

export default function SiteFooter() {
  return (
    <footer className="mt-16 lacquer" data-testid="site-footer">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-[1.4fr_1fr] md:px-8">
        <div>
          <div className="flex items-center gap-3">
            <svg aria-hidden="true" viewBox="0 0 32 32" className="h-8 w-8"><path d="M7 28V15a9 9 0 0 1 18 0v13" fill="none" stroke="hsl(40 72% 68%)" strokeWidth="1.6" /><circle cx="16" cy="7" r="1.4" fill="hsl(40 72% 68%)" /></svg>
            <span className="display text-2xl italic">Last Mile</span>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[hsl(40_25%_84%)]">A rescue desk for All-or-Nothing Ramadan campaigns caught in the final gap. Built for the BuildGood Ramadan Global Buildathon, Social Good track.</p>
        </div>
        <nav aria-label="Legal" className="flex flex-col gap-1 md:items-end">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center text-sm font-medium text-[hsl(40_35%_92%)] underline-offset-4 hover:text-gold hover:underline">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-[hsl(40_60%_70%/0.15)]">
        <p className="mx-auto max-w-7xl px-5 py-4 text-xs text-[hsl(40_20%_78%)] md:px-8">Pledges unlock only at 100%. Last Mile never holds live campaign funds.</p>
      </div>
    </footer>
  );
}
