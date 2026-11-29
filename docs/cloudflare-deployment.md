# Deployment note: Cloudflare Workers

The initial production deployment uses Cloudflare Workers, a production D1 database, and the free `workers.dev` hostname. It does not provision R2, KV, or Queues; the account-deletion API records a soft-deletion request in D1, while automated permanent data purging is deferred until a dedicated background worker is implemented.

The OpenNext configuration uses build-time Static Assets for prerendered pages. Dynamic SSR pages and API routes continue to run normally. ISR and on-demand cache revalidation are not enabled in this first release; add shared cache infrastructure only when the product needs it.

Deployment is performed by GitHub Actions after changes are merged into `main`; a local Wrangler login or local `wrangler deploy` command is not required.

Before enabling the GitHub deployment workflow:

1. Create the production D1 database in Cloudflare. The production database name and ID are configured in `wrangler.toml` under `[env.production.d1_databases]`.
2. Enable the account's `workers.dev` subdomain. The configured Worker URL is `https://emergemerge-prod.emergemerge.workers.dev`; set this same URL as the GitHub production environment variable `NEXT_PUBLIC_APP_URL`.
3. Add GitHub repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. The API token needs permission to deploy Workers and manage D1 migrations.
4. Generate a random `BETTER_AUTH_SECRET` of at least 32 characters and add it as a GitHub repository secret. Configure it as a production Worker secret after the first deployment. Never commit the secret to Git.
5. The GitHub Actions workflow applies D1 migrations, builds the Worker, and deploys it to the production `workers.dev` hostname.

R2 can be added later for file attachments or persistent incremental cache/ISR. It is not required for the current marketplace listing, account, comment, or messaging functionality.
