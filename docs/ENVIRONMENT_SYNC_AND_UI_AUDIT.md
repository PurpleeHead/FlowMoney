# nummioX environment synchronization and UI audit

Updated: 2026-12-23

## Safety boundaries

- Production data and the production Neon database are not modified by this work.
- The production service is not switched to a new Git branch during the audit.
- Staging and production must keep separate database URLs, JWT secrets, Telegram credentials, and mail credentials.
- Schema changes require a separate migration review and a verified backup before they are applied to production.
- UI changes must not change finance calculations, API payloads, or mutation semantics.

## Verified baseline before this branch

- Production Render service: `flowmoney-app`, service ID `srv-db8461gm7kps73d01ge0`.
- Production service branch: `review/pr-3-fix`.
- Production service build: `npm ci && npm run db:generate && npm run build`.
- Production service start: `npx prisma migrate deploy --schema server/prisma/schema.prisma && npm start`.
- Staging Render service: `nummiox-staging`, service ID `srv-dbq6q26tlv9c73eooo7g`.
- Staging service branch: `chore/nummiox-sync-and-design-system` (updated 2026-12-23).
- Staging service build: `npm ci && npm run db:generate && npm run db:migrate && npm run build`.
- Staging service start: `npm start`.
- Production and staging both use Singapore region and Free plan.
- The repository's production Blueprint previously named `main`, which did not match the live production service branch.
- The staging Blueprint previously named `feature/household-collaboration`, which did not match the new synchronized work branch.

## Branch strategy

- This work branch was created from the exact live production commit `c56aee37521bca1f8d6a8cf2457229a24d119227`.
- Branch: `chore/nummiox-sync-and-design-system`.
- Existing feature branches are historical sources of work, not safe merge targets: their histories diverge materially from the production branch.
- Do not merge an entire old feature branch into production solely because it contains a large number of commits.
- Keep production on `review/pr-3-fix` until the release branch has passed staging verification. A later controlled migration to `main` should be a separate release operation.
- CI now runs on this work branch and when a PR targets `review/pr-3-fix`.
- The Render YAML files now document the intended active production branch and the synchronized staging work branch. The live Render service settings still require a dashboard branch change for staging; editing YAML does not change an existing service automatically.

## Environment synchronization checklist

- [x] Record live production and staging service IDs, branches, build commands and start commands.
- [x] Create a protected-by-review work branch from the live production commit.
- [x] Align the production Render Blueprint branch declaration with the currently live production branch.
- [x] Point the staging Blueprint declaration at the synchronized work branch.
- [x] Include the work branch and active production PR target in CI branch filters.
- [x] Change the existing staging Render service branch to `chore/nummiox-sync-and-design-system`, preserving existing environment variables.
- [x] Confirm staging DATABASE_URL resolves to Neon branch `staging` (`br-falling-forest-bik2347a`); the production Neon endpoint resolves to separate branch `production` (`br-noisy-mud-bi8syjc9`).
- [ ] Confirm staging JWT_SECRET and Telegram bot credentials are independent from production.
- [x] Deploy synchronized commit `b908f296eec57c6d45a4ca3d9f0caa8f1ca4d8ee` to staging; Render reports `live` and the API process started successfully.
- [x] Verify staging migrations: 16 found, no pending migrations; no production data was copied.
- [x] Run automated finance regression tests in CI (server and client test suite passed). Manual visual and workflow QA remains pending.
- [ ] Only after approval, prepare a separate production release and database backup.

## Source and schema comparison

- Both production and the previous staging branch contain the same 16 Prisma migration directories.
- The Prisma schema is byte-for-byte identical between the two branches.
- The shared finance service implementation, authentication routes, household routes and CSS were byte-for-byte identical in the inspected comparison.
- The only functional source difference found was a missing permanent-delete control in the old staging Overview mandatory-payments list; production already had that control. The route difference was a comment only.
- The history graph is heavily divergent, but the inspected application files are substantially aligned. This is why the safe path is to repoint staging to a branch based on the live production commit, not merge hundreds of historical commits.

## UI audit findings at baseline

The current finance app uses a single large React screen component and one shared stylesheet. A static scan found:

- 1,229 lines in `PersonalFinanceApp.tsx`.
- 644 lines in `personalFinance.css`.
- 113 distinct class names in JSX and 146 class selectors in CSS.
- Semantic landmarks already exist for the main app shell, navigation, header, main content, sections and articles.
- The app already has 64 ARIA attributes and 22 explicit roles.
- Native `window.alert`, `window.confirm` and `window.prompt` calls were absent from the scanned component.
- A duplicate destructive delete button was present on the Overview mandatory-payments list.

## UI changes in this branch

- Add `design-system.css` as a shared presentation layer loaded after the existing theme.
- Introduce common spacing, control-height, content-width and focus-ring tokens.
- Normalize card padding, page gaps, two-column layout, form spacing, input sizing, button sizes and action alignment.
- Add responsive grid and spacing rules for tablet and small mobile widths.
- Add visible keyboard focus and reduced-motion handling.
- Add a single keyboard-accessible skip link to the main content (duplicate markup removed during the semantic audit).
- Label the main application landmark with its page heading and expose its busy state.
- Add accessible names to standalone month and household-invitation fields; form controls are otherwise wrapped in visible labels or have explicit accessible labels.
- Remove the duplicate delete control from the Overview mandatory-payments list.
- Declare explicit `type="button"` or `type="submit"` for all 76 buttons to prevent accidental form submissions.
- Preserve API requests, finance calculations, recurrence behavior and database schema.

## UI acceptance checklist

- [x] CI passes: Prisma validation, generation, migration test, server/client build, server/client tests and dependency audit.
- [x] Resolve dependency advisories without moving the app to an unverified Prisma major/RC release; CI dependency audit passed and the staging install reported zero vulnerabilities.
- [ ] No horizontal page overflow at 320, 360, 390, 768, 1024 px and desktop.
- [ ] Navigation remains usable and every control has an adequate touch target.
- [ ] Forms have visible labels, consistent spacing, readable validation and keyboard focus.
- [ ] Overview cards and metrics align; long currency values do not collide or clip.
- [ ] Income, expenses, obligations, debts, calendar, analytics, budgets, savings, family and settings are checked in Russian and English.
- [ ] Every destructive action has one clear control and a confirmation flow.
- [ ] Screen-reader landmark navigation and keyboard skip link are verified.
- [ ] Reduced-motion preference is respected.
- [ ] Visual regression is checked on a real iPhone viewport and desktop.

## Remaining verification

- The staging service branch was successfully changed through the Render Blueprint sync on 2026-12-23; the live service now tracks `chore/nummiox-sync-and-design-system`.
- Staging and production Neon endpoints are distinct: staging uses branch `br-falling-forest-bik2347a`; production uses `br-noisy-mud-bi8syjc9`.
- Render environment-variable names can be inspected, but secret values are not returned. Confirm that `JWT_SECRET` differs between environments before enabling cross-environment workflows. Staging has Telegram keys; production currently does not expose Telegram keys.
- Manual responsive/visual QA on a real iPhone and desktop remains open. Do not describe the UI redesign as visually signed off until these checks are completed.
- Production remains on `review/pr-3-fix`; no production deployment or production database migration was performed.

## Staging verification — 2026-12-23

- CI push run: [workflow run 3120](https://github.com/PurpleeHead/FlowMoney/actions/runs/51262363692), conclusion: success.
- CI pull-request run: [workflow run 3121](https://github.com/PurpleeHead/FlowMoney/actions/runs/51262369877), conclusion: success.
- Latest staging deploy: `dep-dclmahrncjis7389vq2g`, commit `4d555c83eeed6a6d810e5036e913a20767a2ae50`, Render status: `live`.
- Staging build reports 16 migrations found and no pending migrations. Staging app boot log: `nummioX API listening on port 10000`; Render reports service live.
- Staging Neon hostname resolves to the dedicated staging endpoint; production remains on its separate Neon endpoint and branch.
- The staging startup log includes a non-fatal Telegram webhook registration error (`fetch failed`); the API process still started and Render reports the service live. Investigate Telegram connectivity separately if staging bot functionality is required.
