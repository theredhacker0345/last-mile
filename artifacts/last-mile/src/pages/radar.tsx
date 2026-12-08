import { useState } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Clock, Users, Receipt, HandCoins } from "lucide-react";
import { useGetRescueRadar, getGetRescueRadarQueryKey, type CampaignSummary } from "@workspace/api-client-react";
import { Masthead, ModeBadge, SponsorStatusStrip, ProgressRail, Countdown, ZakatBadge } from "@/components/lm/primitives";
import { ZakatDrawer, SponsorModal } from "@/components/lm/dialogs";
import SeoFaqSection from "@/components/lm/SeoFaqSection";
import { Skeleton } from "@/components/ui/skeleton";
import { usd, pct, riskLevel, useDocumentMeta } from "@/lib/lm";

const CAT_TONE: Record<string, string> = {
  water: "hsl(196 45% 34%)", iftar: "hsl(28 70% 38%)", orphan: "hsl(340 35% 38%)", medical: "hsl(4 55% 40%)", general: "hsl(156 50% 24%)",
};

function Metric({ label, value, i, testId, note }: { label: string; value: string; i: number; testId: string; note: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.08, duration: reduceMotion ? 0 : 0.4 }} className="relative px-6 py-6 md:py-7">
      <div className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[hsl(40_45%_82%)]">
        <svg aria-hidden="true" viewBox="0 0 10 12" className="h-3 w-2.5 text-gold"><path d="M1 11V5a4 4 0 0 1 8 0v6" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
        {label}
      </div>
      <div className="num mt-3 text-3xl md:text-[2.4rem] leading-none text-[hsl(40_45%_97%)]" data-testid={testId}>{value}</div>
      <div className="mt-2 text-xs text-[hsl(40_25%_78%)]">{note}</div>
    </motion.div>
  );
}

function CampaignRow({ c, rank, onZakat }: { c: CampaignSummary; rank: number; onZakat: (id: string) => void }) {
  const reduceMotion = useReducedMotion();
  const rescued = c.status === "rescued";
  const risk = riskLevel(c.hoursRemaining, c.percentFunded);
  const seatsToClose = Math.max(1, Math.ceil(c.remainingAmount / c.seatPrice));
  const tone = CAT_TONE[c.imageCategory] ?? CAT_TONE.general;
  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: reduceMotion ? 0 : Math.min(0.32, rank * 0.07), ease: [0.22, 1, 0.36, 1] }}
      className="group lift relative grid grid-cols-1 overflow-hidden rounded-2xl border hairline paper md:grid-cols-[88px_1fr_300px]"
      data-testid={`card-campaign-${c.id}`}
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1" style={{ background: tone }} />
      <div className="hidden md:flex flex-col items-center justify-between border-r hairline py-7">
        <div className="num text-4xl font-light text-foreground/30 leading-none">{String(rank).padStart(2, "0")}</div>
        <svg aria-hidden="true" viewBox="0 0 40 52" className="h-12 w-10" style={{ color: tone }}>
          <path d="M4 50V22a16 16 0 0 1 32 0v28" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <path d="M12 50V24a8 8 0 0 1 16 0v26" fill="none" stroke="currentColor" strokeOpacity=".5" strokeWidth="1.1" />
        </svg>
      </div>
      <div className="p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="num text-sm text-foreground/40 md:hidden">{String(rank).padStart(2, "0")}</span>
          {rescued ? (
            <span className="rounded-full bg-primary px-3 py-1 text-[0.7rem] font-semibold text-primary-foreground">Rescued, 100% unlocked</span>
          ) : c.isAllOrNothing ? (
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.7rem] font-semibold ${risk.tone === "critical" ? "btn-gold" : "bg-[hsl(38_70%_90%)] text-[hsl(28_80%_26%)] ring-1 ring-[hsl(34_70%_60%/0.4)]"}`} data-testid={`status-risk-${c.id}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${risk.tone === "critical" ? "bg-[hsl(28_70%_12%)] pulse-dot" : "bg-[hsl(28_80%_40%)]"}`} />
              All-or-Nothing: {risk.label}
            </span>
          ) : null}
          {c.isZakatVerified && <ZakatBadge category={c.zakatCategory} onClick={() => onZakat(c.id)} />}
          <span className="rounded-full border px-2.5 py-1 text-[0.68rem] font-semibold capitalize" style={{ color: tone, borderColor: `${tone.replace(")", " / .3)")}` }}>{c.category}</span>
        </div>
        <h3 className="display mt-4 text-2xl md:text-[2.05rem] leading-[1.1] font-medium" data-testid={`text-title-${c.id}`}>{c.title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground">{c.location}, organised by <span className="text-foreground/80">{c.organizer}</span></p>
        <p className="mt-3 text-[0.95rem] leading-relaxed text-foreground/75 max-w-2xl line-clamp-2">{c.summary}</p>
        <div className="mt-4 max-w-2xl"><ProgressRail percent={c.percentFunded} /></div>
        <div className="mt-2 flex max-w-2xl justify-between text-xs text-muted-foreground">
          <span><span className="num text-foreground">{usd(c.raisedAmount)}</span> of <span className="num">{usd(c.goalAmount)}</span></span>
          <span className="num text-foreground font-semibold">{pct(c.percentFunded)}</span>
        </div>
      </div>
      <div className="flex flex-col justify-between gap-5 border-t hairline bg-[hsl(38_35%_95%/0.7)] p-6 md:border-l md:border-t-0 md:p-8">
        <div>
          <div className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{rescued ? "Unlocked" : "Final gap"}</div>
          <div className={`num text-[2.6rem] leading-none mt-2 ${rescued ? "text-primary" : "text-gold-deep"}`} data-testid={`text-remaining-${c.id}`}>{rescued ? usd(c.goalAmount) : usd(c.remainingAmount)}</div>
          {!rescued && (
            <>
              <div className="mt-4 flex items-center gap-2 text-sm"><Clock className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" /><Countdown deadlineIso={c.deadlineIso} /><span className="text-xs text-muted-foreground">left</span></div>
              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-card px-2.5 py-1 text-xs text-primary" data-testid={`text-split-${c.id}`}>
                <Users className="h-3 w-3" aria-hidden="true" /><span className="num">{Math.min(seatsToClose, c.openSeatsCount || seatsToClose)} seats × {usd(c.seatPrice)}</span> closes it
              </div>
            </>
          )}
        </div>
        {rescued ? (
          <Link href={`/rescue/${c.id}/rescued`} data-testid={`link-receipt-${c.id}`} className="inline-flex min-h-12 items-center justify-between rounded-xl border border-primary/40 bg-card px-4 py-3 font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground">
            View Rescue Receipt <Receipt className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : (
          <Link href={`/rescue/${c.id}`} data-testid={`link-launch-${c.id}`} className="btn-primary inline-flex min-h-12 items-center justify-between rounded-xl px-4 py-3 font-semibold">
            Launch Squad Close <ArrowUpRight className="h-4 w-4 transition duration-300 group-hover:rotate-45" aria-hidden="true" />
          </Link>
        )}
      </div>
    </motion.article>
  );
}

export default function RadarPage() {
  const reduceMotion = useReducedMotion();
  useDocumentMeta(
    "Last Mile — Rescue Near-Goal Ramadan Campaigns Before They Expire",
    "All-or-Nothing Ramadan campaigns fail silently. Last Mile finds campaigns stuck between 75% and 95% funded and turns the final gap into a winnable collective squad sprint.",
  );
  const { data, isLoading, isError, refetch } = useGetRescueRadar({ query: { refetchInterval: 15000, queryKey: getGetRescueRadarQueryKey() } });
  const [zakatId, setZakatId] = useState<string | null>(null);
  const [sponsorOpen, setSponsorOpen] = useState(false);
  const campaigns = data ? [...data.campaigns].sort((a, b) => (a.status === "rescued" ? 1 : 0) - (b.status === "rescued" ? 1 : 0)) : [];

  return (
    <div className="min-h-[100dvh]">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <div className="border-b hairline bg-[hsl(38_35%_92%/0.6)]"><div className="mx-auto max-w-7xl px-5 md:px-8 py-1.5 flex flex-wrap items-center justify-between gap-3">
        {data ? <ModeBadge mode={data.mode} banner={data.modeBanner} /> : <Skeleton className="h-7 w-72 rounded-full" />}
        {data && (
          <SponsorStatusStrip
            mode={data.mode}
            launchgoodConfigured={data.launchgoodConfigured}
            paygoodConfigured={data.paygoodConfigured}
            qafConfigured={data.qafConfigured}
          />
        )}
      </div></div>
      <Masthead />
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-7xl px-5 md:px-8">
        <section className="grid md:grid-cols-12 gap-8 pt-12 md:pt-20 pb-12">
          <div className="md:col-span-9">
            <motion.div initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="inline-flex items-center gap-3 text-sm font-medium text-gold-deep"><span className="h-px w-10 bg-[hsl(var(--gold-deep))]" />Ramadan 1446, the final-gap desk</motion.div>
            <motion.h1
              initial={reduceMotion ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="display mt-6 text-[2.7rem] leading-[1] sm:text-6xl md:text-[5.6rem] font-light tracking-[-0.035em]" data-testid="text-hero"
            >
              All-or-Nothing campaigns <em className="font-normal text-gold-deep">fail silently.</em> Make the final gap visible, and winnable.
            </motion.h1>
          </div>
          <motion.div initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: reduceMotion ? 0 : 0.3 }} className="md:col-span-3 md:pt-10 flex flex-col justify-end gap-5">
            <p className="text-base leading-relaxed text-foreground/80">When a campaign ends at 94%, every pledge is returned and the well is never dug. We find campaigns stuck between 78% and 95%, split the gap into seats, and close it together — tonight.</p>
            <button data-testid="button-open-sponsor" onClick={() => setSponsorOpen(true)} className="btn-gold inline-flex min-h-12 items-center gap-2 self-start rounded-xl px-5 py-3 font-semibold">
              <HandCoins className="h-4 w-4" aria-hidden="true" /> Sponsor the Last Mile Rescue Pool
            </button>
          </motion.div>
        </section>

        <section className="lacquer brass-edge relative isolate overflow-hidden rounded-2xl" data-testid="section-impact" aria-label="Rescue impact">
          <svg aria-hidden="true" focusable="false" viewBox="0 0 240 180" className="pointer-events-none absolute -right-3 -top-5 hidden h-44 w-60 text-[hsl(40_70%_70%/0.14)] md:block">
            <path d="M35 165V90a85 85 0 0 1 170 0v75" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <path d="M58 165V91a62 62 0 0 1 124 0v74" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <path d="M83 165V92a37 37 0 0 1 74 0v73" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <path d="M120 34v32m-9-9 9 9 9-9" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="120" cy="92" r="3" fill="currentColor" />
          </svg>
          <div className="relative grid grid-cols-2 divide-x divide-y divide-[hsl(40_60%_70%/0.16)] md:grid-cols-4 md:divide-y-0">
            {data ? (
              <>
                <Metric i={0} label="Campaigns rescued" value={String(data.impact.campaignsRescued)} testId="text-metric-rescued" note="Crossed 100% this Ramadan" />
                <Metric i={1} label="Dollars unlocked" value={usd(data.impact.dollarsUnlocked)} testId="text-metric-unlocked" note="Released, not refunded" />
                <Metric i={2} label="Squad seats claimed" value={String(data.impact.activeSquadSeatsClaimed)} testId="text-metric-seats" note="Across open rescues" />
                <Metric i={3} label="Rescue pool balance" value={usd(data.impact.rescuePoolBalance)} testId="text-metric-pool" note="Held for final gaps" />
              </>
            ) : (
              [0, 1, 2, 3].map((i) => <div key={i} className="p-6" aria-hidden="true"><Skeleton className="h-3 w-24 bg-[hsl(40_40%_90%/0.18)]" /><Skeleton className="h-8 w-28 mt-3 bg-[hsl(40_40%_90%/0.18)]" /></div>)
            )}
          </div>
        </section>

        <section className="mt-16 pb-24" aria-labelledby="radar-heading" aria-busy={isLoading}>
          <div className="flex items-end justify-between border-b rule-double pb-4">
            <h2 id="radar-heading" className="display text-3xl md:text-4xl">Rescue Radar</h2>
            <div className="text-sm text-muted-foreground text-right">
              {data ? <><span className="num text-foreground">{data.impact.totalNearGoalCount}</span> near-goal campaigns, ranked by urgency</> : "Scanning…"}
            </div>
          </div>
          {isLoading && <p className="sr-only" role="status">Scanning for near-goal campaigns.</p>}
          {isLoading && [0, 1, 2].map((i) => (
            <div key={i} className="grid grid-cols-[48px_1fr] gap-5 border-t border-foreground/80 py-8 md:grid-cols-[72px_1fr_280px] md:gap-8" aria-hidden="true">
              <Skeleton className="h-12 w-12" /><div className="space-y-3"><Skeleton className="h-5 w-40" /><Skeleton className="h-8 w-3/4" /><Skeleton className="h-2 w-full" /></div><Skeleton className="col-span-2 h-28 w-full md:col-span-1" />
            </div>
          ))}
          {isError && (
            <div className="border-t border-foreground/80 py-16 text-center">
              <p className="display text-2xl">The radar lost signal.</p>
              <p className="mt-2 text-sm text-muted-foreground">Campaign data could not be refreshed. Try scanning again.</p>
              <button data-testid="button-retry-radar" onClick={() => refetch()} className="mt-4 min-h-11 rounded-md bg-primary px-5 py-2.5 font-semibold text-primary-foreground">Retry scan</button>
            </div>
          )}
          {data && campaigns.length === 0 && (
            <div className="border-t border-foreground/80 py-16 text-center">
              <p className="display text-2xl">No campaigns are stranded right now.</p>
              <p className="text-muted-foreground mt-2">Every near-goal campaign has crossed the line. The radar keeps watching.</p>
            </div>
          )}
          <div className="mt-6 space-y-5">{campaigns.map((c, i) => <CampaignRow key={c.id} c={c} rank={i + 1} onZakat={setZakatId} />)}</div>
        </section>
      </main>
      <SeoFaqSection />
      <ZakatDrawer campaignId={zakatId} onClose={() => setZakatId(null)} />
      <SponsorModal open={sponsorOpen} onClose={() => setSponsorOpen(false)} />
    </div>
  );
}
