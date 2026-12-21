# nummioX production release checklist

Production remains a separate, explicitly approved release. Staging merges and deployments do not authorize a merge to `main`, a production migration, or a production deploy.

## 0. Current staging baseline — 21 December 2026

This is a read-only status snapshot. Staging readiness does not authorize production changes.

- [x] Staging Render service `nummiox-staging` is configured on `feature/household-collaboration`, Singapore / Free, Node.js 22.23.3. Service ID: `srv-dbq6q26tlv9c73eooo7g`.
- [x] Application/security commit `f8336bbdf37362089775928820c5d2e32b54e826` is deployed to staging as Render deploy `dep-dckkar0473hc73e9ekbg` (`live`). A subsequent documentation-only commit `75d96e20fcec5a54244cd121de5df991f394d3f8` updates the Neon database access guide; the latest CI for that documentation commit was still running at the time of this checklist refresh.
- [x] GitHub Actions validation/build/test checks for application commit `f8336bbdf37362089775928820c5d2e32b54e826` completed successfully on 21 December 2026, including npm audit, Prisma validation/generation, PostgreSQL migration replay, server/client builds and tests.
- [ ] Confirm the CI run for documentation commit `75d96e20fcec5a54244cd121de5df991f394d3f8` has completed successfully.
- [x] Neon staging project `nummiox-staging` (project `square-bonus-17146233`), branch `staging` (`br-falling-forest-bik2347a`), database `nummiox`, AWS ap-southeast-1, PostgreSQL 16, Free plan is present and ready.
- [x] Read-only Neon catalog audit on 21 December confirms 16 applied Prisma migrations, zero incomplete/rolled-back migrations, and RLS enabled on all 25 public tables.
- [x] Staging data is present in Neon: 1 user, 43 ledger expenses, 24 income entries and 10 obligations at the time of the audit.
- [x] Render contains the `DATABASE_URL` environment-variable key. Its secret value is not exposed by the integration; confirm in the Render Dashboard that it points to the Neon staging project/branch above before changing or rotating it.
- [x] Render application logs on 21 December show successful API startup and Telegram webhook registration. A PostgreSQL SSL-mode compatibility warning is non-fatal. The health-check path is configured as `/api/health`; a fresh external request was not independently confirmed in this audit.
- [ ] Manual product acceptance is still required: finance CRUD, dashboard arithmetic, partial/full debt and obligation payments, reversal on delete, personal/family spaces, third-account isolation, mobile/desktop RU/EN, accessibility and confirmation/cancel flows.
- [ ] Staging password-reset email is not operationally verified; configure Resend sender credentials and complete a real mailbox test.
- [ ] Telegram reminder delivery through the GitHub Actions worker is not operationally verified; add staging-only repository secrets, run the worker manually and confirm a real opted-in reminder.
- [ ] Confirm backup/export and restore expectations before relying on staging for irreplaceable financial history.

**Production remains blocked and untouched.** The current production Render service was last identified as the legacy `flowmoney-app` service on branch `review/pr-3-fix`; its start command runs `prisma migrate deploy`. Reconfirm the live service configuration before any approved release plan. Do not merge the draft release PR, run production migrations, change production secrets/settings, or deploy production without separate explicit approval.


## 1. Before production access is changed

- [ ] Confirm the production Render service, branch, region and current deployment.
- [ ] Confirm the production database project/provider, region, plan, PostgreSQL version and connection mode.
- [ ] Confirm production `DATABASE_URL`, `JWT_SECRET` and `CLIENT_ORIGIN` are configured in Render without exposing their values.
- [ ] Verify a production sending domain in Resend, then configure production-only `RESEND_API_KEY`, `RESEND_FROM_EMAIL` and `APP_BASE_URL`; send and complete a real password-reset email test before enabling public recovery.
- [ ] Verify production and staging use different database URLs and JWT secrets.
- [ ] Create a production database backup/snapshot and verify a restore path.
- [ ] Rehearse all pending Prisma migrations against a disposable database with the same PostgreSQL major version.
- [ ] Review the migration SQL for locks, destructive operations and compatibility with the currently deployed app.

## 2. Code and infrastructure gates

- [ ] All required GitHub checks pass on the exact release commit.
- [ ] Production dependency audits show no high or critical runtime vulnerabilities in either server or client workspaces.
- [ ] Prisma schema validation, client generation, migration rehearsal, build and integration tests pass.
- [ ] Render Node.js runtime matches the repository `.node-version`.
- [ ] Production `/api/health` checks PostgreSQL readiness, not just Express process liveness.
- [ ] The production Blueprint keeps migrations manual; do not add automatic production migrations to the build or start command.
- [ ] Database access remains backend-only; no Supabase service-role or database secret is exposed to the browser.

## 3. Migration and deployment sequence

1. Take and verify the production backup.
2. Record the current production commit and deployment ID.
3. Review the exact pending migration list and rehearse it once more.
4. With explicit approval, run `npm run db:migrate` against production using the approved production environment.
5. Verify migration history and database access controls.
6. With explicit approval, deploy the reviewed application commit to the production service.
7. Wait for Render's readiness probe to pass before declaring the release live.

Do not use a staging `DATABASE_URL` for a production migration. Do not copy credentials between environments.

## 4. Post-deploy smoke tests

- [ ] `/api/health` returns `status: ok` and `database: ok`.
- [ ] Existing account login and session renewal work.
- [ ] Dashboard and historical balances load correctly.
- [ ] Create, edit and delete a test income and expense.
- [ ] Categories, budgets, obligations and savings goals work.
- [ ] Household owner/member permissions and immediate revocation work.
- [ ] A third account cannot read another household's data.
- [ ] Create a household invitation, open its web link in a separate browser session, sign in/register, preview it, and accept it.
- [ ] No database connection, Prisma or unhandled API errors appear in Render logs.
- [ ] Verify production data and balances were not altered by smoke tests; remove only explicitly created test records.

## 5. Rollback

- Redeploy the recorded previous application commit if the application release is unhealthy.
- Do not assume a Prisma schema migration can be rolled back by deploying old code.
- If a database rollback is required, stop writes and follow the verified backup restore procedure.
- Never run an unreviewed destructive or reverse migration during an incident.

## 6. Telegram workstream (implemented on staging; operational verification pending)

The staging implementation includes signed Mini App authentication, account linking, household invite deep links, webhook handling, `/start`, `/help`, `/app`, read-only `/balance` and `/month`, opt-in payment reminders, and a reminder worker. PR #162 adds a 15-minute GitHub Actions schedule on the default branch; the workflow explicitly checks out `feature/household-collaboration` and uses staging credentials only. PR #170 adds a guard so the scheduled job cleanly skips until both staging secrets are configured.

- [ ] Add repository Actions secrets `DATABASE_URL` pointing to the staging database and `TELEGRAM_BOT_TOKEN`. The latest pre-merge scheduled run failed because both were empty; PR #170 now prevents repeated failures while they remain absent. Never paste either secret into chat or use production values.
- [ ] Run the workflow manually once after adding both secrets, confirm a successful worker result, then verify a real opted-in reminder in Telegram.
- [ ] Manually test `/start`, `/help`, `/app`, `/balance`, `/month`, Mini App authentication and household access.
- [ ] Before production, rotate/create a separate production bot token, configure the production webhook and BotFather Main Mini App URL only after explicit production approval.

The reminder window tolerates delayed scheduled runs up to 60 minutes; idempotency prevents ordinary duplicate sends. Abrupt worker termination between claiming a reminder and sending it remains a reliability edge case to monitor. See `docs/TELEGRAM_MINI_APP.md` and `docs/TELEGRAM_REMINDERS.md`.

## 7. Manual product QA

Before inviting real users, manually test Russian and English at 320px, 360px, 390px, 768px and desktop widths. Cover keyboard navigation, dialogs, empty/error/success states, long labels and currency amounts, date filters, household invitation flows and cancellation of destructive actions.
