# Deployment note: Cloudflare Workers

The initial production deployment uses Cloudflare Workers, a production D1 database, and the free `workers.dev` hostname. It deliberately does not provision R2, KV, or Queues.

The OpenNext configuration uses build-time Static Assets for prerendered pages. Dynamic SSR pages and API routes continue to run normally. ISR and on-demand cache revalidation are not enabled in this first release; add shared cache infrastructure only when the product needs it.

Deployment is performed by GitHub Actions after changes are merged into `main`; a local Wrangler login or local `wrangler deploy` command is not required.

Before enabling the GitHub deployment workflow:

1. Create the production D1 database in Cloudflare and place its ID in `wrangler.toml` under `[env.production.d1_databases]`.
2. Enable the account's `workers.dev` subdomain. Replace the URL and hostname placeholders in `wrangler.toml` with the actual Worker URL and set the same URL as the GitHub production environment variable `NEXT_PUBLIC_APP_URL`.
3. Add GitHub repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. The API token needs permission to deploy Workers and manage D1 migrations.
4. Deploy once, then add `BETTER_AUTH_SECRET` as a Worker secret in Cloudflare. Use a random value of at least 32 characters. Do not commit it to Git.
5. The GitHub Actions workflow applies D1 migrations, builds the Worker, and deploys it to the production `workers.dev` hostname.

R2 can be added later for file attachments or persistent incremental cache/ISR. It is not required for the current marketplace listing, account, comment, or messaging functionality.
