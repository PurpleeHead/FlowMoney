# nummioX production release checklist

Last updated: 21 December 2026.

## 0. Production release status

<badge>Production live</badge>

- [x] Release PR #140 merged into `main`.
- [x] Production configuration fix PR #183 merged into `main`; CI passed.
- [x] Production Render service `flowmoney-app` is live at https://flowmoney-app.onrender.com/ (service `srv-db8461gm7kps73d01ge0`).
- [x] Production deploy `dep-dckkmegu01pc73fh42ug` is live on commit `1d9e9e5cba9bcd11826340a260b461d39abc9721`.
- [x] Production uses the dedicated Neon `nummiox` database branch `production` (`br-noisy-mud-bi8syjc9`), not the staging branch.
- [x] Pre-release Neon snapshot `pre-production-release-2026-12-21` created before cloning the production branch from staging.
- [x] Production startup connected to Neon, found 16 Prisma migrations and reported `No pending migrations to apply`.
- [x] Production API started on port 10000 and Render reported the service live; the configured Render health-check path is `/api/health`.
- [x] Production data verified after deploy: 1 user, 43 ledger expenses, 24 income entries and 10 obligations.
- [x] Legacy Supabase project was checked: legacy `User`, `Exchange`, `Expense`, `Receipt` and `Wallet` tables each contained 0 rows. The legacy project was paused again; no legacy rows were changed or deleted.
- [x] Staging remains separate at https://nummiox-staging.onrender.com/.
- [ ] User acceptance still required for sign-in on production and a real second household account. Do not mark family sharing fully accepted until the invitation is accepted from a separate account and access revocation is tested.

## 1. Implemented finance and household behavior

- [x] Separate user accounts and household invitations with expiration and single-use acceptance.
- [x] Household membership and role checks are evaluated against current database membership; revoked members lose shared access even if an old JWT remains valid.
- [x] Personal and household data scopes are separated.
- [x] Partial obligation payments preserve the remaining balance.
- [x] Full payment is an explicit separate action.
- [x] Debt adjustments use signed changes and prevent a negative remaining balance.
- [x] Deleting a linked payment expense reverses the linked debt/obligation effect.
- [x] A payment creates one linked expense only; concurrency and reversal regression tests are included.
- [x] CI passed the server/client test suites, Prisma schema validation, client generation, PostgreSQL migration replay and builds on PR #183.
- [ ] Complete a real two-account household acceptance test in production.
- [ ] Complete a real manual finance smoke test using small, clearly labeled test records and remove only those records afterward.

## 2. Production configuration still to finish

- [x] Production database connection is configured through `NUMMIOX_DATABASE_URL`; Prisma CLI and runtime prefer this explicit Neon URL over the stale legacy `DATABASE_URL`.
- [x] A root Prisma 7 config was added because Render invokes the production migration command from the repository root while the original config lived in the server workspace.
- [x] Production and staging use separate Neon branches.
- [ ] **Render start command cleanup:** the service currently starts with `npx prisma migrate deploy --schema server/prisma/schema.prisma && npm start`. This succeeded and found no pending migrations, but it means future migrations can apply automatically on restart. Change the Render start command to `npm start`; run `npm run db:migrate` separately after an approved backup and migration review. The Render integration available for this release did not expose a start-command update action, so this one dashboard setting remains manual.
- [ ] Configure Resend with a verified sender domain, `RESEND_API_KEY`, `RESEND_FROM_EMAIL` and `APP_BASE_URL`; then test a real password-reset email. Password-reset code is present, but sending is disabled until those values are configured.
- [ ] Configure a separate production Telegram bot token and webhook only if production Telegram reminders are wanted. Staging bot credentials must not be reused in production.
- [ ] Confirm the final production service name/URL branding; the existing Render hostname still contains `flowmoney-app`.

## 3. Security, data and rollback

- [x] The old Supabase database was confirmed empty in its legacy tables and paused again.
- [x] A pre-release Neon snapshot exists, and the production branch is a separate copy of the validated staging dataset.
- [x] Production migration history has 16 applied migrations, 0 incomplete migrations and 0 rolled-back migrations at release time.
- [x] Database credentials remain server-side; do not expose them in the browser or repository.
- [ ] Before the next production migration, create a fresh Neon snapshot and verify the restore procedure.
- [ ] Keep the previous Render deploy ID and the old paused Supabase project available until the first production sign-in and household acceptance are confirmed.
- [ ] Never assume that rolling back application code reverses a database migration. For a database rollback, stop writes and use the verified snapshot/restore procedure.

## 4. Post-release user acceptance

- [ ] Sign in at https://flowmoney-app.onrender.com/ with the existing account; verify historical data and balances.
- [ ] Create a household invitation and accept it from a separate account/browser session.
- [ ] Verify owner/member permissions, member attribution and personal-vs-household switching.
- [ ] Revoke the second member and confirm shared data is no longer accessible while personal data remains accessible.
- [ ] Verify one small income, expense, partial obligation payment, full payment and linked-expense reversal.
- [ ] Check Russian/English settings and mobile layouts at 320px, 360px, 390px, 768px and desktop widths.
- [ ] Confirm no Prisma, database or unhandled API errors appear in Render logs.

## 5. Staging and portfolio

- [x] Staging remains available for safe testing at https://nummiox-staging.onrender.com/.
- [x] nummioX is listed in the portfolio at https://purpleehead.github.io/portfolio/.
- [ ] Keep the portfolio demo link clearly labeled as staging; production is the real household account and should not be presented with demo credentials.
