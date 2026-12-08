import { useEffect, useState } from "react";
import type { QueryClient } from "@tanstack/react-query";
import {
  getGetRescueRadarQueryKey,
  getGetCampaignDetailQueryKey,
  getGetCampaignReceiptQueryKey,
} from "@workspace/api-client-react";

export const usd = (n: number, cents = false) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  }).format(n);

export const pct = (n: number) => `${n.toFixed(1)}%`;

export function useNow(interval = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(t);
  }, [interval]);
  return now;
}

export function splitCountdown(deadlineIso: string, now: number) {
  const ms = Math.max(0, new Date(deadlineIso).getTime() - now);
  const s = Math.floor(ms / 1000);
  return {
    expired: ms === 0,
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
    hoursLeft: ms / 3600000,
  };
}

export const pad = (n: number) => String(n).padStart(2, "0");

export function invalidateAll(qc: QueryClient, id?: string) {
  qc.invalidateQueries({ queryKey: getGetRescueRadarQueryKey() });
  if (id) {
    qc.invalidateQueries({ queryKey: getGetCampaignDetailQueryKey(id) });
    qc.invalidateQueries({ queryKey: getGetCampaignReceiptQueryKey(id) });
  }
}

export function riskLevel(hoursLeft: number, percent: number) {
  if (hoursLeft < 12) return { label: "Critical — closes within hours", tone: "critical" as const };
  if (hoursLeft < 48 || percent < 85) return { label: "High risk of total loss", tone: "high" as const };
  return { label: "At risk", tone: "watch" as const };
}

export function errMsg(e: unknown): string {
  if (e && typeof e === "object") {
    const anyE = e as { data?: { error?: string }; message?: string };
    return anyE.data?.error ?? anyE.message ?? "Something went wrong.";
  }
  return "Something went wrong.";
}

function setMetaTag(attr: "name" | "property", key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function useDocumentMeta(title: string, description: string) {
  useEffect(() => {
    document.title = title;
    setMetaTag("name", "description", description);
    setMetaTag("property", "og:title", title);
    setMetaTag("property", "og:description", description);
    setMetaTag("name", "twitter:title", title);
    setMetaTag("name", "twitter:description", description);
    const canonicalUrl = new URL(window.location.pathname, window.location.origin).href;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
    setMetaTag("property", "og:url", canonicalUrl);
    setMetaTag("name", "twitter:url", canonicalUrl);
  }, [title, description]);
}
