import { Link } from "wouter";
import { Masthead } from "@/components/lm/primitives";
import { useDocumentMeta } from "@/lib/lm";

export default function NotFound() {
  useDocumentMeta("Page not found | Last Mile", "This page does not exist. Return to the Last Mile Rescue Radar to find campaigns that need their final gap closed.");
  return (
    <div className="min-h-[100dvh]">
      <Masthead />
      <main id="main" className="mx-auto max-w-3xl px-5 md:px-8 py-24">
        <p className="eyebrow text-accent">Error 404</p>
        <h1 className="display mt-3 text-5xl md:text-6xl">This page is not on the radar.</h1>
        <p className="mt-5 text-foreground/80">The link may be mistyped, or the campaign may have been removed.</p>
        <Link href="/" className="mt-8 inline-flex min-h-11 items-center rounded-md bg-primary px-5 font-semibold text-primary-foreground hover:brightness-110">
          Back to Rescue Radar
        </Link>
      </main>
    </div>
  );
}
