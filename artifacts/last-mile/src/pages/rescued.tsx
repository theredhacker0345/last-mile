import { useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Copy, ArrowLeft, RotateCcw, ShieldCheck } from "lucide-react";
import { useGetCampaignReceipt, getGetCampaignReceiptQueryKey, useRunJudgeDemoAction } from "@workspace/api-client-react";
import { Masthead } from "@/components/lm/primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { usd, invalidateAll, useDocumentMeta } from "@/lib/lm";

const MODE_LABEL: Record<string, string> = {
  paygood_sandbox_api: "PayGood Sandbox API",
  paygood_sandbox_modal: "PayGood Sandbox Checkout",
  self_reported_launchgood: "Self-Reported Squad Progress (LaunchGood)",
};

function Burst() {
  const pieces = Array.from({ length: 28 });
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((_, i) => {
        const angle = (i / pieces.length) * Math.PI * 2;
        const dist = 180 + (i % 5) * 60;
        return (
          <motion.span key={i} className={`absolute left-1/2 top-1/2 h-2 w-2 ${i % 3 === 0 ? "rounded-full bg-accent" : i % 3 === 1 ? "bg-primary-foreground" : "rotate-45 bg-[hsl(38_80%_70%)]"}`}
            initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
            animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, opacity: 0, scale: 1.2 }}
            transition={{ duration: 1.6 + (i % 4) * 0.2, ease: [0.16, 1, 0.3, 1], delay: 0.3 }} />
        );
      })}
    </div>
  );
}

export default function RescuedPage() {
  const { id = "" } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [resetError, setResetError] = useState(false);
  const { data, isLoading, isError, refetch } = useGetCampaignReceipt(id, { query: { enabled: !!id, queryKey: getGetCampaignReceiptQueryKey(id) } });
  useDocumentMeta(
    data
      ? `Last Mile — Rescued! ${usd(data.campaign.goalAmount)} Unlocked for ${data.campaign.title}`
      : "Last Mile — Campaign Rescue Receipt",
    data
      ? data.squadFinisherSummary.shareText
      : "Verifiable PayGood rescue receipt and Squad Finisher summary.",
  );
  const reset = useRunJudgeDemoAction();

  const copy = async () => {
    if (!data) return;
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(data.squadFinisherSummary.shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
    }
  };
  const doReset = () => {
    setResetError(false);
    reset.mutate({ id, data: { action: "reset_campaign" } }, {
      onSuccess: () => { invalidateAll(qc, id); navigate(`/rescue/${id}`); },
      onError: () => setResetError(true),
    });
  };

  if (isLoading) return <div className="min-h-[100dvh]"><Masthead /><div className="mx-auto max-w-5xl p-8 space-y-6"><Skeleton className="h-64 w-full" /><Skeleton className="h-80 w-full" /></div></div>;
  if (isError || !data) {
    return (
      <div className="min-h-[100dvh]"><Masthead />
        <div className="mx-auto max-w-xl px-5 py-24 text-center" role="alert">
          <p className="display text-3xl">No rescue receipt yet.</p>
          <p className="mt-2 text-foreground/75">The receipt could not be loaded. The campaign may not have crossed 100% yet, or the request may have failed.</p>
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={() => refetch()} className="min-h-11 rounded-md border border-border px-5 py-2.5 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" data-testid="button-retry-receipt">Retry</button>
            <Link href={`/rescue/${id}`} className="inline-flex min-h-11 items-center rounded-md bg-primary px-5 py-2.5 font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Open rescue room</Link>
          </div>
        </div>
      </div>
    );
  }
  const { campaign: c, receipt: r, squadFinisherSummary: s } = data;
  const rows: [string, string, string][] = [
    ["Transaction ID", r.transactionId, "text-txn"],
    ["Timestamp", new Date(r.timestampIso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "medium" }), "text-timestamp"],
    ["Donor", r.donorDisplayName, "text-donor"],
    ["Seats claimed", String(r.seatsClaimed), "text-seats"],
    ["Amount", usd(r.amount, true), "text-amount"],
    ["Provider", r.paymentProvider, "text-provider"],
    ["Mode", MODE_LABEL[r.paymentMode] ?? r.paymentMode, "text-paymode"],
    ...(r.cardLast4 ? [["Card", `•••• ${r.cardLast4}`, "text-card"] as [string, string, string]] : []),
  ];

  return (
    <div className="min-h-[100dvh] pb-20">
      <Masthead />
      <section className="relative overflow-hidden lacquer">
        <Burst />
        <div className="relative mx-auto max-w-6xl px-5 md:px-8 py-16 md:py-24">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-flex items-center gap-3 text-sm font-medium text-gold"><span className="h-px w-10 bg-[hsl(40_72%_68%)]" />All-or-Nothing threshold crossed at 100%</motion.div>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="display mt-5 text-5xl md:text-[6.5rem] leading-[0.95] font-light tracking-[-0.035em]" data-testid="text-rescued-banner">
            Campaign rescued. <span className="num text-gold">{usd(c.goalAmount)}</span> unlocked
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-6 max-w-2xl text-lg text-[hsl(40_30%_88%)]">
            {c.title}, {c.location}. Every pledge now releases to the organizer instead of returning to donors.
          </motion.p>
          <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.4, duration: 1.4, ease: [0.22, 1, 0.36, 1] }} className="mt-10 h-3 origin-left rounded-full bg-gradient-to-r from-[hsl(40_78%_58%)] to-[hsl(34_80%_44%)]" />
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-5 md:px-8 mt-12 grid lg:grid-cols-[1.1fr_1fr] gap-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="cert relative rounded-2xl border border-[hsl(var(--gold)/0.5)] outline outline-1 outline-offset-[5px] outline-[hsl(var(--gold)/0.3)] elev-2" data-testid="card-receipt">
          <div className="flex items-center justify-between border-b border-dashed border-foreground/30 px-6 py-5">
            <div><div className="display text-xl italic">PayGood Receipt</div><div className="eyebrow text-muted-foreground mt-0.5">{r.campaignTitle}</div></div>
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ${r.status === "verified" ? "bg-primary text-primary-foreground" : "bg-accent/15 text-[hsl(28_85%_30%)]"}`} data-testid="status-receipt">
              {r.status === "verified" ? <><ShieldCheck className="h-3 w-3" /> Verified</> : "Self-reported"}
            </span>
          </div>
          <dl className="px-6 py-4">
            {rows.map(([k, v, t]) => (
              <div key={k} className="flex flex-col gap-1 py-2.5 border-b border-border last:border-0 text-sm sm:flex-row sm:justify-between sm:gap-6">
                <dt className="font-medium text-foreground/75">{k}</dt>
                <dd className="num text-left break-all sm:text-right" data-testid={t}>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex items-center justify-between border-t border-dashed border-foreground/30 px-6 py-4">
            <span className="eyebrow text-muted-foreground">Giving tag</span>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${r.givingTag === "Zakat-Verified" ? "bg-primary/10 text-primary" : "bg-accent/15 text-[hsl(28_85%_30%)]"}`} data-testid="text-giving-tag">{r.givingTag}</span>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="flex flex-col gap-6">
          <div className="lacquer brass-edge rounded-2xl p-7" data-testid="card-share">
            <div className="text-sm font-medium text-gold">Squad Finishers</div>
            <div className="display text-3xl mt-3 leading-tight"><span className="num">{s.totalFinishers}</span> people closed <span className="num">{s.totalSeatsClosed}</span> seats in {s.rescueDurationLabel}.</div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {s.finisherNames.map((n, i) => <span key={i} className="rounded-full border border-[hsl(40_60%_70%/0.3)] px-2.5 py-1 text-xs">{n}</span>)}
            </div>
            <p className="mt-5 rounded-xl border border-[hsl(40_60%_70%/0.2)] bg-[hsl(40_40%_96%/0.06)] p-4 text-sm leading-relaxed" data-testid="text-share">{s.shareText}</p>
            <button onClick={copy} data-testid="button-copy-share" className="mt-4 inline-flex min-h-11 items-center gap-2 btn-gold rounded-xl px-4 py-2.5 font-semibold active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(158_52%_9%)]">
              {copied ? <><Check className="h-4 w-4" /> Copied</> : <><Copy className="h-4 w-4" /> Copy share text</>}
            </button>
            <p role="status" aria-live="polite" className="mt-2 text-sm text-[hsl(40_30%_88%)]">{copyError ? "Copy failed. Select and copy the share text above." : copied ? "Share text copied to clipboard." : ""}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/" className="btn-primary inline-flex min-h-11 items-center gap-2 rounded-xl px-5 py-3 font-semibold" data-testid="link-back-radar"><ArrowLeft className="h-4 w-4" /> Back to Rescue Radar</Link>
            <button onClick={doReset} disabled={reset.isPending} data-testid="button-reset-campaign" className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-5 py-3 font-semibold hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait disabled:opacity-50">
              <RotateCcw className="h-4 w-4" /> {reset.isPending ? "Resetting campaign…" : "Reset campaign"}
            </button>
          </div>
          {resetError && <p role="alert" className="text-sm font-medium text-destructive">The campaign could not be reset. Try again.</p>}
        </motion.div>
      </main>
    </div>
  );
}
