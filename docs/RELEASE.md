# AarPex release checks

Use Node 24 and npm. Run `npm ci`, `npm run build`, `npm run lint`, `npm test` and `npm run test:e2e` in order. The API and browser suites load the compiled Express app. Local browser checks use Chrome. CI installs Chromium.

GitHub Actions validates pushes and pull requests. The existing Vercel Git integration builds main independently. For production, backend/requireValidation.mjs checks the public GitHub Actions API for a successful Validate AarPex push run on main for VERCEL_GIT_COMMIT_SHA. A failed run, missing SHA, API quota error or timeout blocks the build. After fixing CI or restoring API access, redeploy the same validated commit. No second deploy job runs. This does not enforce GitHub branch protection.

Before promoting, verify the production Supabase URL and server credentials belong to the same project as the browser client. Hosted API requests require authentication configuration. Check the cron secret in Vercel without printing its value. The daily agent scan is scheduled for 13:00 UTC. Never invoke the scan as a smoke test because it can create drafts.

Match the GitHub commit to the Vercel production deployment and check the production alias. Confirm that /api/health returns ok, /app/ renders the sign-in form and the referenced JavaScript asset returns JavaScript. Use an isolated workspace and Stripe test mode for authenticated billing and data checks.

## Rollback

In Vercel, select the previous known-good production deployment and use Instant Rollback. Verify the alias, sign-in form and health endpoint again. Restore source parity with a reviewed revert of the release commits in reverse order, update the release notes and version, rerun validation and merge to main. Confirm the intended release is promoted before restoring automatic promotion. Version 2.21.3 has no database migration or data rollback.

## Version 2.21.4

- Run the PostgreSQL test before applying supabase/migrations/0037_billing_guard.sql. Confirm the intended Supabase project, schema and owners first. It preserves existing rows and protects new owner assignments and future billing writes. Check a disposable trial account, a second workspace and a service-role subscription write after migration. The local PostgreSQL test supplies Supabase auth functions and uses the repository's baseline policies.
- Keep AARPEX_CREDENTIAL_KEY server-side. This 32-byte hex key is needed for all saved encrypted credentials. Back it up securely before key rotation or a project move. Never replace it without a re-encryption plan. Administrators must re-save existing mail passwords and Stripe keys to encrypt old settings. Rotate legacy keys that may have been logged. Re-enter a mailbox password when changing server settings. SMTP and IMAP servers need valid certificates.
- Configure the Stripe destination https://aarpex.vercel.app/api/subscriptions/webhook for customer.subscription.created, customer.subscription.updated and customer.subscription.deleted. Store its signing secret as STRIPE_WEBHOOK_SECRET in Vercel production and redeploy. Until then the endpoint returns 503. Use Stripe test mode and a separate test deployment to verify renewals, cancellations and retries. The handler reads current state from Stripe for already linked subscriptions. Initial linking requires a successful verified checkout return.
- Configure both payment links to return to /app/?subscription=success&session_id={CHECKOUT_SESSION_ID}. Enable the Stripe Customer Portal for linked account changes. The monthly USD plans are Growth at $29 and Pro at $99. Set STRIPE_GROWTH_PRICE_ID and STRIPE_PRO_PRICE_ID for exact Price ID matching with hosted links. When enforcing exact IDs, use those prices for API checkout too.
- For rollback, preserve the encryption key and protected billing columns. A pre-2.21.4 server cannot read sealed credentials. Prefer a forward patch keeping the credentials module and server billing checks. Do not restore plaintext secrets.
