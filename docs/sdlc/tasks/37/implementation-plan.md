# Implementation plan — task 37

Task: <https://trello.com/c/97KObMSa>. Base: `5baf1c3c1d7a8cbb961456fe10d11c77df40c348` (`origin/main`). Branch: `feature/37-habit-tracker`, isolated worktree preserving the original dirty checkout.

Serve `views/habits.html` at `/habits`, with local CSS/ES modules under `/habits/assets`. Fixed eight native labeled inputs, separate morning/evening cards, local date, section and total progress. Use system fonts, mint/forest colors and amber/lavender accents; stack cards on mobile.

`public/habits-state.mjs` validates versioned browser-local state, whitelists habit IDs, derives local calendar keys and catches storage read/write errors. `public/habits.mjs` mounts against an injected document, storage accessor and optional clock for testability. It resets stale days on interaction/focus/visibility. Only `habits-entry.mjs` bootstraps the browser.

Repair route imports and parser order in `app.js`; export the app and listen only when executed directly. Resolve view paths using `__dirname`. Preserve existing product routes and remove form-data logging. No new runtime dependency or data migration.

## Quality policy and ownership

Developer owns production code/config/tooling. Unit tester owns unit and HTTP integration tests; QA owns Playwright acceptance tests. All agents comment start/end on the card; lead alone moves it.

- `npm run build`: creates `dist/habits` with validated HTML, eight inputs/two groups, referenced local assets and module imports; not a syntax-only gate.
- `npm run lint`, `npm run format:check`, `npm run typecheck`: ESLint, Prettier and strict TypeScript JavaScript checking for app/routes/root helper/browser modules.
- `npm run test:unit`, `npm run test:integration`, `npm run test:e2e`: Node tests and real Chromium Playwright acceptance tests.
- `npm run test:coverage`: c8, minimum 90% each for lines, branches, functions and statements. Includes app/routes/root helper and substantive feature modules; excludes only browser bootstrap, tooling, tests and build output.
- `npm run security`: fail on forbidden source execution/unsafe HTML/external runtime assets or high/critical findings from the complete locked dependency tree audit. Moderate findings are reported without being silently labeled fixed. No force upgrades or suppressions.

Development tooling is pinned in package-lock.json. CI uses Node 24.14.0, pinned action SHAs, read-only permissions and all automated gates. It uploads build, coverage and browser reports. Browser installation: `npx playwright install chromium` (CI adds `--with-deps`). Evidence records exact SHA/command/exit code; failed/unavailable/skipped checks are never passes.

Independent code review must evaluate the exact PR head, followed by required independent human GitHub approval. `main` is currently unprotected; this limitation is recorded without changing protections. No merge/deployment is authorized.

## Security and rollback

No runtime network assets or account data. Storage is limited to one `daily-habits:v1` entry; saved values are validated and never inserted as HTML. Storage failures fall back to memory. Roll back by reverting feature commits after an authorized merge; no database rollback is necessary. Clear browser data through browser settings if desired.

## Usage

Run `npm ci`, then `npm start`; open <http://localhost:3000/habits>. Check habits during the morning and again at the end of the day. Progress stays in this browser, resets each local day and does not synchronize across devices. `npm run build` generates a validated static artifact intended for the `/habits` mount.
