# Playwright E2E harness (static preview)

Localhost browser verification for the `prototype/` static preview. Browser-based tools used for external research (RustScrapling/Obscura) block loopback by default, so local UI checks stay on Playwright.

## One-time setup

```bash
cd e2e
npm install
npx playwright install chromium
```

Node 20+ is required (`brew install node` on macOS). `node_modules`, reports, videos and artifacts are gitignored.

## Run

```bash
cd e2e
npm test                 # full suite, starts python3 http.server on 127.0.0.1:4173 and reuses it locally
npm run test:smoke       # only @smoke tests (fast iteration)
npm run report           # open the last HTML report
```

The tests fail on any uncaught `pageerror` or `console.error`, and the axe-core spec fails on serious/critical WCAG violations for ES, EN and PT.

Cross-engine run (optional; multi-engine is opt-in to keep local feedback fast):

```bash
cd e2e
PW_WEBKIT=1 npx playwright install webkit
PW_WEBKIT=1 npx playwright test
```

## Several worktrees / agents at once

Give each worktree a deterministic port and keep local workers low so parallel runs do not starve the host or fight over the dev server:

```bash
export WEBSERVER_PORT=$((3100 + $(pwd | cksum | cut -d' ' -f1) % 800))
export PLAYWRIGHT_WORKERS=1
npx playwright test
```

`playwright.config.ts` reuses an already-running server on that port locally and starts a fresh one in CI. To test a running preview URL instead of the local server, `BASE_URL` can be overridden via env in a custom config or by editing `baseURL`; right now the config always launches/reuses its own server.

## Generate static visual assets (offline, gifenc)

```bash
cd e2e
npm run assets:og                                      # prototype/og-card.png (1200x630, real calculated numbers)
npm run assets:styles                                  # prototype/style-linear.gif + style-shadcn.gif (wordless style picker)
node scripts/generate-demo-gif.mjs                     # docs/assets/demo-scrub.gif (README demo, real CO 1950 crowd)
```

`gifenc` and `pngjs` are dev dependencies only — the shipped prototype stays zero-dependency and makes zero third-party requests.

## AI-agent verification workflow

- Keep E2E tests for critical user journeys (~10% of total test effort); keep component/combinatorial checks in Rust/Python unit tests.
- Never wait with fixed sleeps: use web-first assertions (`await expect(locator).toBeVisible()`) or `waitForResponse()`.
- Use user-visible locators (`getByRole`, `getByLabel`) in new tests; the existing preview spec uses stable IDs from `prototype/index.html`.
- For interactive one-off checking without dumping DOM snapshots into context, run a targeted Playwright spec or a short `node --input-type=module` script with `chromium.launch()` and write artifacts to `/tmp`.
- Keep full-page/visual regression baselines component-scoped and update them in the same OS/container used by CI.
- For read-only external docs use the shared host RustScrapling daemon via `rscr` CLI (see `docs/dev/LOCAL_AGENT_WORKFLOW.md`), not Playwright.
