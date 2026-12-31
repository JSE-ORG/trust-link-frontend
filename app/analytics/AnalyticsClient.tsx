"use client";

import {
  ArrowLeft,
  BarChart3,
  CircleCheck,
  Clock,
  DollarSign,
  Package,
  ShieldAlert,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, Suspense, useEffect, useMemo, useState } from "react";

import { useSubscription } from "@/components/providers/SubscriptionProvider";
import ProGate from "@/components/subscription/ProGate";
import FetchErrorState, {
  getFetchErrorMessage,
} from "@/components/ui/FetchErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { getVendorEscrows } from "@/lib/api";
import { SESSION_KEY } from "@/lib/session";
import type { Escrow, EscrowStatus } from "@/types";
import { EscrowStatusConst } from "@/types";

type AnalyticsTimeframe = "7d" | "30d" | "90d";

const TIMEFRAME_OPTIONS: {
  value: AnalyticsTimeframe;
  label: string;
  days: number;
}[] = [
  { value: "7d", label: "7d", days: 7 },
  { value: "30d", label: "30d", days: 30 },
  { value: "90d", label: "90d", days: 90 },
];

interface StatCard {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  color: string;
}

function buildChartBuckets(escrows: Escrow[], timeframe: AnalyticsTimeframe) {
  const now = new Date();
  if (timeframe === "7d") {
    const buckets: { label: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const label = d.toLocaleString("default", { weekday: "short" });
      const count = escrows.filter((e) => {
        const c = new Date(e.createdAt);
        return (
          c.getFullYear() === d.getFullYear() &&
          c.getMonth() === d.getMonth() &&
          c.getDate() === d.getDate()
        );
      }).length;
      buckets.push({ label, count });
    }
    return buckets;
  }

  if (timeframe === "30d") {
    const buckets: { label: string; count: number }[] = [];
    const msPerDay = 24 * 60 * 60 * 1000;
    const endMs = now.getTime();
    for (let w = 4; w >= 0; w--) {
      const bucketEnd = endMs - w * 6 * msPerDay;
      const bucketStart = bucketEnd - 6 * msPerDay;
      const d = new Date(bucketEnd);
      const label = d.toLocaleString("default", {
        month: "short",
        day: "numeric",
      });
      const count = escrows.filter((e) => {
        const t = new Date(e.createdAt).getTime();
        return t > bucketStart && t <= bucketEnd;
      }).length;
      buckets.push({ label, count });
    }
    return buckets;
  }

  const buckets: { label: string; count: number }[] = [];
  for (let i = 2; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleString("default", { month: "short" });
    const count = escrows.filter((e) => {
      const c = new Date(e.createdAt);
      return (
        c.getFullYear() === d.getFullYear() && c.getMonth() === d.getMonth()
      );
    }).length;
    buckets.push({ label, count });
  }
  return buckets;
}

function computeStats(escrows: Escrow[], timeframe: AnalyticsTimeframe) {
  const total = escrows.length;
  const byStatus = escrows.reduce<Record<string, number>>((acc, e) => {
    acc[e.status] = (acc[e.status] ?? 0) + 1;
    return acc;
  }, {});

  const totalValue = escrows.reduce((sum, e) => sum + (e.amount ?? 0), 0);
  const completed = byStatus[EscrowStatusConst.COMPLETED] ?? 0;
  const disputed = byStatus[EscrowStatusConst.DISPUTED] ?? 0;
  const successRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const disputeRate = total > 0 ? Math.round((disputed / total) * 100) : 0;

  const months = buildChartBuckets(escrows, timeframe);

  return {
    total,
    byStatus,
    totalValue,
    completed,
    disputed,
    successRate,
    disputeRate,
    months,
  };
}

const STATUS_META: Record<EscrowStatus, { label: string; color: string }> = {
  [EscrowStatusConst.PENDING]: { label: "Pending", color: "bg-zinc-400" },
  [EscrowStatusConst.FUNDED]: { label: "Funded", color: "bg-blue-500" },
  [EscrowStatusConst.SHIPPED]: { label: "Shipped", color: "bg-indigo-500" },
  [EscrowStatusConst.COMPLETED]: {
    label: "Completed",
    color: "bg-emerald-500",
  },
  [EscrowStatusConst.DISPUTED]: { label: "Disputed", color: "bg-red-500" },
  [EscrowStatusConst.RELEASED]: { label: "Released", color: "bg-green-500" },
  [EscrowStatusConst.REFUNDED]: { label: "Refunded", color: "bg-orange-400" },
  [EscrowStatusConst.EXPIRED]: { label: "Expired", color: "bg-zinc-300" },
};

function AnalyticsContent({ escrows }: { escrows: Escrow[] }) {
  const [timeframe, setTimeframe] = useState<AnalyticsTimeframe>("30d");
  const [nowMs] = useState(() => Date.now());

  const filteredEscrows = useMemo(() => {
    const days =
      TIMEFRAME_OPTIONS.find((opt) => opt.value === timeframe)?.days ?? 30;
    const cutoffMs = nowMs - days * 24 * 60 * 60 * 1000;
    return escrows.filter((e) => new Date(e.createdAt).getTime() >= cutoffMs);
  }, [escrows, timeframe, nowMs]);

  const stats = computeStats(filteredEscrows, timeframe);
  const maxMonth = Math.max(...stats.months.map((m) => m.count), 1);

  const cards: StatCard[] = [
    {
      label: "Total Escrows",
      value: stats.total,
      icon: <Package className="h-5 w-5" />,
      color: "text-blue-500 bg-blue-50 dark:bg-blue-950/40",
    },
    {
      label: "Total Value",
      value: `$${stats.totalValue.toLocaleString()} USDC`,
      icon: <DollarSign className="h-5 w-5" />,
      color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40",
    },
    {
      label: "Completed",
      value: stats.completed,
      sub: `${stats.successRate}% success rate`,
      icon: <CircleCheck className="h-5 w-5" />,
      color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40",
    },
    {
      label: "Disputed",
      value: stats.disputed,
      sub: `${stats.disputeRate}% dispute rate`,
      icon: <ShieldAlert className="h-5 w-5" />,
      color: "text-red-500 bg-red-50 dark:bg-red-950/40",
    },
    {
      label: "Active (Funded + Shipped)",
      value:
        (stats.byStatus[EscrowStatusConst.FUNDED] ?? 0) +
        (stats.byStatus[EscrowStatusConst.SHIPPED] ?? 0),
      icon: <Truck className="h-5 w-5" />,
      color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40",
    },
    {
      label: "Pending",
      value: stats.byStatus[EscrowStatusConst.PENDING] ?? 0,
      icon: <Clock className="h-5 w-5" />,
      color: "text-zinc-500 bg-zinc-100 dark:bg-zinc-800",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Timeframe selector */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
          Timeframe
        </span>
        <div
          role="group"
          aria-label="Analytics timeframe"
          className="inline-flex rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-950"
        >
          {TIMEFRAME_OPTIONS.map((opt) => {
            const active = timeframe === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => setTimeframe(opt.value)}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className={`rounded-xl p-2 ${c.color}`}>{c.icon}</span>
            </div>
            <p className="text-2xl font-bold text-zinc-950 dark:text-white">
              {c.value}
            </p>
            <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
              {c.label}
            </p>
            {c.sub && (
              <p className="mt-0.5 text-xs text-zinc-400 dark:text-zinc-500">
                {c.sub}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="mb-4 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Escrows created (last {timeframe})
        </h2>
        <div className="flex items-end gap-3">
          {stats.months.map((m) => (
            <div
              key={m.label}
              className="flex flex-1 flex-col items-center gap-1"
            >
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {m.count}
              </span>
              <div
                className="w-full rounded-t-lg bg-blue-500 transition-all"
                style={{
                  height: `${Math.max((m.count / maxMonth) * 120, m.count > 0 ? 8 : 2)}px`,
                  opacity: m.count === 0 ? 0.3 : 1,
                }}
              />
              <span className="text-xs text-zinc-400 dark:text-zinc-500">
                {m.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Status breakdown */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="mb-4 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Escrows by status
        </h2>
        <div className="space-y-3">
          {(Object.keys(STATUS_META) as EscrowStatus[])
            .filter((s) => stats.byStatus[s])
            .map((s) => {
              const count = stats.byStatus[s] ?? 0;
              const pct = stats.total > 0 ? (count / stats.total) * 100 : 0;
              return (
                <div key={s} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
                    {STATUS_META[s].label}
                  </span>
                  <div className="flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div
                      className={`h-2 rounded-full ${STATUS_META[s].color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    {count}
                  </span>
                </div>
              );
            })}
          {Object.values(stats.byStatus).every((v) => !v) && (
            <p className="text-sm text-zinc-400">No escrow data yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function AnalyticsPageContent() {
  const router = useRouter();
  const { isPro, isLoading: planLoading } = useSubscription();
  const [escrows, setEscrows] = useState<Escrow[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const jwt = window.localStorage.getItem(SESSION_KEY);
    if (!jwt) {
      router.push("/");
      return;
    }
    startTransition(() => setIsChecking(false));
  }, [router]);

  useEffect(() => {
    if (isChecking || !isPro || planLoading) return;
    const token = localStorage.getItem(SESSION_KEY) ?? undefined;
    startTransition(() => {
      setIsLoading(true);
      setError(null);
    });
    getVendorEscrows(token)
      .then(setEscrows)
      .catch((caught) => {
        setError(
          getFetchErrorMessage(caught, "Failed to load analytics data.")
        );
      })
      .finally(() => setIsLoading(false));
  }, [isChecking, isPro, planLoading]);

  if (isChecking || planLoading) {
    return <div className="min-h-screen bg-zinc-50 p-6 dark:bg-black" />;
  }

  return (
    <div className="min-h-screen bg-zinc-50 p-6 dark:bg-black">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
            aria-label="Go back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
            <h1 className="text-2xl font-semibold text-zinc-950 dark:text-white">
              Analytics
            </h1>
          </div>
        </div>

        {/* Pro gate */}
        <ProGate
          feature="Analytics Dashboard"
          description="Get deep insights into your escrow performance — completions, disputes, monthly trends, and more."
        >
          {error ? (
            <FetchErrorState
              title="We couldn't load your analytics"
              message={error}
              onRetry={() => {
                const token = localStorage.getItem(SESSION_KEY) ?? undefined;
                setError(null);
                setIsLoading(true);
                getVendorEscrows(token)
                  .then(setEscrows)
                  .catch((caught) => {
                    setError(
                      getFetchErrorMessage(
                        caught,
                        "Failed to load analytics data."
                      )
                    );
                  })
                  .finally(() => setIsLoading(false));
              }}
            />
          ) : isLoading || !escrows ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                  <Skeleton key={i} className="h-28 rounded-2xl" />
                ))}
              </div>
              <Skeleton className="h-52 rounded-2xl" />
              <Skeleton className="h-40 rounded-2xl" />
            </div>
          ) : (
            <AnalyticsContent escrows={escrows} />
          )}
        </ProGate>

        {/* Link to upgrade if not pro */}
        {!isPro && (
          <p className="mt-6 text-center text-sm text-zinc-400 dark:text-zinc-500">
            <Link
              href="/pricing"
              className="underline underline-offset-2 hover:text-zinc-600"
            >
              View all Pro features →
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

export default function AnalyticsClient() {
  return (
    <Suspense fallback={null}>
      <AnalyticsPageContent />
    </Suspense>
  );
}
