import { useState } from "react";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, CreditCard, ExternalLink, Lock, ShieldCheck, Check, Loader2, AlertTriangle } from "lucide-react";
import { useGetZakatProof, getGetZakatProofQueryKey, usePaygoodCheckout } from "@workspace/api-client-react";
import { Overlay } from "./primitives";
import { usd, invalidateAll, errMsg } from "@/lib/lm";
import { Skeleton } from "@/components/ui/skeleton";

export function ZakatDrawer({ campaignId, onClose }: { campaignId: string | null; onClose: () => void }) {
  const id = campaignId ?? "";
  const { data, isLoading, isError, refetch } = useGetZakatProof(id, {
    query: { enabled: !!campaignId, queryKey: getGetZakatProofQueryKey(id) },
  });
  return (
    <Overlay open={!!campaignId} onClose={onClose} side="right" testId="drawer-zakat">
      <div role="dialog" aria-modal="true" aria-labelledby="zakat-dialog-title" tabIndex={-1} className="min-h-full p-7 pt-16 md:p-10 md:pt-16">
        <div className="eyebrow text-primary flex items-center gap-2"><ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" /> Qaf Zakat eligibility proof</div>
        <h2 id="zakat-dialog-title" className="display mt-3 text-3xl leading-tight">Eligibility and sources</h2>
        <div aria-hidden="true" className="mt-4 flex items-center gap-3 text-[hsl(var(--gold-deep))]"><span className="h-px flex-1 bg-current opacity-40" /><svg viewBox="0 0 20 20" className="h-4 w-4"><path d="M10 1l2.6 6.4L19 10l-6.4 2.6L10 19l-2.6-6.4L1 10l6.4-2.6z" fill="none" stroke="currentColor" strokeWidth="1" /></svg><span className="h-px flex-1 bg-current opacity-40" /></div>
        {isLoading && (
          <div role="status" aria-label="Loading Zakat eligibility proof" className="mt-6 space-y-3"><Skeleton className="h-8 w-3/4" /><Skeleton className="h-20 w-full" /><Skeleton className="h-32 w-full" /></div>
        )}
        {isError && (
          <div role="alert" className="mt-8 rounded-lg border border-destructive/40 bg-destructive/5 p-5 text-sm">
            <p className="font-semibold text-destructive">The eligibility proof could not be loaded.</p>
            <p className="mt-1 text-muted-foreground">Check your connection, then try again.</p>
            <button className="mt-3 min-h-11 rounded-md px-3 font-semibold text-primary underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => refetch()} data-testid="button-retry-zakat">Retry proof request</button>
          </div>
        )}
        {data && (
          <div>
            <h3 className="display mt-4 text-2xl leading-tight" data-testid="text-zakat-title">{data.campaignTitle}</h3>
            <div className="mt-5 flex gap-3 rounded-lg border border-accent/50 bg-accent/10 p-4 text-sm text-[hsl(28_80%_20%)]" data-testid="text-zakat-disclaimer">
              <AlertTriangle aria-hidden="true" className="h-4 w-4 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{data.disclaimerBanner}</p>
            </div>
            <dl className="mt-7 grid grid-cols-2 gap-px bg-border border border-border rounded-lg overflow-hidden">
              <div className="bg-card p-4"><dt className="eyebrow text-muted-foreground">Asnaf category</dt><dd className="mt-1 font-semibold text-primary" data-testid="text-asnaf">{data.asnafCategory}</dd></div>
              <div className="bg-card p-4"><dt className="eyebrow text-muted-foreground">Source</dt><dd className="mt-1 font-semibold">{data.sourceMode === "qaf_live" ? "Qaf API — live" : "Illustrative fallback"}</dd></div>
            </dl>
            <h3 className="eyebrow mt-8 text-foreground">Ruling summary</h3>
            <p className="display mt-2 text-lg leading-relaxed" data-testid="text-ruling">{data.rulingSummary}</p>
            <h3 className="eyebrow mt-8 text-foreground">Source citations ({data.citations.length})</h3>
            <ol className="mt-3 space-y-4">
              {data.citations.map((c, i) => {
                const loc = [c.volume ? `Vol. ${c.volume}` : null, c.page ? `p. ${c.page}` : null].filter(Boolean).join(", ");
                return (
                  <li key={i} className="folio-frame rounded-lg bg-[hsl(42_50%_98%)] p-5" data-testid={`citation-${i}`}>
                    <div className="flex items-start gap-2">
                      <BookOpen aria-hidden="true" className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                      <div>
                        <div className="font-semibold">{c.bookTitle}</div>
                        <div className="text-xs text-muted-foreground">{c.author} · {c.madhhab}{loc ? ` · ${loc}` : ""}</div>
                      </div>
                    </div>
                    <blockquote dir="auto" className="mt-4 border-s-2 border-[hsl(var(--gold))] bg-[hsl(40_40%_94%)] px-5 py-4 text-start text-[1.05rem] leading-[1.9] text-foreground whitespace-pre-line">
                      <span className="mb-1 block font-sans text-xs font-semibold not-italic text-muted-foreground">Source excerpt · Arabic or translated text</span>
                      <span className="display italic">{c.excerpt}</span>
                    </blockquote>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ${c.isLiveCitation ? "bg-primary text-primary-foreground" : "bg-[hsl(38_70%_88%)] text-[hsl(28_85%_22%)]"}`}>
                        {c.isLiveCitation ? "Live Shamela source" : "Illustrative fiqh principle; no page reference supplied"}
                      </span>
                      {c.passageUrl && (
                        <a href={c.passageUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                          Open source <ExternalLink aria-hidden="true" className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </Overlay>
  );
}

export function SponsorModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const qc = useQueryClient();
  const sponsor = usePaygoodCheckout();
  const [amount, setAmount] = useState("50");
  const [name, setName] = useState("");
  const [anon, setAnon] = useState(false);
  const [done, setDone] = useState<{ transactionId: string; provider: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const presets = [25, 50, 120, 360];
  const submit = () => {
    const n = Number(amount);
    if (!n || n < 1) return setError("Enter at least $1.");
    setError(null);
    sponsor.mutate(
      {
        data: {
          amount: n,
          campaignId: "rescue-pool",
          campaignTitle: "Last Mile Rescue Pool",
          donorName: name || undefined,
          isAnonymous: anon,
          seatsClaimed: 1,
          givingTag: "Rescue Pool",
          cardLast4: "4242",
        },
      },
      {
        onSuccess: (r) => { setDone({ transactionId: r.transactionId, provider: r.paymentProvider }); invalidateAll(qc); },
        onError: (e) => setError(errMsg(e)),
      },
    );
  };
  const close = () => { setDone(null); onClose(); };
  return (
    <Overlay open={open} onClose={close} testId="modal-sponsor">
      <div role="dialog" aria-modal="true" aria-labelledby="sponsor-dialog-title" tabIndex={-1} className="p-7 pt-16">
        <div className="eyebrow text-accent">PayGood Sandbox · Rescue Pool</div>
        <h2 id="sponsor-dialog-title" className="display text-2xl mt-2">Sponsor the rescue pool</h2>
        <p className="text-sm leading-relaxed text-muted-foreground mt-2">Your contribution helps cover final gaps. Pool funds are released only when a campaign reaches its full goal. This is a sandbox checkout.</p>
        {done ? (
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-6 rounded-2xl lacquer brass-edge p-5">
            <Check className="h-6 w-6" />
            <div className="display text-xl mt-2">Pool contribution recorded</div>
            <p className="mt-1 text-sm">Thank you for helping close a campaign gap.</p>
            <div className="num text-xs mt-2 opacity-90" data-testid="text-sponsor-txn">{done.transactionId}</div>
            <div className="text-[0.7rem] mt-1 opacity-75">{done.provider}</div>
          </motion.div>
        ) : (
          <>
            <div className="mt-5 grid grid-cols-4 gap-2">
              {presets.map((p) => (
                <button type="button" key={p} data-testid={`button-preset-${p}`} aria-pressed={Number(amount) === p} onClick={() => { setAmount(String(p)); setError(null); }}
                  className={`num min-h-11 rounded-md border py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${Number(amount) === p ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"}`}>${p}</button>
              ))}
            </div>
            <label htmlFor="sponsor-amount" className="block mt-4 text-sm font-semibold">Amount (USD)</label>
            <input id="sponsor-amount" data-testid="input-sponsor-amount" inputMode="decimal" value={amount} onChange={(e) => { setAmount(e.target.value.replace(/[^0-9.]/g, "")); setError(null); }}
              className="num mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5 text-lg focus:outline-none focus:ring-2 focus:ring-ring" />
            <label htmlFor="sponsor-name" className="block mt-4 text-sm font-semibold">Name on receipt</label>
            <input id="sponsor-name" data-testid="input-sponsor-name" value={name} disabled={anon} onChange={(e) => setName(e.target.value)} placeholder="Your name"
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-ring" />
            <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" data-testid="checkbox-sponsor-anon" checked={anon} onChange={(e) => setAnon(e.target.checked)} className="accent-[hsl(153_69%_19%)]" /> Give anonymously</label>
            <div className="mt-4 flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground"><CreditCard className="h-4 w-4" /> PayGood Sandbox · test card <span className="num">•••• 4242</span></div>
            {error && <p role="alert" className="mt-3 rounded-md bg-destructive/10 p-3 text-sm font-medium text-destructive" data-testid="text-sponsor-error">{error}</p>}
            <button data-testid="button-submit-sponsor" onClick={submit} disabled={sponsor.isPending} aria-busy={sponsor.isPending}
              className="btn-primary mt-5 min-h-12 w-full rounded-xl py-3 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60 flex items-center justify-center gap-2">
              {sponsor.isPending ? <><Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> Recording contribution…</> : <>Sponsor <span className="num">{usd(Number(amount) || 0)}</span></>}
            </button>
          </>
        )}
      </div>
    </Overlay>
  );
}

export type PayDetails = { donorName: string; isAnonymous: boolean; duaMessage: string };

export function CheckoutModal({
  open, onClose, mode, amount, title, externalUrl, initial, pending, error, onConfirm,
}: {
  open: boolean; onClose: () => void; mode: "demo" | "live"; amount: number; title: string;
  externalUrl: string | null; initial: PayDetails; pending: boolean; error: string | null;
  onConfirm: (d: PayDetails) => void;
}) {
  const [name, setName] = useState(initial.donorName);
  const [opened, setOpened] = useState(false);
  const live = mode === "live";
  const payload = { ...initial, donorName: name };
  return (
    <Overlay open={open} onClose={onClose} testId={live ? "modal-live-pledge" : "modal-paygood"}>
      <div role="dialog" aria-modal="true" aria-labelledby="checkout-dialog-title" tabIndex={-1}>
      {live ? (
        <div className="p-7 pt-16">
          <div className="eyebrow text-accent">Self-Reported Squad Progress</div>
          <h2 id="checkout-dialog-title" className="display text-2xl mt-2">Give on LaunchGood, then confirm here</h2>
          <p className="text-sm text-muted-foreground mt-2">Live campaigns are funded directly on LaunchGood. Last Mile never touches the money — we only track the squad.</p>
          <div className="mt-5 rounded-lg border border-border p-4">
            <div className="text-xs text-muted-foreground">{title}</div>
            <div className="num text-3xl mt-1">{usd(amount)}</div>
          </div>
          {externalUrl ? <a data-testid="link-launchgood" href={externalUrl} target="_blank" rel="noreferrer" onClick={() => setOpened(true)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border-2 border-primary py-3 font-semibold text-primary hover:bg-primary/5">
            1. Open campaign on LaunchGood <ExternalLink aria-hidden="true" className="h-4 w-4" />
          </a> : <p role="status" className="mt-4 rounded-md bg-muted p-3 text-sm text-muted-foreground">The external campaign link is not available. You can still record the pledge here.</p>}
          {error && <p role="alert" className="mt-3 rounded-md bg-destructive/10 p-3 text-sm font-medium text-destructive">{error}</p>}
          <button data-testid="button-confirm-pledge" disabled={pending || (!!externalUrl && !opened)} onClick={() => onConfirm(payload)}
            className={`mt-3 min-h-11 w-full rounded-md py-3 font-semibold transition flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${opened ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"} disabled:opacity-60`}>
            {pending && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />} {pending ? "Recording pledge…" : externalUrl && !opened ? "1. Open campaign to continue" : "2. Confirm self-reported pledge"}
          </button>
          <p className="mt-3 text-center text-[0.7rem] text-muted-foreground">Labelled "Self-Reported Squad Progress" on the receipt.</p>
        </div>
      ) : (
        <div>
          <div className="rounded-t-2xl lacquer px-7 pt-16 pb-6">
            <div className="flex items-center justify-between">
              <span className="font-semibold tracking-tight">PayGood</span>
              <span className="btn-gold rounded-full px-2.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-wider" data-testid="badge-sandbox">Sandbox</span>
            </div>
            <h2 id="checkout-dialog-title" className="mt-5 text-sm font-medium text-[hsl(40_30%_86%)]">{title}</h2>
            <div className="num mt-1 text-4xl">{usd(amount, true)}</div>
          </div>
          <div className="p-7">
            <label htmlFor="cardholder-name" className="block text-sm font-semibold">Cardholder / donor name</label>
            <input id="cardholder-name" data-testid="input-cardholder" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name on card"
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-ring" />
            <div className="block mt-4 text-sm font-semibold">Test card</div>
            <div className="mt-1 flex items-center gap-3 rounded-xl border border-input bg-gradient-to-br from-[hsl(40_40%_97%)] to-[hsl(38_30%_92%)] px-3 py-3 shadow-[inset_0_1px_0_#fffdf8]">
              <CreditCard className="h-4 w-4 text-primary" />
              <span className="num text-sm">4242 4242 4242 4242</span>
              <span className="num ml-auto text-xs text-muted-foreground">12/34 · 123</span>
            </div>
            <div className="mt-3 flex items-center gap-2 text-[0.72rem] text-muted-foreground"><Lock className="h-3 w-3" /> Test card ending 4242 · instant verification · no real charge</div>
            {error && <p role="alert" className="mt-3 rounded-md bg-destructive/10 p-3 text-sm font-medium text-destructive" data-testid="text-checkout-error">{error}</p>}
            <button data-testid="button-pay" disabled={pending} aria-busy={pending} onClick={() => onConfirm(payload)}
              className="btn-primary mt-5 min-h-12 w-full rounded-xl py-3.5 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60 flex items-center justify-center gap-2">
              {pending ? <><Loader2 className="h-4 w-4 animate-spin" /> Verifying…</> : <>Pay <span className="num">{usd(amount, true)}</span></>}
            </button>
          </div>
        </div>
      )}
      </div>
    </Overlay>
  );
}
