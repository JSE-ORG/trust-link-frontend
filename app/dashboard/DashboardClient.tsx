"use client";

import { BarChart3, RefreshCw, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import CurrencyDropdown from "@/components/dashboard/CurrencyDropdown";
import DashboardSection from "@/components/dashboard/DashboardSection";
import ErrorBoundary from "@/components/layout/ErrorBoundary";
import UpgradeCTA from "@/components/subscription/UpgradeCTA";
import { Skeleton } from "@/components/ui/Skeleton";
import { SESSION_KEY } from "@/lib/session";

function UpgradeBanner({ onDismiss }: { onDismiss: () => void }) {
  const { t } = useTranslation();
  return (
    <div role="alert" className="mb-6 flex items-start justify-between gap-4 rounded-2xl bg-amber-50 px-5 py-4 dark:bg-amber-950/30">
      <div className="flex items-center gap-3"><Sparkles className="h-5 w-5 shrink-0 text-amber-500" /><div><p className="text-sm font-semibold text-amber-800 dark:text-amber-300">{t("dashboard.upgradeBannerTitle")}</p><p className="text-sm text-amber-700 dark:text-amber-400">{t("dashboard.upgradeBannerMessage")}</p></div></div>
      <button type="button" onClick={onDismiss} aria-label={t("dashboard.dismiss")} className="shrink-0 rounded-full p-1 text-amber-600"><X className="h-4 w-4" /></button>
    </div>
  );
}

const AUTO_REFRESH_INTERVAL_MS = 60_000;

export default function DashboardClient() {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isChecking, setIsChecking] = useState(true);
  const [showUpgradeBanner, setShowUpgradeBanner] = useState(false);
  const [refreshSignal, setRefreshSignal] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const didStrip = useRef(false);

  useEffect(() => {
    if (!autoRefresh) return;
    const intervalId = window.setInterval(() => {
      setRefreshSignal((prev) => prev + 1);
    }, AUTO_REFRESH_INTERVAL_MS);
    return () => window.clearInterval(intervalId);
  }, [autoRefresh]);

  useEffect(() => {
    if (!window.localStorage.getItem(SESSION_KEY)) { router.push("/?reason=session_expired"); return; }
    const frame = window.requestAnimationFrame(() => setIsChecking(false));
    return () => window.cancelAnimationFrame(frame);
  }, [router]);

  useEffect(() => {
    if (searchParams.get("upgraded") !== "1" || didStrip.current) return;
    didStrip.current = true;
    setShowUpgradeBanner(true);
    const url = new URL(window.location.href);
    url.searchParams.delete("upgraded");
    window.history.replaceState({}, "", url.toString());
  }, [searchParams]);

  if (isChecking) return <div className="min-h-screen bg-zinc-50 p-6 dark:bg-black"><div className="mx-auto max-w-4xl"><Skeleton className="mb-6 h-10 w-48" /><Skeleton className="h-64 w-full rounded-3xl" /></div></div>;

  return (
    <div className="min-h-screen bg-zinc-50 p-6 dark:bg-black"><div className="mx-auto max-w-4xl">
      {showUpgradeBanner ? <UpgradeBanner onDismiss={() => setShowUpgradeBanner(false)} /> : null}
      <UpgradeCTA />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><h1 className="text-3xl font-semibold text-zinc-950 dark:text-white">{t("dashboard.title")}</h1><Link href="/dashboard/analytics" className="hidden items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium sm:inline-flex"><BarChart3 className="h-4 w-4" />{t("dashboard.analytics")}</Link></div><div className="flex flex-wrap items-center gap-3"><button type="button" onClick={() => setRefreshSignal((prev) => prev + 1)} disabled={isRefreshing} aria-label="Refresh escrows" className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"><RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} aria-hidden="true" /><span>Refresh</span></button><button type="button" aria-pressed={autoRefresh} onClick={() => setAutoRefresh((prev) => !prev)} className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition ${autoRefresh ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900"}`}><span className={`h-2 w-2 rounded-full ${autoRefresh ? "bg-emerald-500" : "bg-zinc-400"}`} aria-hidden="true" /><span>Auto-refresh (60s)</span></button><CurrencyDropdown /></div></div>
      <ErrorBoundary><DashboardSection refreshSignal={refreshSignal} onRefreshStateChange={setIsRefreshing} /></ErrorBoundary>
    </div></div>
  );
}
