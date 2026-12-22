# AarPex release checks

Use Node 24 and npm. Run `npm ci`, `npm run build`, `npm run lint`, `npm test` and `npm run test:e2e` in order. The API and browser suites load the compiled Express app. Local browser checks use Chrome. CI installs Chromium.

GitHub Actions validates pushes and pull requests. The existing Vercel Git integration builds main independently. The workflow does not deploy or block a Vercel release. Require the validate job on protected pull requests if a pre-merge gate is needed.

Before promoting, verify the production Supabase URL and server credentials belong to the same project as the browser client. Hosted API requests require authentication configuration. Check the cron secret in Vercel without printing its value. The daily agent scan is scheduled for 13:00 UTC. Never invoke the scan as a smoke test because it can create drafts.

Match the GitHub commit to the Vercel production deployment and check the production alias. Confirm that /api/health returns ok, /app/ renders the sign-in form and the referenced JavaScript asset returns JavaScript. Use an isolated workspace and Stripe test mode for authenticated billing and data checks.

## Rollback

In Vercel, select the previous known-good production deployment and use Instant Rollback. Verify the alias, sign-in form and health endpoint again. Restore source parity with a reviewed revert of the release commits in reverse order, update the release notes and version, rerun validation and merge to main. Confirm the intended release is promoted before restoring automatic promotion. Version 2.21.3 has no database migration or data rollback.
