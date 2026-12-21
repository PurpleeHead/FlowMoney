# Dependency security snapshot

Snapshot date: 2026-12-21  
Source: GitHub Actions validation/build/test runs on application commit `f8336bbdf37362089775928820c5d2e32b54e826`. This is an npm dependency audit, not a runtime penetration test.

## Latest verified audit results

- Full repository dependency tree: **0 vulnerabilities** (0 low, 0 moderate, 0 high, 0 critical).
- Isolated server production dependency tree: **0 vulnerabilities**.
- Isolated client production dependency tree: **0 vulnerabilities**.
- The CI job passed both the full dependency audit and isolated production dependency audits on 21 December 2026.
- The full audit is configured to fail on high or critical findings. Each isolated production audit is configured to fail on moderate, high or critical findings.
- The critical `cross-spawn` advisory identified on 21 December was addressed by pinning `cross-spawn@7.1.2` through the root npm overrides and refreshing the lockfile. The subsequent CI audits passed.

## Validation beyond npm audit

The same CI run passed Prisma schema validation, Prisma Client generation, committed migration replay against ephemeral PostgreSQL 17, server/client builds, tests and PowerShell script syntax validation.

## Supply-chain and authentication hardening already present

- The lockfile package tarball references use the canonical `registry.npmjs.org` registry.
- JWT middleware accepts only HS256 session tokens and rejects missing, empty, or incorrectly typed identity claims.
- Middleware tests cover HS256 acceptance, HS384 rejection, malformed identity claims and missing bearer credentials.
- Authenticated API integration tests cover concurrent obligation payment (one linked expense only), repeated income receipt (one actual ledger entry), household invitation acceptance and race conditions, and cross-household attempts to access or mutate records.

## Safe remediation policy

- Never run `npm audit fix --force` as an automatic release step.
- Prefer compatible patch/minor updates and regenerate the lockfile using npm.
- Review any major upgrade separately; run build, server/client tests, Prisma validation and migration replay before merging.
- Keep server and client production audits separate from the full development-toolchain audit.
- A clean dependency audit does not replace manual review of the application, CI environment or production infrastructure.

## Release gate

Refresh the dependency audit on the exact release commit before production approval. A clean audit does not authorize production deployment or database migration.
