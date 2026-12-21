# nummioX staging environment

## Current resources

Staging is isolated from production and is the only environment used for feature-branch deployments.

- Render web service: `nummiox-staging`
- URL: https://nummiox-staging.onrender.com
- Render service ID: `srv-dbq6q26tlv9c73eooo7g`
- Region / plan: Singapore / Free
- Deploy branch: `feature/household-collaboration`
- Auto-deploy: after GitHub checks pass
- Node.js: `22.23.3`
- Build: `npm ci && npm run db:generate && npm run db:migrate && npm run build`
- Start: `npm start`
- Health-check path: `/api/health`

## Database

The staging database is hosted on Neon (not Render Postgres and not the legacy Supabase staging project).

- Neon project: `nummiox-staging`
- Project ID: `square-bonus-17146233`
- Branch: `staging`
- Branch ID: `br-falling-forest-bik2347a`
- Database: `nummiox`
- Region: `aws-ap-southeast-1`
- PostgreSQL: 16
- Plan: Free

Render has a `DATABASE_URL` secret configured for the service. The secret value is intentionally not exposed by the Render integration, so verify in the Render Dashboard that it points to the Neon project and staging branch above before changing or rotating it. Never print, commit, or send the connection string in chat.

A read-only Neon audit on 21 December 2026 confirmed:
- 16 Prisma migrations applied; zero incomplete or rolled-back migrations.
- 25 public tables; Row Level Security is enabled on every table.
- Existing staging data includes 1 user, 43 ledger expenses, 24 income entries and 10 obligations at the time of the audit.

The app uses its authenticated Express API and Prisma for database access. Do not expose database credentials or add browser-side direct database access.

## Deploy baseline — 21 December 2026

- Latest deployed application commit: `dd8da0c702cd277e0ee3151c6ee2863e795201b6`.
- Render deploy: `dep-dc4pmug473hc739ttq00`, status `live`.
- GitHub Actions validation/build/test checks for that commit completed successfully on 27 November 2026.
- Render application logs on 21 December show the API listening on port 10000 and the Telegram webhook registering successfully. A non-fatal PostgreSQL SSL-mode compatibility warning is present.
- The service restarted during the day; this is consistent with the Free service lifecycle. The last deploy itself remains Live.

The successful CI run is not a substitute for current manual acceptance testing. Do not describe the app as production-released until the release checklist is complete.

## Authentication and account recovery

- Login includes **Remember me**: checked sessions receive a 30-day JWT; otherwise the default is 7 days.
- Tokens remain browser-local; this is not refresh-token rotation.
- Password-reset endpoints are implemented, but real email delivery is not configured/verified on staging. Configure a verified Resend sender and complete a real mailbox test before relying on password recovery.

## Household access

The app supports personal and shared household finance spaces, invitation links, member access and revocation. Test with two separate accounts and a third account before wider use. A member must retain access to their own personal space after joining a shared household.

## Telegram

Staging code includes the webhook, `/start`, `/help`, `/app`, read-only `/balance` and `/month` commands, plus opt-in payment reminders. The Render service has Telegram-related environment-variable names configured, but automated reminder delivery through the GitHub Actions worker is a separate workflow and must be manually verified with staging-only repository secrets. Do not use production bot credentials in staging.

## Required manual acceptance before calling staging ready for daily use

- [ ] Register/login and sign out/in again.
- [ ] Create, edit and delete income and expenses.
- [ ] Check dashboard totals and date/period filters against the ledger.
- [ ] Pay an obligation partially; verify the remaining amount and status.
- [ ] Pay the remaining amount in full; verify the obligation closes exactly once.
- [ ] Delete a linked payment expense; verify the obligation and debt balances are restored.
- [ ] Increase and decrease a debt balance; verify transaction history and non-negative balance validation.
- [ ] Test household invitation, acceptance, personal/family space switching and revocation with separate accounts.
- [ ] Verify a third account cannot access another household's records.
- [ ] Test Russian and English, mobile widths (320/360/390/768px) and desktop.
- [ ] Test keyboard navigation, dialogs, confirmation/cancel flows and long amounts.
- [ ] Confirm backup/export and data recovery expectations before entering irreplaceable financial history.

No production service, production database, production secret, production migration or production deploy is part of staging work.
