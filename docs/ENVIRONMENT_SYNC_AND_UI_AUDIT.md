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

## Known follow-up

The environment settings tool available for this session can inspect Render services and deployments but cannot change the branch of an existing web service. Therefore, the staging service branch change is a manual Render Dashboard step. Do not claim staging is synchronized until the live service reports the new branch and a healthy deploy from this work branch.


## Staging verification — 2026-12-23

- CI run: [workflow run 3111](https://github.com/PurpleeHead/FlowMoney/actions/runs/51261312514), conclusion: success.
- Staging deploy: `dep-dclm7hvlot8c73fp50lg`, commit `b908f296eec57c6d45a4ca3d9f0caa8f1ca4d8ee`, Render status: `live`.
- Staging app boot log: `nummioX API listening on port 10000`; Render health check path: `/api/health`.
- Staging Neon host maps to the dedicated `staging` branch; production has a separate Neon `production` branch and endpoint.
- Environment variable values are not exposed by the Render listing tool, so equality/independence of secret values such as `JWT_SECRET` still requires an authorized configuration review. Staging has Telegram configuration keys; production currently does not expose those keys.
- Production Render service remains on `review/pr-3-fix`; no production deployment or production database migration was performed.
