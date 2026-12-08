# Stephen Dodgson staging site

Next.js frontend for `stephendodgson.intune.co.uk`, using WordPress at `cmsstephendodgson.intune.co.uk` as its content API.

## Local setup

1. Install the Node.js version compatible with the cPanel app (currently set to Node 26.14 on Krystal).
2. Copy `.env.example` to `.env.local`.
3. Install dependencies with `npm install`.
4. Run `npm run dev` for local development.

## Krystal cPanel deployment

- cPanel Application URL: `stephendodgson.intune.co.uk` at the domain root.
- Application root: the separate directory created for this app (expected `stephendodgson-next`).
- Startup file: `server.js`.
- Set `WORDPRESS_API_URL` in the Node.js App environment variables to `https://cmsstephendodgson.intune.co.uk/wp-json/wp/v2`.
- The GitHub Actions workflow in `.github/workflows/deploy-staging.yml` builds on pushes to `main`, uploads the build over SSH, installs production dependencies in the cPanel Node environment, and updates Passenger's `tmp/restart.txt` marker.
- The workflow expects these GitHub Actions secrets: `CPANEL_SSH_HOST`, `CPANEL_SSH_USER`, `CPANEL_SSH_PRIVATE_KEY`, `CPANEL_KNOWN_HOSTS`, `CPANEL_APP_ROOT`, and `CPANEL_NODE_ENV`. `CPANEL_SSH_PORT` is optional and defaults to `22`.
- `CPANEL_APP_ROOT` is the absolute application directory. `CPANEL_NODE_ENV` is the cPanel Node virtual environment directory containing `bin/activate` (for example, the path shown by cPanel's Node.js app setup).
- Keep the cPanel `WORDPRESS_API_URL` environment variable configured; `.env*` files are excluded from deployment. The GitHub build uses the same public API URL.
- The custom WordPress catalogue plugin is deployed separately from the Node frontend. The workflow excludes `sd-composition-catalogue/` from the cPanel app upload.

The CMS at `cmsstephendodgson.intune.co.uk` exposes compositions at `/wp-json/wp/v2/compositions` and the hierarchical catalogue taxonomy at `/wp-json/wp/v2/composition-categories`. The custom `Stephen Dodgson Composition Catalogue` plugin registers REST-visible composition metadata, including instrumentation, date, duration, publisher and score attachment ID. The Next.js catalogue uses those endpoints; news continues to use standard WordPress posts and categories.

## Current routes

- `/` — landing page and selected works
- `/catalogue` — catalogue listing
- `/catalogue/category/[slug]` — category and subcategory archive
- `/catalogue/[slug]` — individual composition page
- `/news` and `/news/[slug]` — news index and article pages

The staging site sets `noindex` metadata.
