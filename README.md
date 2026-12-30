# Product Web Application

Product storefront built with Next.js App Router, TypeScript, and Redux Toolkit.
Products are loaded from the Fake Store REST API.

## Project setup

Install the dependencies:

```bash
npm install
```

`AUTH_SECRET` is required to sign authentication sessions. `.env.example`
documents the required variable; create a local `.env.local` with a random
secret of at least 32 bytes:

```powershell
node -e "require('node:fs').writeFileSync('.env.local', 'AUTH_SECRET=' + require('node:crypto').randomBytes(32).toString('base64') + '\n')"
```

`.env.local` is ignored by Git so the local signing secret is not published.

For deployment, the host does not automatically use `.env.example`. Add
`AUTH_SECRET` in the hosting provider's environment-variable settings. For
Vercel, open the project's **Settings → Environment Variables**, add
`AUTH_SECRET` for Production (and Preview if needed), then redeploy. Generate
a value with:

```bash
node -p "require('node:crypto').randomBytes(32).toString('base64')"
```

Use the same secret for all instances of the same deployment. Do not commit
the generated value. Use the public deployment URL to access the site from
other devices; `localhost` is only available on the computer running the app.

## Run the application

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo credentials:

- Email: `admin@test.com`
- Password: `admin123`

The demo credentials are intentionally hardcoded for this exercise and are not
appropriate for production authentication.

## Implementation overview

- The login API checks the demo credentials and issues a signed, HTTP-only
  session cookie. The Next.js 16 `proxy.ts` protects `/products` and redirects
  authenticated users away from `/login`.
- Product listing and detail pages fetch product data from the Fake Store REST
  API. The listing supports search, category selection, and loading, error, and
  empty-result states.
- Redux Toolkit manages typed authentication and cart state. Cart quantity and
  amount totals are derived from cart items with selectors rather than stored
  separately.
- This demo does not use a database: the credentials are hardcoded, products
  come from the Fake Store REST API, and cart state is held in Redux in the
  browser session.

## Project structure

- `src/app/login` - login route
- `src/app/products` - product listing and dynamic detail route
- `src/app/cart` - cart route
- `src/app/api/auth` - login, logout, and session REST endpoints
- `src/components` - shared UI and Redux provider
- `src/features/auth` - typed authentication state
- `src/features/cart` - cart reducers and item state
- `src/features/products` - product detail view
- `src/lib` - auth and product API utilities
- `src/proxy.ts` - Next.js 16 request proxy protecting product routes
- `src/store` - Redux store, typed hooks, and derived cart selectors
- `src/types` - shared TypeScript types

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```
