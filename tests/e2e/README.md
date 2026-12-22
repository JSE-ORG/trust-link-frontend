# Playwright E2E Testing Guide

This directory contains end-to-end (E2E) integration tests powered by [Playwright](https://playwright.dev/), configured in [`playwright.config.ts`](../../playwright.config.ts).

## Running E2E Tests

Playwright runs against a production Next.js server (`npm run start`) on `http://127.0.0.1:3000`. Build the application first before running E2E suites:

```bash
# Build the app (required before first run or after code changes)
npm run build

# Run all E2E tests headlessly
npm run test:e2e

# Open Playwright UI mode for interactive debugging
npm run test:e2e:ui

# Run a single test file
npx playwright test tests/e2e/dispute-flow.spec.ts

# Run tests matching a title
npx playwright test -g "dispute"
```

## Authentication & Mock Helpers

E2E tests run without a live Freighter browser extension or backend server by using helpers under [`tests/e2e/helpers/`](./helpers/):

- **`tests/e2e/helpers/auth.ts`**:
  - `authenticatePage(page, token?)`: Injects a SEP-10 JWT into `localStorage` under `wallet.jwt` via `page.addInitScript`.
  - `restoreWalletSession(page, publicKey?)`: Seeds `wallet.publicKey` in `localStorage`. Pair this with `mockFreighter(page)` so `WalletProvider` sees Freighter as installed and connected and restores the session cleanly.
- **`tests/e2e/helpers/mock-freighter.ts`**: Simulates the Freighter wallet extension API (`window.freighterApi`).
- **`tests/e2e/helpers/mock-api.ts`**: Intercepts backend HTTP requests and returns deterministic fixtures.

Example usage in a spec:

```ts
import { test } from "@playwright/test";
import { authenticatePage, restoreWalletSession } from "./helpers/auth";

test("loads authenticated vendor flow", async ({ page }) => {
  await authenticatePage(page);
  await restoreWalletSession(page);
  await page.goto("/dashboard");
});
```

## Debugging Failures & Traces

`playwright.config.ts` is configured with `trace: "retain-on-failure"` and `screenshot: "only-on-failure"`.

When a test fails locally or in CI:

1. Locate the trace archive under `test-results/<test-name>/trace.zip`.
2. Open it in the Playwright Trace Viewer:

```bash
npx playwright show-trace test-results/<test-name>/trace.zip
```

3. For interactive step-by-step execution, use UI mode (`npm run test:e2e:ui`) or headed mode (`npx playwright test --headed --debug`).
