# Product Web Application

A demo storefront built with Next.js App Router, TypeScript, Redux Toolkit, and
the Fake Store REST API. It includes a hardcoded demo login, protected product
routes, category/search filters, product details, and a shopping cart.

> This is an assessment/demo application, not production authentication. The
> demo credentials and fallback session-signing key are public by design.

## Requirements

- Node.js 20.9 or newer
- npm (the project includes `package-lock.json`)
- Internet access for product data and images from Fake Store API

## Setup

Clone the repository and install dependencies:

```bash
git clone https://github.com/DharaniV2025/ProductWebApplication.git
cd ProductWebApplication
npm install
```

No `.env` file or environment variable is required to run the assessment demo.
An optional `AUTH_SECRET` can override the public demo signing key. If set, use
the same value (at least 32 characters) for every instance of the deployment.
Generate a value with:

```bash
node -p "require('node:crypto').randomBytes(32).toString('base64')"
```

For local use, copy `.env.example` to `.env.local` and set the generated value
as `AUTH_SECRET`. Never commit a private generated secret. For Vercel, add it in
**Project Settings → Environment Variables** and redeploy. Without an override,
the demo fallback keeps login working on a fresh clone or deployment.

## Run the application

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `localhost` is only
reachable from the computer running the server; reviewers on other devices need
the app deployed to a public hosting URL.

To run the production build locally:

```bash
npm run build
npm start
```

## Demo login

- **Email:** `admin@test.com`
- **Password:** `admin123`

The login API checks these hardcoded credentials and sets an HTTP-only session
cookie. Successful login redirects to `/products`. Next.js 16's `src/proxy.ts`
redirects unauthenticated requests for `/products` and its detail routes to
`/login`, and redirects authenticated `/login` requests to `/products`.

There is no user registration, role, device, browser, or location restriction.
The hardcoded credentials are intentionally public for this assessment and
must not be used for a real production account.

## Features and implementation

- **Products:** `/products` fetches the catalog from
  `https://fakestoreapi.com/products`. It includes text search, category
  selection, and loading, error, and empty-result states.
- **Product details:** `/products/[id]` displays product image, name,
  description, price, and rating.
- **Cart:** Redux Toolkit manages cart items, add/increase/decrease, remove, and
  clear actions. Quantity and amount totals are derived from cart items with a
  memoized selector; they are not duplicated in Redux state.
- **Authentication API:** `POST /api/auth/login`, `GET /api/auth/session`, and
  `POST /api/auth/logout`.
- **REST data source:** Fake Store API supplies product data; the app does not
  include a separate product backend.
- **Database:** No database is used or required by this assessment. Credentials
  are hardcoded, and cart state is in Redux in the current browser session.

## Dependencies

Runtime dependencies:

- `next` - App Router, page rendering, and request proxy
- `react`, `react-dom` - UI
- `@reduxjs/toolkit`, `react-redux` - typed application/cart state
- `jose` - signed session tokens

Development dependencies:

- `typescript`, `@types/node`, `@types/react`, `@types/react-dom` - TypeScript
  and type definitions
- `eslint`, `eslint-config-next` - linting

## Project structure

```text
src/
  app/
    api/auth/       Login, session, and logout REST endpoints
    cart/           Cart page
    login/          Login page
    products/       Product listing and [id] detail route
  components/       Shared UI and Redux provider
  features/
    auth/           Authentication slice and state types
    cart/           Cart slice and item types
    products/       Product detail view
  lib/              Auth, product API, and formatting helpers
  store/            Redux store, typed hooks, cart selectors
  types/            Shared Product types
  proxy.ts          Product/login route protection
```

## Validation scripts

```bash
npm run lint
npm run typecheck
npm run build
```
