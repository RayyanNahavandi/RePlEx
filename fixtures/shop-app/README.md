# shop-app

A small online shop backend. Prices are whole cents. No external services: the data layer is in memory.

- `src/catalog.mjs` products and prices
- `src/cart.mjs` cart pricing, coupons and shipping
- `src/tax.mjs` sales tax
- `src/auth.mjs` sessions and order access
- `src/webhook.mjs` signed payment webhooks
- `src/mailer.mjs` signed unsubscribe links
- `src/store.mjs` in-memory data

Run the tests with `npm test`. Secrets come from the environment. For local dev they live in `.env.local`, which is never committed.
