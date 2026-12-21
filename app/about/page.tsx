import Link from "next/link";

export const metadata = {
  title: "About | TrustLink",
  description: "Learn about TrustLink — secure escrow payments on the Stellar network.",
};

const ESCROW_STATES = [
  { state: "CREATED", description: "The vendor generates a payment link or QR code. No funds move yet." },
  { state: "FUNDED", description: "The buyer deposits funds into the Soroban smart contract, where they are locked." },
  { state: "SHIPPED", description: "The vendor fulfills the order and attaches carrier tracking details." },
  { state: "RELEASED", description: "The buyer confirms delivery and the contract pays the vendor out." },
  { state: "DISPUTED", description: "Either party raises a claim and an arbiter reviews the evidence." },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-zinc-50 p-6 dark:bg-black">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
          &larr; Back to Home
        </Link>
        <h1 className="mt-6 text-3xl font-semibold text-zinc-950 dark:text-white">About TrustLink</h1>
        <p className="mt-4 text-zinc-600 dark:text-zinc-400 leading-relaxed">
          TrustLink is a decentralized escrow platform built on the Stellar network. 
          We enable secure, trustless transactions between buyers and vendors using 
          Soroban smart contracts.
        </p>
        <p className="mt-4 text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Our mission is to make peer-to-peer commerce safe and accessible for everyone, 
          everywhere — combining the familiar web experience with the guarantees of blockchain technology.
        </p>

        <section aria-labelledby="mission-heading" className="mt-10 border-t border-zinc-200 pt-8 dark:border-zinc-800">
          <h2 id="mission-heading" className="text-xl font-semibold text-zinc-950 dark:text-white">
            Mission
          </h2>
          <p className="mt-3 text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Social commerce still runs on trust between strangers: buyers fear paying
            upfront, and vendors fear shipping without guaranteed payment. TrustLink
            replaces that guesswork with programmable escrow so either side can transact
            with anyone, anywhere, without a custodian sitting between them.
          </p>
          <p className="mt-3 text-zinc-600 dark:text-zinc-400 leading-relaxed">
            We keep the experience familiar — links, QR codes, and tracking numbers —
            while the settlement layer runs on Stellar, so payments settle in seconds
            and cost a fraction of a cent in network fees.
          </p>
        </section>

        <section aria-labelledby="escrow-heading" className="mt-10 border-t border-zinc-200 pt-8 dark:border-zinc-800">
          <h2 id="escrow-heading" className="text-xl font-semibold text-zinc-950 dark:text-white">
            How Soroban Escrow Works
          </h2>
          <p className="mt-3 text-zinc-600 dark:text-zinc-400 leading-relaxed">
            TrustLink is non-custodial. Funds never touch a company wallet — they live
            inside a Soroban smart contract on the Stellar network and only move when
            the contract&apos;s conditions are met. Every escrow follows a fixed lifecycle:
          </p>
          <ol className="mt-4 space-y-3">
            {ESCROW_STATES.map(({ state, description }) => (
              <li key={state} className="flex gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                <span className="mt-0.5 shrink-0 rounded-lg bg-zinc-200 px-2 py-0.5 font-mono text-xs text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                  {state}
                </span>
                <span className="leading-relaxed">{description}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Fees are transparent: a 1.5% platform fee is itemized on the payment
            breakdown before you sign, and Stellar network fees are negligible
            (typically under $0.0001 per transaction).
          </p>
        </section>

        <section aria-labelledby="open-source-heading" className="mt-10 border-t border-zinc-200 pt-8 dark:border-zinc-800">
          <h2 id="open-source-heading" className="text-xl font-semibold text-zinc-950 dark:text-white">
            Open-Source Transparency
          </h2>
          <p className="mt-3 text-zinc-600 dark:text-zinc-400 leading-relaxed">
            TrustLink&apos;s frontend is open source, so anyone can inspect how orders,
            fees, and disputes are handled — no black boxes. Because settlement happens
            on-chain, every escrow transition is publicly verifiable on the Stellar
            network.
          </p>
          <a
            href="https://github.com/JSE-ORG/trust-link-frontend"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-sm font-medium text-brand-primary hover:underline dark:text-brand-primary-dark"
          >
            View the source on GitHub &rarr;
          </a>
        </section>

        <section aria-labelledby="get-started-heading" className="mt-10 border-t border-zinc-200 pt-8 dark:border-zinc-800">
          <h2 id="get-started-heading" className="text-xl font-semibold text-zinc-950 dark:text-white">
            Get Started
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/create"
              className="inline-flex items-center rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-primary-hover"
            >
              Create an Escrow Link
            </Link>
            <Link
              href="/tracking"
              className="inline-flex items-center rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 shadow-sm transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Track an Order
            </Link>
            <Link
              href="/docs"
              className="inline-flex items-center rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 shadow-sm transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Read the Docs
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
