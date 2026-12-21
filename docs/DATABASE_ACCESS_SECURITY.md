# Database access security

nummioX uses a server-only PostgreSQL connection through Prisma and the authenticated Express API. The browser must never connect directly to PostgreSQL or receive `DATABASE_URL`.

- Application data is read and written only by authenticated backend routes.
- Row Level Security (RLS) is enabled on all application tables in the Neon staging database. The backend connects with the database role configured in Render; that role must have only the privileges required by the application.
- Public-facing database roles must not receive table, sequence, or schema privileges unless a future feature has a reviewed, narrowly scoped access policy.
- New public tables must have RLS enabled in their migration. CI and the release checklist should verify this invariant.
- Keep staging and production database URLs and credentials separate. Never print, commit, or send connection strings or database passwords in chat.
- Do not expose database credentials, JWT secrets, email-provider keys, or Telegram bot tokens in client bundles, logs, screenshots, or portfolio materials.

The existing hardening migration also conditionally revokes privileges from legacy Supabase API roles when those roles exist. That compatibility logic does not mean the current staging database is hosted on Supabase; staging is hosted on Neon.
