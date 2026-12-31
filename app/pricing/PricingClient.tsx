"use client";

import { Check, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import {
  clearSubscriptionCache,
  useSubscription,
} from "@/components/providers/SubscriptionProvider";
import { upgradeSubscription } from "@/lib/api";
import { SESSION_KEY } from "@/lib/session";

const FREE_FEATURES = [
  { label: "Up to 10 escrows per month", included: true },
  { label: "Escrow management dashboard", included: true },
  { label: "In-app & email notifications", included: true },
  { label: "Public vendor profile", included: true },
  { label: "Basic shipment tracking", included: true },
  { label: "Analytics dashboard", included: false },
  { label: "Unlimited escrows", included: false },
  { label: "Advanced reports & exports", included: false },
  { label: "Priority support", included: false },
  { label: "Early access to new features", included: false },
];

const PRO_FEATURES = [
  { label: "Everything in Free", included: true },
  { label: "Unlimited escrows", included: true },
  { label: "Analytics dashboard", included: true },
  { label: "Advanced reports & exports", included: true },
  { label: "Priority support", included: true },
  { label: "Early access to new features", included: true },
];

function FeatureRow({ label, included }: { label: string; included: boolean }) {
  return (
    <li className="flex items-center gap-3">
      {included ? (
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/40">
          <Check
            aria-hidden="true"
            className="h-3 w-3 text-emerald-600 dark:text-emerald-400"
          />
          <span className="sr-only">Included: </span>
        </span>
      ) : (
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
          <X aria-hidden="true" className="h-3 w-3 text-zinc-400" />
          <span className="sr-only">Not included: </span>
        </span>
      )}
      <span
        className={`text-sm ${
          included
            ? "text-zinc-700 dark:text-zinc-300"
            : "text-zinc-400 dark:text-zinc-600"
        }`}
      >
        {label}
      </span>
    </li>
  );
}

export default function PricingClient() {
  const router = useRouter();
  const { t } = useTranslation();
  const { isPro, isLoading, refetch } = useSubscription();
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">(
    "monthly"
  );
  const isAnnual = billingCycle === "annual";

  async function handleUpgrade() {
    const token =
      typeof window !== "undefined"
        ? (localStorage.getItem(SESSION_KEY) ?? undefined)
        : undefined;

    if (!token) {
      router.push("/");
      return;
    }

    setIsUpgrading(true);
    setError(null);

    try {
      await upgradeSubscription(token, billingCycle);
      clearSubscriptionCache();
      await refetch();
      router.push("/dashboard?upgraded=1");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Upgrade failed. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setIsUpgrading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-12 dark:bg-black">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-amber-500">
            Plans & Pricing
          </p>
          <h1 className="text-4xl font-bold text-zinc-950 dark:text-white">
            Simple, transparent pricing
          </h1>
          <p className="mt-4 text-base text-zinc-500 dark:text-zinc-400">
            Start free. Upgrade when you&apos;re ready to grow.
          </p>
        </div>

        {/* Billing cycle toggle */}
        <fieldset className="mb-10 flex justify-center">
          <legend className="sr-only">Billing cycle</legend>
          <div className="inline-flex rounded-full border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="relative">
              <input
                type="radio"
                id="billing-monthly"
                name="billing-cycle"
                value="monthly"
                checked={billingCycle === "monthly"}
                onChange={() => setBillingCycle("monthly")}
                className="peer sr-only"
              />
              <label
                htmlFor="billing-monthly"
                className="block cursor-pointer rounded-full px-5 py-2 text-sm font-medium text-zinc-500 transition peer-checked:bg-zinc-950 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-zinc-950 peer-focus-visible:ring-offset-2 dark:text-zinc-400 dark:peer-checked:bg-white dark:peer-checked:text-zinc-950"
              >
                Monthly
              </label>
            </div>
            <div className="relative">
              <input
                type="radio"
                id="billing-annual"
                name="billing-cycle"
                value="annual"
                checked={billingCycle === "annual"}
                onChange={() => setBillingCycle("annual")}
                className="peer sr-only"
              />
              <label
                htmlFor="billing-annual"
                className="flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-sm font-medium text-zinc-500 transition peer-checked:bg-zinc-950 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-zinc-950 peer-focus-visible:ring-offset-2 dark:text-zinc-400 dark:peer-checked:bg-white dark:peer-checked:text-zinc-950"
              >
                Annual
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-900/40 dark:text-amber-400">
                  Save 20%
                </span>
              </label>
            </div>
          </div>
        </fieldset>

        {/* Plan cards */}
        <div className="grid gap-6 sm:grid-cols-2">
          {/* Free */}
          <div className="flex flex-col rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <div className="mb-6">
              <p className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Free
              </p>
              <div className="mt-2 flex items-end gap-1">
                <span className="text-4xl font-bold text-zinc-950 dark:text-white">
                  $0
                </span>
                <span className="mb-1 text-sm text-zinc-400">/month</span>
              </div>
              <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                Perfect for getting started with escrow payments.
              </p>
            </div>

            <ul className="mb-8 flex flex-1 flex-col gap-3">
              {FREE_FEATURES.map((f) => (
                <FeatureRow key={f.label} {...f} />
              ))}
            </ul>

            {isPro ? (
              <div className="rounded-2xl border border-zinc-200 px-4 py-3 text-center text-sm text-zinc-400 dark:border-zinc-800">
                Your current plan
              </div>
            ) : (
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-center text-sm font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                Current plan
              </div>
            )}
          </div>

          {/* Pro */}
          <div className="relative flex flex-col rounded-3xl border-2 border-amber-400 bg-white p-8 shadow-lg dark:border-amber-500 dark:bg-zinc-950">
            {/* Popular badge */}
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
              <span className="flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-1 text-xs font-bold text-white shadow-sm">
                <Sparkles className="h-3 w-3" />
                Most Popular
              </span>
            </div>

            <div className="mb-6">
              <p className="text-sm font-semibold uppercase tracking-wider text-amber-500">
                Pro
              </p>
              <div
                className="mt-4"
                role="radiogroup"
                aria-label={t("pricing.billingCycle")}
              >
                <div className="inline-flex rounded-full bg-zinc-100 p-1 dark:bg-zinc-900">
                  {(["monthly", "annual"] as const).map((cycle) => (
                    <button
                      key={cycle}
                      type="button"
                      role="radio"
                      aria-checked={billingCycle === cycle}
                      tabIndex={billingCycle === cycle ? 0 : -1}
                      onClick={() => setBillingCycle(cycle)}
                      onKeyDown={(event) => {
                        if (
                          ["ArrowLeft", "ArrowRight", " ", "Enter"].includes(
                            event.key
                          )
                        ) {
                          event.preventDefault();
                          const nextCycle =
                            event.key === "ArrowLeft"
                              ? "monthly"
                              : event.key === "ArrowRight"
                                ? "annual"
                                : cycle;
                          setBillingCycle(nextCycle);
                          document
                            .getElementById(`billing-${nextCycle}`)
                            ?.focus();
                        }
                      }}
                      id={`billing-${cycle}`}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${billingCycle === cycle ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-white" : "text-zinc-500 dark:text-zinc-400"}`}
                    >
                      {t(`pricing.${cycle}`)}
                      {cycle === "annual" && (
                        <span className="ml-1.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
                          {t("pricing.save")}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-2 flex items-end gap-1 transition-all duration-200">
                <span className="text-4xl font-bold text-zinc-950 dark:text-white">
                  ${isAnnual ? "182.40" : "19"}
                </span>
                <span className="mb-1 text-sm text-zinc-400">
                  /{isAnnual ? "year" : "month"}
                </span>
              </div>
              {isAnnual && (
                <p className="mt-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  20% off — that&apos;s $15.20/month
                </p>
              )}
              <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                For growing vendors who need advanced tools.
              </p>
            </div>

            <ul className="mb-8 flex flex-1 flex-col gap-3">
              {PRO_FEATURES.map((f) => (
                <FeatureRow key={f.label} {...f} />
              ))}
            </ul>

            {error && (
              <div className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
                {error}
              </div>
            )}

            {isPro ? (
              <div className="rounded-2xl bg-amber-50 px-4 py-3 text-center text-sm font-semibold text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
                ✓ Active plan
              </div>
            ) : (
              <button
                type="button"
                onClick={handleUpgrade}
                disabled={isUpgrading || isLoading}
                className="flex items-center justify-center gap-2 rounded-2xl bg-amber-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isUpgrading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Upgrading…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Upgrade to Pro
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Feature comparison table */}
        <div className="mt-16">
          <h2
            id="pricing-comparison-heading"
            className="mb-6 text-center text-xl font-semibold text-zinc-900 dark:text-zinc-100"
          >
            Full feature comparison
          </h2>
          <div className="overflow-x-auto rounded-3xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <table
              className="w-full min-w-[500px] text-sm"
              aria-labelledby="pricing-comparison-heading"
            >
              <caption className="sr-only">
                Comparison of features available across Free and Pro plans
              </caption>
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800">
                  <th
                    scope="col"
                    className="px-6 py-4 text-left font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    Feature
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 text-center font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    Free
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 text-center font-semibold text-amber-500"
                  >
                    Pro
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {[
                  ["Escrow creation", true, true],
                  ["Escrow management", true, true],
                  ["Monthly escrow limit", "10/mo", "Unlimited"],
                  ["In-app notifications", true, true],
                  ["Email notifications", true, true],
                  ["Basic shipment tracking", true, true],
                  ["Public vendor profile", true, true],
                  ["Analytics dashboard", false, true],
                  ["Advanced reports", false, true],
                  ["Data export (CSV)", false, true],
                  ["Priority support", false, true],
                  ["Early access features", false, true],
                ].map(([feature, free, pro]) => (
                  <tr
                    key={String(feature)}
                    className="transition hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
                  >
                    <th
                      scope="row"
                      className="px-6 py-4 text-left font-normal text-zinc-700 dark:text-zinc-300"
                    >
                      {feature}
                    </th>
                    <td className="px-6 py-4 text-center">
                      {typeof free === "boolean" ? (
                        <>
                          <span className="sr-only">
                            {free ? `Included in Free` : `Not included in Free`}
                          </span>
                          {free ? (
                            <Check
                              aria-hidden="true"
                              className="mx-auto h-4 w-4 text-emerald-500"
                            />
                          ) : (
                            <X
                              aria-hidden="true"
                              className="mx-auto h-4 w-4 text-zinc-300 dark:text-zinc-600"
                            />
                          )}
                        </>
                      ) : (
                        <span className="text-zinc-500">{free}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {typeof pro === "boolean" ? (
                        <>
                          <span className="sr-only">
                            {pro ? `Included in Pro` : `Not included in Pro`}
                          </span>
                          {pro ? (
                            <Check
                              aria-hidden="true"
                              className="mx-auto h-4 w-4 text-amber-500"
                            />
                          ) : (
                            <X
                              aria-hidden="true"
                              className="mx-auto h-4 w-4 text-zinc-300 dark:text-zinc-600"
                            />
                          )}
                        </>
                      ) : (
                        <span className="font-medium text-amber-500">
                          {pro}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="mt-12 text-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Questions?{" "}
            <Link
              href="/dashboard"
              className="font-medium text-zinc-700 underline underline-offset-2 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
            >
              Back to dashboard
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
