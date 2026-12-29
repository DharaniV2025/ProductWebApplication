# Product Web Application

Product storefront built with Next.js App Router, TypeScript, and Redux Toolkit.
Products are loaded from the Fake Store REST API.

## Getting started

Create a local session-signing secret with at least 32 characters:

```powershell
node -e "require('node:fs').writeFileSync('.env.local', 'AUTH_SECRET=' + require('node:crypto').randomBytes(32).toString('base64') + '\n')"
```

Then install dependencies and start the app:

```bash
npm install
npm run dev
```

Demo credentials:

- Email: `admin@test.com`
- Password: `admin123`

The demo credentials are intentionally hardcoded for this exercise and are not
appropriate for production authentication.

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
