# Product Web Application

A demo storefront built with Next.js App Router, TypeScript, Redux Toolkit, and
the Fake Store REST API. It includes the hardcoded assessment login, protected
product routes, category and text filters, product details, and a shopping cart.

> This is an assessment/demo application, not production authentication. The
> demo credentials and fallback session-signing key are public by design.

## Prerequisites

- Node.js 20.9 or newer (required by Next.js 16)
- npm
- Internet access for product data and images from the Fake Store API

## Clone and install

```bash
git clone https://github.com/DharaniV2025/ProductWebApplication.git
cd ProductWebApplication
npm ci
```

`npm ci` installs the exact dependency versions from `package-lock.json`. No
database, `.env` file, local configuration file, or account registration is
needed for the assessment demo.

## Environment variables

There are no required environment variables. Authentication uses the hardcoded
demo credentials below and a public demo signing key so a fresh clone or
deployment does not fail due to missing secrets.

| Variable | Required | Purpose |
| --- | --- | --- |
| `AUTH_SECRET` | No | Optional override for signing session JWTs. If supplied, it must be at least 32 characters and must be identical across every instance of the same deployment. If unset, the assessment demo key is used. |

`.env.example` documents this optional override. To use a private deployment
secret, generate one with:

```bash
node -p "require('node:crypto').randomBytes(32).toString('base64')"
```

For local development, copy `.env.example` to `.env.local` and replace the
commented `AUTH_SECRET` example with the generated value. In PowerShell:

```powershell
Copy-Item .env.example .env.local
```

For macOS/Linux:

```bash
cp .env.example .env.local
```

For Vercel, add the same value as an environment variable named `AUTH_SECRET`
in **Project Settings → Environment Variables**, then redeploy. Never commit a
private generated secret. The optional override is not needed for reviewers to
clone and run this assessment project.

## Run locally

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To run the optimized
production version locally:

```bash
npm run build
npm start
```

`localhost` is only accessible from the computer running the server. To let
reviewers open the site directly from other devices, deploy the app to a public
Next.js-compatible host and share that public URL. The app has no IP, device,
browser, or location restrictions.

## Demo login and authentication

- **Email:** `admin@test.com`
- **Password:** `admin123`

The login page posts to `POST /api/auth/login`. Correct credentials create an
HTTP-only session cookie and redirect to `/products`; incorrect credentials
return an error without creating a session. `GET /api/auth/session` checks the
current session and `POST /api/auth/logout` clears it.

Next.js 16 uses `src/proxy.ts` to protect `/products` and `/products/[id]`.
Unauthenticated visitors are redirected to `/login`; authenticated visitors to
`/login` are redirected to `/products`. Login works in a fresh browser because
the session is stored in a browser cookie, not tied to a user device, IP, or
location.

This demo has no user database or registration flow. Credentials are
intentionally hardcoded for the assessment. The public fallback signing key is
not suitable for real user data or production authentication; set a private
`AUTH_SECRET` when using the app beyond the assessment.

## Assessment features

- **Product listing (`/products`):** loads product image, name, and price from
  `https://fakestoreapi.com/products`; supports text search and category
  selection; displays loading, error, and empty-result states.
- **Product details (`/products/[id]`):** displays image, name, description,
  price, rating, and cart action.
- **Cart (`/cart`):** Redux Toolkit supports add, increase/decrease quantity,
  remove, and clear. Total quantity and amount are derived from cart items with
  selectors, not duplicated in Redux state.
- **REST API:** product data comes from Fake Store API. Authentication routes
  are implemented as Next.js route handlers. There is no separate backend
  server or database in this assessment.
- **Cart persistence:** cart data is Redux state in the browser session; it is
  not stored in a database.

## Dependencies

Runtime dependencies:

- `next` - App Router, route handlers, and request proxy
- `react`, `react-dom` - UI rendering
- `@reduxjs/toolkit`, `react-redux` - Redux state and React bindings
- `jose` - signed authentication session tokens

Development dependencies:

- `typescript`, `@types/node`, `@types/react`, `@types/react-dom` - TypeScript
  and type definitions
- `eslint`, `eslint-config-next` - linting

The exact versions are recorded in `package.json` and `package-lock.json`.

## Project structure

```text
src/
  app/
    api/auth/       Login, session, and logout route handlers
    cart/           Cart page
    login/          Login page
    products/       Product listing and [id] detail route
  components/       Shared UI and Redux provider
  features/
    auth/           Authentication slice and state types
    cart/           Cart slice and item types
    products/       Product detail view
  lib/              Auth, product API, and formatting helpers
  store/            Redux store, typed hooks, and cart selectors
  types/            Shared Product types
  proxy.ts          Product/login route protection
```

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```
