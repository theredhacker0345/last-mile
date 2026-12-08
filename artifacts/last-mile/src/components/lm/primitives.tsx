import { type ReactNode, useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link } from "wouter";
import { X, ShieldCheck, Radio } from "lucide-react";
import { useNow, splitCountdown, pad } from "@/lib/lm";

export function Countdown({ deadlineIso, size = "sm" }: { deadlineIso: string; size?: "sm" | "lg" }) {
  const now = useNow();
  const c = splitCountdown(deadlineIso, now);
  const urgent = c.hoursLeft < 24;
  if (size === "lg") {
    const cells: [string, number][] = [["Days", c.d], ["Hours", c.h], ["Min", c.m], ["Sec", c.s]];
    return (
      <div className="lacquer brass-edge inline-flex items-stretch rounded-2xl p-1.5" data-testid="text-countdown" role="timer" aria-live="off">
        {cells.map(([l, v], i) => (
          <div key={l} className={`relative flex min-w-[3.9rem] flex-col items-center px-3 py-2.5 md:min-w-[4.6rem] ${i < 3 ? "border-r border-[hsl(40_60%_70%/0.15)]" : ""}`}>
            <span key={v} className={`num tick text-3xl md:text-[2.6rem] leading-none font-medium ${urgent ? "text-gold" : "text-[hsl(40_40%_96%)]"}`}>{pad(v)}</span>
            <span className="mt-2 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-[hsl(40_30%_80%)]">{l}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <span className={`num text-sm ${urgent ? "text-gold-deep font-semibold" : "text-foreground"}`} data-testid="text-countdown">
      {c.expired ? "Closed" : `${c.d > 0 ? `${c.d}d ` : ""}${pad(c.h)}:${pad(c.m)}:${pad(c.s)}`}
    </span>
  );
}

export function ProgressRail({ percent, tall = false }: { percent: number; tall?: boolean }) {
  const reduceMotion = useReducedMotion();
  const width = Math.min(100, percent);
  const done = percent >= 100;
  return (
    <div className="relative pt-6" data-testid="progress-rail">
      <div
        className={`relative w-full overflow-hidden rounded-full bg-[hsl(36_22%_87%)] shadow-[inset_0_1px_2px_hsl(160_30%_10%/0.15)] ${tall ? "h-4" : "h-2.5"}`}
        role="progressbar" aria-label="Campaign funding progress" aria-valuemin={0} aria-valuemax={100}
        aria-valuenow={Math.max(0, Math.min(100, percent))}
      >
        {!done && (
          <div className="absolute inset-0" style={{ backgroundImage: "repeating-linear-gradient(135deg, transparent 0 5px, hsl(34 80% 44% / .28) 5px 7px)" }} />
        )}
        <motion.div
          className="relative h-full rounded-full overflow-hidden sheen bg-gradient-to-r from-[hsl(158_62%_14%)] via-[hsl(156_55%_24%)] to-[hsl(152_45%_32%)] shadow-[inset_0_1px_0_hsl(150_50%_70%/0.3)]"
          initial={reduceMotion ? false : { width: 0 }}
          animate={{ width: `${width}%` }}
          transition={{ duration: reduceMotion ? 0 : 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <div className="absolute right-0 top-0 flex items-center gap-1.5">
        <svg aria-hidden="true" viewBox="0 0 10 12" className="h-3 w-2.5 text-[hsl(var(--gold-deep))]"><path d="M1 11V5a4 4 0 0 1 8 0v6" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
        <span className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-foreground">100% unlock</span>
      </div>
      <div className={`absolute right-0 w-[2px] rounded-full bg-[hsl(var(--gold-deep))] ${tall ? "top-[1.15rem] h-7" : "top-[1.15rem] h-5"}`} />
    </div>
  );
}

export function ModeBadge({ mode, banner }: { mode: "live" | "demo"; banner: string }) {
  const live = mode === "live";
  return (
    <div
      data-testid="status-mode"
      className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3 py-1.5 text-xs ${
        live ? "border-primary/30 bg-primary/5 text-primary" : "border-accent/40 bg-accent/10 text-[hsl(28_90%_30%)]"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full pulse-dot ${live ? "bg-primary" : "bg-accent"}`} />
      <span className="font-semibold uppercase tracking-wider text-[0.65rem]">{live ? "Live Radar" : "Demo Mode"}</span>
      <span className="hidden sm:inline opacity-80">{banner}</span>
    </div>
  );
}

export function SponsorStatusStrip({
  mode,
  launchgoodConfigured,
  paygoodConfigured,
  qafConfigured,
}: {
  mode: "live" | "demo";
  launchgoodConfigured: boolean;
  paygoodConfigured: boolean;
  qafConfigured: boolean;
}) {
  const items = [
    {
      name: "LaunchGood",
      live: mode === "live",
      ready: launchgoodConfigured,
      label: mode === "live" ? "Live Radar" : launchgoodConfigured ? "OAuth Ready · Demo Fallback" : "Demo Dataset",
    },
    {
      name: "PayGood",
      live: paygoodConfigured,
      ready: paygoodConfigured,
      label: paygoodConfigured ? "Sandbox API Live" : "Local Fallback",
    },
    {
      name: "Qaf API",
      live: qafConfigured,
      ready: qafConfigured,
      label: qafConfigured ? "Live Shamela" : "Illustrative Fallback",
    },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2" data-testid="status-sponsor-apis">
      {items.map((item) => (
        <span
          key={item.name}
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.68rem] font-medium ${
            item.live
              ? "border-primary/30 bg-primary/[0.06] text-primary"
              : item.ready
                ? "border-accent/40 bg-accent/10 text-[hsl(28_85%_30%)]"
                : "border-border bg-card text-muted-foreground"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              item.live ? "bg-primary" : item.ready ? "bg-accent" : "bg-muted-foreground/50"
            }`}
          />
          <span className="font-semibold">{item.name}</span>
          <span className="opacity-80">· {item.label}</span>
        </span>
      ))}
    </div>
  );
}

export function ZakatBadge({ onClick, category }: { onClick: () => void; category?: string | null }) {
  return (
    <button
      data-testid="button-zakat-proof"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); onClick(); }}
      className="group inline-flex min-h-11 items-center gap-1.5 rounded-full border border-primary/25 bg-[hsl(150_35%_93%)] px-3 py-2 text-[0.7rem] font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground"
    >
      <ShieldCheck className="h-3.5 w-3.5" />
      Zakat-Verified
      {category && <span className="font-normal opacity-70 group-hover:opacity-90">· {category}</span>}
    </button>
  );
}

export function Overlay({ open, onClose, children, side = "center", testId }: { open: boolean; onClose: () => void; children: ReactNode; side?: "center" | "right"; testId?: string }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (!open) return;
    const focusable = () => dialogRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    focusable()?.[0]?.focus();
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusable();
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.2 }}>
          <div aria-hidden="true" className="absolute inset-0 bg-[hsl(160_30%_8%/0.45)] backdrop-blur-[3px]" onClick={onClose} />
          <motion.div
            data-testid={testId}
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Last Mile information"
            className={
              side === "right"
                ? "relative ml-auto h-full w-full max-w-xl overflow-y-auto folio border-l border-[hsl(var(--gold)/0.4)] elev-3"
                : "relative m-auto w-[calc(100%-2rem)] max-w-md max-h-[92dvh] overflow-y-auto rounded-2xl paper border hairline elev-3"
            }
            initial={reduceMotion ? false : side === "right" ? { x: 60, opacity: 0 } : { y: 24, opacity: 0, scale: 0.98 }}
            animate={side === "right" ? { x: 0, opacity: 1 } : { y: 0, opacity: 1, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : side === "right" ? { x: 60, opacity: 0 } : { y: 16, opacity: 0 }}
            transition={reduceMotion ? { duration: 0 } : { type: "spring", damping: 28, stiffness: 300 }}
          >
            <button data-testid="button-close-overlay" aria-label="Close dialog" onClick={onClose} className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Masthead({ right }: { right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b hairline bg-[hsl(var(--background)/0.82)] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 md:px-8 py-3">
        <Link href="/" className="flex min-h-11 items-center gap-3" data-testid="link-home" aria-label="Last Mile home">
          <svg aria-hidden="true" viewBox="0 0 32 32" className="h-8 w-8">
            <rect x="0.5" y="0.5" width="31" height="31" rx="9" fill="hsl(156 64% 17%)" />
            <path d="M9 25V15a7 7 0 0 1 14 0v10" fill="none" stroke="hsl(40 72% 68%)" strokeWidth="1.6" />
            <path d="M13 25v-9a3 3 0 0 1 6 0v9" fill="none" stroke="hsl(40 72% 68% / .55)" strokeWidth="1.2" />
            <circle cx="16" cy="9" r="1.4" fill="hsl(40 72% 68%)" />
          </svg>
          <span className="flex flex-col leading-none">
            <span className="display text-[1.35rem] font-semibold italic text-primary">Last Mile</span>
            <span className="mt-1 hidden text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground sm:block">Ramadan Rescue Desk</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          {right}
          <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full border hairline bg-card/70 px-3 py-1.5 text-[0.68rem] font-semibold text-foreground/75">
            <Radio className="h-3 w-3 text-[hsl(var(--gold-deep))]" /> Radar on
          </span>
        </div>
      </div>
    </header>
  );
}

export function initialsOf(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "LM";
}
