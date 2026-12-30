# Product Storefront Assessment

A small, responsive storefront built to demonstrate the assessment requirements: hardcoded demo login, Next.js route protection, REST-based product browsing, and a Redux Toolkit shopping cart.

## Contents

- [Features](#features)
- [Technology](#technology)
- [Project structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Clone and install](#clone-and-install)
- [Environment configuration](#environment-configuration)
- [Run locally](#run-locally)
- [Authentication and route protection](#authentication-and-route-protection)
- [Products and REST APIs](#products-and-rest-apis)
- [Shopping cart](#shopping-cart)
- [Test the application](#test-the-application)
- [Production build](#production-build)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

## Features

- Login with the assessment credentials; invalid credentials show an error.
- Redirects to `/products` after a successful login.
- Protects `/products` and `/products/[id]`; unauthenticated visitors are redirected to `/login`.
- Redirects authenticated visitors from `/login` to `/products`.
- Product listing with image, name, price, category selection, and search.
- Product details with image, name, description, price, and rating.
- Loading, error, and no-results states for product requests and searches.
- Cart actions: add a product, increase/decrease its quantity, remove a product, and clear the cart.
- Cart item count is hidden when the cart is empty. Quantity and amount totals are calculated from cart items, not duplicated in Redux state.

## Technology

- Next.js 16 App Router and `proxy.ts` for request-time route checks.
- TypeScript and React 19.
- Redux Toolkit and React Redux for client-side authentication display state and cart state.
- `jose` for signed session tokens.
- Fake Store API for product data.
- ESLint for linting.

There is no database or separate backend server. Login credentials are hardcoded for this assessment, product data comes from Fake Store API, and cart contents live in Redux in the current browser session (they are not persisted after a full reload).

## Project structure

```text
ProductWebApplication/
|-- .env.example                       Optional environment-variable template
|-- .gitignore                         Excludes local environment/build files
|-- AGENTS.md                          Repository-specific Next.js guidance
|-- eslint.config.mjs                  ESLint configuration
|-- next.config.ts                     Next.js configuration
|-- package.json                       Dependencies and npm scripts
|-- package-lock.json                  Reproducible npm dependency lock
|-- README.md                          Setup, usage, API, testing, deployment
|-- tsconfig.json                      TypeScript configuration
|-- public/                            Static files
|   |-- file.svg
|   |-- globe.svg
|   |-- next.svg
|   |-- vercel.svg
|   `-- window.svg
`-- src/
    |-- proxy.ts                       Protects product routes and login route
    |-- app/
    |   |-- favicon.ico                Browser tab icon
    |   |-- globals.css                Global styles and responsive layout
    |   |-- layout.tsx                 Root layout and Redux provider
    |   |-- page.tsx                   Sends the root route to /products
    |   |-- page.module.css            Root-page styles
    |   |-- login/
    |   |   `-- page.tsx               Login form and redirect behavior
    |   |-- products/
    |   |   |-- page.tsx               Product listing, search, categories
    |   |   `-- [id]/
    |   |       `-- page.tsx           Dynamic product details route
    |   |-- cart/
    |   |   `-- page.tsx               Cart view and totals
    |   `-- api/
    |       `-- auth/
    |           |-- login/route.ts     Validates credentials and sets session cookie
    |           |-- session/route.ts   Reports the current session
    |           `-- logout/route.ts    Clears the session cookie
    |-- components/
    |   |-- AuthBootstrap.tsx          Initializes client auth display state
    |   |-- ProductCard.tsx            Product card used by the listing
    |   |-- ProductCartControl.tsx     Add/quantity controls
    |   |-- SiteHeader.tsx             Navigation and conditional cart count
    |   `-- StoreProvider.tsx           Creates and provides the Redux store
    |-- features/
    |   |-- auth/authSlice.ts          Typed client-side authentication state
    |   |-- cart/cartSlice.ts          Cart reducers and cart item state
    |   `-- products/ProductDetails.tsx Product details and cart action
    |-- lib/
    |   |-- auth.ts                    Session signing and verification helpers
    |   |-- formatPrice.ts             Currency formatting
    |   `-- productsApi.ts             Fake Store API requests and validation
    |-- store/
    |   |-- cartSelectors.ts           Derived cart item/quantity/amount totals
    |   |-- hooks.ts                   Typed Redux hooks
    |   `-- store.ts                   Redux store and state types
    `-- types/
        `-- product.ts                 Product and cart TypeScript types
```

## Prerequisites

- Git.
- Node.js **20.9.0 or later**. Check with `node --version`.
- npm **10 or later**. Check with `npm --version`. npm 11 was used for the clean-install verification.
- Internet access while installing dependencies and loading products from Fake Store API.

Use a current supported Node.js LTS release where possible.

## Clone and install

In PowerShell, run:

```powershell
git clone https://github.com/DharaniV2025/ProductWebApplication.git
Set-Location ProductWebApplication
npm ci
```

`npm ci` installs the exact dependency versions from `package-lock.json`. Do not commit `node_modules`, `.next`, or `.env.local`.

## Environment configuration

No environment variable is required to install, build, or run the assessment app. The project has a stable demo signing-key fallback so a fresh clone works without machine-specific configuration.

| Variable | Required | Purpose |
| --- | --- | --- |
| `AUTH_SECRET` | No | Optional private HMAC signing key for session cookies. If supplied, it must be at least 32 characters and must be identical across all instances of a deployment. If absent, the app uses a public, assessment-only fallback key. |

For the simplest local setup, do not create an env file. To use a private local key instead, copy the template and set a random value of at least 32 characters:

```powershell
Copy-Item .env.example .env.local
```

Edit `.env.local`, uncomment `AUTH_SECRET=`, and set its value. For example, generate a value with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Keep the generated value private and use the same value for every application instance. `.env.local` is ignored by Git. Restart the development server after changing it. The optional override is not necessary for a clean local run.

**Security note:** the hardcoded credentials and fallback signing key are public demo values, not production authentication. Anyone with access to this source can reproduce the fallback key. For a real deployment, configure a private `AUTH_SECRET`; this assessment does not implement user accounts or production-grade identity management.

## Run locally

Start the development server:

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The root route redirects to the protected products route, which sends a signed-out visitor to `/login`.

To use another port if 3000 is already occupied:

```powershell
npm run dev -- --port 3001
```

Then open `http://localhost:3001`.

### Login

Use these exact assessment credentials:

- **Email:** `admin@test.com`
- **Password:** `admin123`

Correct credentials set an HttpOnly session cookie and redirect to `/products`. Incorrect credentials keep the visitor on the login page and display an error. There is no registration flow.

## Authentication and route protection

1. `POST /api/auth/login` checks the hardcoded credentials and signs an eight-hour HS256 token.
2. The token is stored in an HttpOnly, SameSite=Lax cookie; production cookies are marked Secure.
3. `src/proxy.ts` is the Next.js 16 request interception convention (the successor to the older `middleware.ts` filename). It verifies the cookie for `/products` and `/products/:path*` and redirects unauthenticated requests to `/login`.
4. The same proxy redirects authenticated visitors away from `/login` to `/products`.
5. `POST /api/auth/logout` clears the session cookie.
6. The login page also checks the current session so it can redirect an already-authenticated visitor.

The app does not restrict users by device, browser, IP address, or location. Each browser/device must log in to receive its own session cookie.

## Products and REST APIs

The listing and details pages request product data from Fake Store API. The browser therefore needs network access to `fakestoreapi.com`.

| Method and URL | Purpose |
| --- | --- |
| `GET https://fakestoreapi.com/products` | Fetch the products for the listing, search, and category filters. |
| `GET https://fakestoreapi.com/products/{id}` | Fetch one product for `/products/[id]`. |
| `POST /api/auth/login` | Body: `{"email":"admin@test.com","password":"admin123"}`. Checks credentials and sets the session cookie. Invalid credentials return HTTP 401 with a JSON error. |
| `GET /api/auth/session` | Returns whether the current request has a valid session and the demo email when authenticated. |
| `POST /api/auth/logout` | Clears the session cookie. |

The auth endpoints are Next.js Route Handlers in this repository; they do not connect to a database. Product requests are made directly to Fake Store API; the project does not provide a product API proxy.

The listing supports free-text search and category selection. Selecting a category displays products in that category; clearing the selection returns to all categories. Product cards link to the dynamic details page.

## Shopping cart

The Redux Toolkit `cart` slice stores each product and its quantity. It supports:

- Add an item; adding the same product again increases its quantity.
- Increase or decrease an item's quantity; decreasing the last unit removes it.
- Remove an item directly.
- Clear the entire cart.

`selectCartTotals` derives total quantity and total amount from cart items; these totals are not stored as duplicate Redux state. The cart page displays each item, quantity controls, removal, clear-cart action, and the derived totals. Cart state is in memory and resets after a full page reload.

## Test the application

Run the static checks and production build:

```powershell
npm run lint
npm run typecheck
npm run build
```

There is no separate automated test-runner script in this assessment. After starting the app with `npm run dev`, verify the complete user flow in a fresh private/incognito browser window:

1. Open `/products` directly. Expect a redirect to `/login`.
2. Submit an incorrect email or password. Expect an inline login error and no access to products.
3. Sign in with `admin@test.com` and `admin123`. Expect a redirect to `/products` and a loaded product listing.
4. Visit `/login` while signed in. Expect a redirect back to `/products`.
5. Search for a matching product name; then enter a search with no matches. Expect filtered results and an empty-results message respectively.
6. Select a category and confirm only products in that category are shown. Clear the category and confirm the full listing returns.
7. Open a product. Confirm its image, name, description, price, and rating appear.
8. Add a product to the cart. Confirm the cart icon shows a count only when the cart has items.
9. Increase and decrease quantity. Confirm the item quantity, total quantity, and total amount update; decreasing the final unit removes the item.
10. Add another product, remove an item, and use clear cart. Confirm the cart and derived totals update correctly, including the empty-cart state.
11. Sign out and open `/products` directly again. Expect a redirect to `/login`.

For an end-to-end check against the production server, build with `npm run build`, start it with `npm run start`, and repeat the browser checklist. The production server listens on port 3000 by default; in PowerShell, choose another port with `$env:PORT=3001; npm run start`.

## Production build

```powershell
npm run build
npm run start
```

Open [http://localhost:3000](http://localhost:3000). `npm run start` requires a successful production build first.

## Deployment

The GitHub repository contains source code; GitHub does not itself host this Next.js website. No public deployment URL is configured by this repository, so a public URL must be created by deploying it to a Next.js hosting provider before external reviewers can visit it.

For Vercel:

1. Sign in to Vercel and choose **Add New → Project**.
2. Import `DharaniV2025/ProductWebApplication` from GitHub.
3. Keep the repository root as the project root and allow Vercel to detect Next.js. Use `npm ci` for install and `npm run build` for the build command.
4. No environment variable is required for the assessment demo. For a private signing key, add `AUTH_SECRET` in the Vercel project's environment-variable settings. Use a generated value of at least 32 characters, apply it to every environment/instance that needs to share sessions, and redeploy after changing it.
5. Deploy, open the deployment URL, and verify login, direct protected-route redirects, products, details, and cart actions using the test checklist above.

The production host must provide Node.js 20.9.0 or later and allow outbound requests to `fakestoreapi.com`. Do not share the local `localhost` URL with external reviewers; share the host's public deployment URL. This repository's code and local tests do not by themselves prove that a separate hosting account or deployment is configured.

## Troubleshooting

| Problem | What to check |
| --- | --- |
| `npm ci` reports an engine/version error | Confirm `node --version` is 20.9.0 or later and `npm --version` is 10 or later, then run `npm ci` from the repository root. |
| `npm ci` prints `ERESOLVE overriding peer dependency` warnings | The current Next.js ESLint plugins declare peer ranges through ESLint 9 while this project pins ESLint 10. In the verified install these warnings were non-fatal: `npm ci` completed with exit code 0 and reported no vulnerabilities, and `npm run lint` passed. |
| Port 3000 is already in use | Run `npm run dev -- --port 3001`, then open `http://localhost:3001`. For production, run `$env:PORT=3001; npm run start` in PowerShell. |
| `/products` redirects to `/login` | This is expected when signed out. Log in with the assessment credentials. If already logged in, clear the site's cookies and sign in again. |
| Login says the server is misconfigured | If you set `AUTH_SECRET`, ensure it has at least 32 characters. Remove the override to use the local demo fallback, or replace it with a generated value and restart/redeploy. |
| Products are blank, unavailable, or show an error | Confirm the browser and host have internet access and can reach `https://fakestoreapi.com/products`. The listing has loading/error states; product data is not bundled locally. |
| A product detail route reports an error | Check that the product ID exists in Fake Store API and that the API is reachable. |
| `npm run typecheck` fails before a build | Run it from the repository root with the supported Node.js version and installed dependencies (`npm ci`). This project intentionally uses React's `ReactNode` type for the root layout so a prior Next.js build is not required to generate route types. |
| A reviewer cannot open the site | A GitHub repository is not a hosted website. Deploy the project and share the public hosting URL; a local `localhost` address is only reachable from the developer's own machine. |
