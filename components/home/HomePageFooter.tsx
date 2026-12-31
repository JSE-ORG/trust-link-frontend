"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";

const LANGUAGE_OPTIONS = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "pcm", label: "Nigerian Pidgin" },
] as const;

const PRODUCT_LINKS = [
  { href: "/create", label: "Create escrow" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/tracking", label: "Track shipment" },
  { href: "/pricing", label: "Pricing" },
];

const RESOURCE_LINKS = [
  { href: "/docs", label: "Documentation" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const SOCIAL_LINKS = [
  { href: "https://x.com/trustlink", label: "X (Twitter)", Icon: XIcon },
  { href: "https://github.com/JSE-ORG", label: "GitHub", Icon: GithubIcon },
  { href: "https://stellar.org", label: "Stellar", Icon: StellarIcon },
];

function XIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function StellarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M12 2l2.939 6.357 6.961.613-5.256 4.657 1.544 6.831L12 16.821l-6.188 3.637 1.544-6.831L2.1 8.97l6.961-.613L12 2z" />
    </svg>
  );
}

export default function HomePageFooter() {
  const { i18n } = useTranslation();
  const currentLang = LANGUAGE_OPTIONS.some((opt) => opt.code === i18n.language)
    ? i18n.language
    : "en";

  return (
    <footer className="bg-[var(--foreground)] text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <h3 className="text-xl font-bold mb-4">TrustLink</h3>
            <p className="text-white/70 max-w-md">
              Secure escrow payments powered by the Stellar network. Protecting
              buyers and vendors worldwide.
            </p>
          </div>

          <nav aria-label="Product">
            <h4 className="font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-white/70">
              {PRODUCT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Resources">
            <h4 className="font-semibold mb-4">Resources</h4>
            <ul className="space-y-2 text-white/70">
              {RESOURCE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Community">
            <h4 className="font-semibold mb-4">Community</h4>
            <ul className="flex items-center gap-4 text-white/70">
              {SOCIAL_LINKS.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="inline-flex rounded-full p-2 transition hover:bg-white/10 hover:text-white"
                  >
                    <Icon />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div>
          <h4 className="font-semibold mb-4">Product</h4>
          <ul className="space-y-2 text-white/70">
            <li>
              <Link
                href="/vendor/signup"
                className="hover:text-white transition-colors"
              >
                For Vendors
              </Link>
            </li>
            <li>
              <a href="/verify" className="hover:text-white transition-colors">
                Verify Link
              </a>
            </li>
            <li>
              <a href="/pricing" className="hover:text-white transition-colors">
                Pricing
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-4">Company</h4>
          <ul className="space-y-2 text-white/70">
            <li>
              <a href="/about" className="hover:text-white transition-colors">
                About
              </a>
            </li>
            <li>
              <a href="/docs" className="hover:text-white transition-colors">
                Documentation
              </a>
            </li>
            <li>
              <a href="/contact" className="hover:text-white transition-colors">
                Contact
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 mt-12 pt-8 flex flex-col items-center justify-between gap-4 sm:flex-row text-white/50 text-sm">
        <span>© 2025 TrustLink. Built on Stellar.</span>
        <div className="flex items-center gap-2">
          <label
            htmlFor="footer-language-select"
            className="text-xs text-white/70"
          >
            Language
          </label>
          <select
            id="footer-language-select"
            aria-label="Select language"
            value={currentLang}
            onChange={(e) => {
              void i18n.changeLanguage(e.target.value);
            }}
            className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-xs text-white outline-none focus:border-white/50"
          >
            {LANGUAGE_OPTIONS.map((lang) => (
              <option
                key={lang.code}
                value={lang.code}
                className="bg-zinc-900 text-white"
              >
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </footer>
  );
}
