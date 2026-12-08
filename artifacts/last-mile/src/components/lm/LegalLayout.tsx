import type { ReactNode } from "react";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Masthead } from "@/components/lm/primitives";
import { useDocumentMeta } from "@/lib/lm";

export const LEGAL_UPDATED = "December 8, 2026";

export function LegalLayout({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  useDocumentMeta(`${title} | Last Mile`, description);
  return (
    <div className="min-h-[100dvh]">
      <Masthead />
      <main id="main" className="mx-auto max-w-3xl px-5 md:px-8 py-12 md:py-16">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Rescue Radar
        </Link>
        <p className="eyebrow mt-6 text-accent">Last updated {LEGAL_UPDATED}</p>
        <h1 className="display mt-3 text-4xl md:text-5xl">{title}</h1>
        <div className="mt-8 space-y-8 text-[0.98rem] leading-relaxed text-foreground/85">{children}</div>
      </main>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="display text-2xl text-foreground">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}
