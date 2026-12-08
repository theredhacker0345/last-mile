import { useMemo, useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Zap, Users, UserPlus, Gauge, RotateCcw, ChevronDown, MessageSquareQuote, HandCoins } from "lucide-react";
import {
  useGetCampaignDetail, getGetCampaignDetailQueryKey, useClaimSquadSeats, useSoloFinishCampaign,
  useRunJudgeDemoAction, type ClaimResult, type JudgeDemoActionInputAction,
} from "@workspace/api-client-react";
import { Masthead, SponsorStatusStrip, ProgressRail, Countdown, ZakatBadge, initialsOf } from "@/components/lm/primitives";
import { ZakatDrawer, CheckoutModal, SponsorModal, type PayDetails } from "@/components/lm/dialogs";
import { Skeleton } from "@/components/ui/skeleton";
import { usd, pct, invalidateAll, errMsg, useDocumentMeta } from "@/lib/lm";
import { formatDistanceToNow } from "date-fns";

const MAX = 5;

export default function RescuePage() {
  const { id = "" } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { data, isLoading, isError, refetch } = useGetCampaignDetail(id, {
    query: { enabled: !!id, queryKey: getGetCampaignDetailQueryKey(id), refetchInterval: 10000 },
  });
  const claim = useClaimSquadSeats();
  const solo = useSoloFinishCampaign();
  const demo = useRunJudgeDemoAction();

  const [selected, setSelected] = useState<number[]>([]);
  const [shake, setShake] = useState(0);
  const [donorName, setDonorName] = useState("");
  const [anon, setAnon] = useState(false);
  const [dua, setDua] = useState("");
  const [checkout, setCheckout] = useState<null | "seats" | "solo">(null);
  const [error, setError] = useState<string | null>(null);
  const [zakatOpen, setZakatOpen] = useState(false);
  const [sponsorOpen, setSponsorOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(true);
  const [demoError, setDemoError] = useState(false);

  const c = data?.campaign;
  useDocumentMeta(
    c
      ? c.status === "rescued"
        ? `Last Mile — Rescued! ${usd(c.goalAmount)} unlocked for ${c.title}`
        : `Last Mile — Close the final ${usd(c.remainingAmount)} for ${c.title}`
      : "Last Mile — Squad Close Rescue Room",
    c
      ? `${c.openSeatsCount} seats × ${usd(c.seatPrice)} closes this All-or-Nothing Ramadan campaign (${pct(c.percentFunded)} funded). Join the squad or finish it solo.`
      : "Turn a near-goal All-or-Nothing Ramadan campaign's final gap into a winnable collective squad sprint.",
  );
  const openSeats = useMemo(() => new Set((data?.seats ?? []).filter((s) => s.status === "open").map((s) => s.seatNumber)), [data?.seats]);
  const validSelected = selected.filter((n) => openSeats.has(n));
  const seatTotal = c ? validSelected.length * c.seatPrice : 0;

  const toggleSeat = (n: number) => {
    setSelected((prev) => {
      if (prev.includes(n)) return prev.filter((x) => x !== n);
      if (prev.filter((x) => openSeats.has(x)).length >= MAX) { setShake((s) => s + 1); return prev; }
      return [...prev, n];
    });
  };

  const onResult = (r: ClaimResult) => {
    invalidateAll(qc, id);
    qc.setQueryData(getGetCampaignDetailQueryKey(id), r.campaignDetail);
    setCheckout(null);
    setSelected([]);
    if (r.rescued || r.campaignDetail.campaign.percentFunded >= 100) navigate(`/rescue/${id}/rescued`);
  };

  const confirm = (d: PayDetails) => {
    if (!data) return;
    setError(null);
    const live = data.mode === "live";
    const base = {
      donorName: d.isAnonymous ? undefined : d.donorName || undefined,
      isAnonymous: d.isAnonymous,
      duaMessage: d.duaMessage.trim() || null,
      paymentMethod: live ? ("self_reported_launchgood" as const) : ("paygood_sandbox" as const),
      cardLast4: live ? null : "4242",
    };
    if (checkout === "seats") {
      claim.mutate({ id, data: { ...base, seatNumbers: validSelected } }, { onSuccess: onResult, onError: (e) => setError(errMsg(e)) });
    } else {
      solo.mutate({ id, data: base }, { onSuccess: onResult, onError: (e) => setError(errMsg(e)) });
    }
  };

  const runDemo = (action: JudgeDemoActionInputAction) => {
    setDemoError(false);
    demo.mutate({ id, data: { action } }, {
      onSuccess: (d) => {
        qc.setQueryData(getGetCampaignDetailQueryKey(id), d);
        invalidateAll(qc, id);
        if (action === "reset_campaign") setSelected([]);
      },
      onError: () => setDemoError(true),
    });
  };

  const openCheckout = (kind: "seats" | "solo") => {
    if (!data) return;
    setError(null);
    setCheckout(kind);
  };

  if (isLoading) {
    return (
      <div className="min-h-[100dvh]"><Masthead />
        <div className="mx-auto max-w-7xl px-5 md:px-8 py-12 space-y-6"><Skeleton className="h-4 w-40" /><Skeleton className="h-14 w-3/4" /><Skeleton className="h-4 w-full" />
          <div className="grid md:grid-cols-[1fr_380px] gap-8"><Skeleton className="h-80" /><Skeleton className="h-80" /></div></div>
      </div>
    );
  }
  if (isError || !data || !c) {
    return (
      <div className="min-h-[100dvh]"><Masthead />
        <div className="mx-auto max-w-xl px-5 py-24 text-center">
          <p className="display text-3xl">This rescue room could not be opened.</p>
          <div className="mt-6 flex justify-center gap-3">
            <button data-testid="button-retry-detail" onClick={() => refetch()} className="rounded-md bg-primary px-5 py-2.5 font-semibold text-primary-foreground">Retry</button>
            <Link href="/" className="rounded-md border border-border px-5 py-2.5 font-semibold">Back to radar</Link>
          </div>
        </div>
      </div>
    );
  }

  const rescued = c.status === "rescued" || c.percentFunded >= 100;
  const live = data.mode === "live";
  const checkoutAmount = checkout === "solo" ? c.remainingAmount : seatTotal;
  const afterPct = c.goalAmount ? Math.min(100, ((c.raisedAmount + seatTotal) / c.goalAmount) * 100) : 0;

  return (
    <div className="min-h-[100dvh] pb-32">
      <Masthead
        right={
          <SponsorStatusStrip
            mode={data.mode}
            launchgoodConfigured={data.launchgoodConfigured}
            paygoodConfigured={data.paygoodConfigured}
            qafConfigured={data.qafConfigured}
          />
        }
      />
      <main className="mx-auto max-w-7xl px-5 md:px-8">
        <Link href="/" className="mt-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground" data-testid="link-back-radar"><ArrowLeft className="h-4 w-4" /> Rescue Radar</Link>

        <section className="mt-6 grid md:grid-cols-12 gap-8 items-end">
          <div className="md:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              {c.isAllOrNothing && <span className="rounded-full bg-accent px-2.5 py-1 text-[0.7rem] font-semibold text-accent-foreground">All-or-Nothing</span>}
              {c.isZakatVerified && <ZakatBadge category={c.zakatCategory} onClick={() => setZakatOpen(true)} />}
              <span className="eyebrow text-muted-foreground">{c.location}</span>
            </div>
            <h1 className="display mt-4 text-4xl md:text-6xl leading-[1.03]" data-testid="text-campaign-title">{c.title}</h1>
            <p className="mt-3 text-foreground/75 max-w-2xl">{c.summary}</p>
          </div>
          <div className="md:col-span-4 md:text-right">
            <div className="eyebrow text-muted-foreground mb-2">Pledges return to donors in</div>
            <div className="md:flex md:justify-end"><Countdown deadlineIso={c.deadlineIso} size="lg" /></div>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border hairline paper p-6 md:p-8">
          <ProgressRail percent={afterPct > c.percentFunded ? afterPct : c.percentFunded} tall />
          <div className="mt-4 grid grid-cols-3 gap-4">
            <div><div className="eyebrow text-muted-foreground">Raised</div><div className="num text-xl md:text-2xl" data-testid="text-raised">{usd(c.raisedAmount)}</div></div>
            <div className="text-center"><div className="eyebrow text-muted-foreground">Funded</div><div className="num text-xl md:text-2xl text-primary" data-testid="text-percent">{pct(c.percentFunded)}</div></div>
            <div className="text-right"><div className="eyebrow text-muted-foreground">Final gap</div><div className="num text-xl md:text-2xl text-gold-deep" data-testid="text-gap">{usd(c.remainingAmount)}</div></div>
          </div>
          {seatTotal > 0 && <p className="mt-3 text-sm text-primary">Your selection moves this campaign to <span className="num font-semibold">{pct(afterPct)}</span>.</p>}
        </section>

        {rescued && (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl lacquer brass-edge p-6">
            <div className="display text-2xl">This campaign has been rescued.</div>
            <Link href={`/rescue/${id}/rescued`} className="btn-gold inline-flex min-h-11 items-center rounded-xl px-5 py-2.5 font-semibold" data-testid="link-view-receipt">View Rescue Receipt</Link>
          </div>
        )}

        <section className="mt-10 grid lg:grid-cols-[1fr_400px] gap-10">
          <div>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-sm font-medium text-gold-deep">Squad Close</div>
                <h2 className="display text-3xl mt-1"><span className="num">{c.totalSeats}</span> seats × <span className="num">{usd(c.seatPrice)}</span></h2>
              </div>
              <div className="text-right text-sm text-muted-foreground"><span className="num text-foreground">{c.openSeatsCount}</span> open · pick up to {MAX}</div>
            </div>
            <motion.div key={shake} animate={shake ? { x: [0, -6, 6, -4, 4, 0] } : {}} transition={{ duration: 0.35 }}
              className="mt-5 grid grid-cols-4 sm:grid-cols-5 gap-2.5" data-testid="grid-seats">
              {data.seats.map((s, i) => {
                const isSel = validSelected.includes(s.seatNumber);
                const claimed = s.status === "claimed";
                const label = claimed
                  ? `Seat ${s.seatNumber}, claimed by ${s.isAnonymous ? "Anonymous" : s.donorName ?? "Anonymous"}`
                  : `Seat ${s.seatNumber}, ${isSel ? "selected" : "open"}, ${usd(s.amount)}`;
                return (
                  <motion.button
                    key={s.seatNumber}
                    data-testid={`seat-${s.seatNumber}`}
                    disabled={claimed || rescued}
                    aria-label={label}
                    aria-pressed={isSel}
                    onClick={() => toggleSeat(s.seatNumber)}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: isSel ? 1.05 : 1 }}
                    whileTap={!claimed ? { scale: 0.92 } : undefined}
                    whileHover={!claimed && !rescued ? { y: -2 } : undefined}
                    transition={{ delay: i * 0.015, type: "spring", stiffness: 400, damping: 22 }}
                    title={label}
                    className={`relative aspect-[4/5] min-h-16 touch-manipulation rounded-xl border text-left p-2.5 flex flex-col justify-between transition-colors focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                      claimed ? "seat-claimed border-transparent cursor-not-allowed"
                        : isSel ? "seat-sel border-[hsl(34_70%_38%)]"
                        : "seat-open border-[hsl(36_20%_78%)] hover:-translate-y-0.5"
                    }`}
                  >
                    <span className="num text-[0.65rem] opacity-70">#{String(s.seatNumber).padStart(2, "0")}</span>
                    {claimed ? (
                      <span className="display text-xl md:text-2xl font-semibold">{s.isAnonymous ? "—" : s.donorInitials ?? "—"}</span>
                    ) : (
                      <span className="num text-sm">{isSel ? "Yours" : usd(s.amount)}</span>
                    )}
                    {claimed && <span className="text-[0.6rem] truncate opacity-75">{s.isAnonymous ? "Anonymous" : s.claimType === "solo_finisher" ? "Finisher" : "Claimed"}</span>}
                    <AnimatePresence>{isSel && <motion.span aria-hidden="true" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-primary border-2 border-card shadow" />}</AnimatePresence>
                  </motion.button>
                );
              })}
            </motion.div>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground" aria-label="Seat status key">
              <span className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded seat-claimed" /> Claimed</span>
              <span className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded seat-sel" /> Your selection</span>
              <span className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded seat-open border border-[hsl(36_20%_78%)]" /> Open</span>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 self-start rounded-2xl border hairline paper elev-2 p-6">
            <div className="flex items-center justify-between"><span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Your rescue</span><span className="inline-flex items-center gap-1 text-[0.68rem] text-primary"><svg aria-hidden="true" viewBox="0 0 10 12" className="h-3 w-2.5"><path d="M2 5V3.5a3 3 0 0 1 6 0V5M1.5 5h7v6h-7z" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>Secured checkout</span></div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-sm"><span className="num">{validSelected.length}</span> / {MAX} seats</span>
              <span className="num text-3xl" data-testid="text-selection-total">{usd(seatTotal)}</span>
            </div>
            <label className="block mt-5 text-xs font-semibold">Donor name (optional)</label>
            <input data-testid="input-donor-name" value={donorName} disabled={anon} maxLength={40} onChange={(e) => setDonorName(e.target.value.slice(0, 40))} placeholder="Shown on the seat"
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-ring" />
            <label className="mt-3 flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" data-testid="checkbox-anonymous" checked={anon} onChange={(e) => setAnon(e.target.checked)} className="accent-[hsl(153_69%_19%)]" /> Give anonymously
            </label>
            <label className="block mt-4 text-xs font-semibold">Du'a message (optional · {dua.length}/140)</label>
            <textarea data-testid="input-dua" value={dua} maxLength={140} onChange={(e) => setDua(e.target.value.slice(0, 140))} rows={2} placeholder="May this reach them before Eid."
              className="mt-1 w-full resize-none rounded-md border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            <button data-testid="button-claim-seats" disabled={validSelected.length === 0 || rescued} onClick={() => openCheckout("seats")}
              className="btn-primary mt-5 min-h-12 w-full rounded-xl py-3.5 font-semibold disabled:opacity-40 flex items-center justify-center gap-2">
              <Users className="h-4 w-4" /> Claim Selected Seats {validSelected.length > 0 && <span className="num">· {usd(seatTotal)}</span>}
            </button>
            <div className="my-4 flex items-center gap-3 eyebrow text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
            <button data-testid="button-solo-finish" disabled={rescued || c.remainingAmount <= 0} onClick={() => openCheckout("solo")}
              className="btn-gold min-h-12 w-full rounded-xl py-3.5 font-semibold disabled:opacity-40 flex items-center justify-center gap-2">
              <Zap className="h-4 w-4" /> Solo Finisher: close <span className="num">{usd(c.remainingAmount)}</span> Now
            </button>
            {live && <p className="mt-3 text-[0.72rem] text-muted-foreground">Live mode opens LaunchGood in a new tab. Pledges are recorded as Self-Reported Squad Progress.</p>}
            <div className="mt-5 border-t border-border pt-4">
              <button
                type="button"
                data-testid="button-rescue-pool-tip"
                onClick={() => setSponsorOpen(true)}
                className="w-full flex items-center justify-center gap-2 rounded-md border border-border bg-background py-2.5 text-xs font-semibold text-foreground/80 transition hover:border-primary hover:text-primary"
              >
                <HandCoins className="h-3.5 w-3.5 text-accent" /> Sponsor the Last Mile Rescue Pool / Platform Tip
              </button>
            </div>
          </aside>
        </section>

        <section className="mt-16">
          <h2 className="display text-3xl">Live activity</h2>
          <ul className="mt-4 overflow-hidden rounded-2xl border hairline paper divide-y divide-[hsl(160_30%_8%/0.08)] px-5" data-testid="list-activity">
            {data.activities.length === 0 && <li className="py-10 text-center text-muted-foreground">No one has stepped in yet. The first seat sets the pace.</li>}
            <AnimatePresence initial={false}>
              {data.activities.map((a) => {
                const name = a.isAnonymous ? "Anonymous" : a.donorDisplayName;
                return (
                  <motion.li key={a.id} layout initial={{ opacity: 0, y: -8, backgroundColor: "hsl(32 95% 44% / 0.12)" }} animate={{ opacity: 1, y: 0, backgroundColor: "hsl(32 95% 44% / 0)" }} transition={{ duration: 1.2 }}
                    className="grid grid-cols-[40px_1fr_auto] gap-4 py-4 items-start" data-testid={`activity-${a.id}`}>
                    <div className="h-10 w-10 rounded-full seat-claimed flex items-center justify-center display text-sm font-semibold">{a.isAnonymous ? "A" : a.donorInitials || initialsOf(name)}</div>
                    <div>
                      <div className="text-sm"><span className="font-semibold">{name}</span>{" "}
                        <span className="text-muted-foreground">{a.claimType === "solo_finisher" ? "closed the gap as Solo Finisher" : a.claimType === "launchgood_donor" ? "gave on LaunchGood" : a.seatsCount > 0 ? `claimed ${a.seatsCount} seat${a.seatsCount > 1 ? "s" : ""}` : "joined the rescue"}</span>
                      </div>
                      {a.duaMessage && <p className="display italic mt-1 text-foreground/80 flex gap-1.5"><MessageSquareQuote className="h-4 w-4 mt-1 shrink-0 text-gold-deep" />{a.duaMessage}</p>}
                      <div className="eyebrow text-[0.58rem] text-muted-foreground mt-1">{a.sourceLabel} · {formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}</div>
                    </div>
                    {typeof a.amount === "number" && <div className="num text-sm font-semibold text-primary">{usd(a.amount)}</div>}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </section>
      </main>

      <div className="fixed bottom-4 right-4 z-40" data-testid="panel-judge-demo">
        <div className="lacquer brass-edge rounded-2xl text-[hsl(36_33%_95%)] elev-3">
          <button type="button" onClick={() => setDemoOpen((o) => !o)} aria-expanded={demoOpen} className="flex min-h-11 w-full items-center justify-between gap-6 px-4 py-2.5 text-left text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset" data-testid="button-toggle-demo">
            <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[hsl(40_72%_68%)] pulse-dot" />Judge Demo Controls</span> <ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 transition ${demoOpen ? "" : "rotate-180"}`} />
          </button>
          <AnimatePresence>
            {demoOpen && (
              <motion.div id="judge-demo-actions" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="flex flex-wrap gap-2 px-3 pb-3">
                  {([["add_friend_claim", "+1 Friend Claim", UserPlus], ["fill_to_95", "Fill to 95%", Gauge], ["reset_campaign", "Reset Campaign", RotateCcw]] as const).map(([a, l, Icon]) => (
                    <button key={a} data-testid={`button-demo-${a}`} disabled={demo.isPending} onClick={() => runDemo(a)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[hsl(40_60%_70%/0.2)] bg-[hsl(40_40%_96%/0.06)] px-3 py-2 text-xs font-medium transition hover:border-[hsl(40_72%_68%)] hover:bg-[hsl(40_72%_68%/0.14)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-wait disabled:opacity-50">
                      <Icon className="h-3.5 w-3.5" /> {l}
                    </button>
                  ))}
                </div>
                {demo.isPending && <p role="status" className="px-3 pb-3 text-xs text-white/80">Updating campaign…</p>}
                {demoError && <p role="alert" className="px-3 pb-3 text-xs text-red-200">The demo action failed. Try again.</p>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {checkout && (
        <CheckoutModal
          open={!!checkout}
          onClose={() => setCheckout(null)}
          mode={data.mode}
          amount={checkoutAmount}
          title={checkout === "solo" ? `Solo Finisher · ${c.title}` : `${validSelected.length} squad seat${validSelected.length > 1 ? "s" : ""} · ${c.title}`}
          externalUrl={c.externalUrl}
          initial={{ donorName, isAnonymous: anon, duaMessage: dua }}
          pending={claim.isPending || solo.isPending}
          error={error}
          onConfirm={confirm}
        />
      )}
      <ZakatDrawer campaignId={zakatOpen ? id : null} onClose={() => setZakatOpen(false)} />
      <SponsorModal open={sponsorOpen} onClose={() => setSponsorOpen(false)} />
    </div>
  );
}
