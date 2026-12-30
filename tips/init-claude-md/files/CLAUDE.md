# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- Run all tests: `npm test` (runs `node --test`, which picks up `test/*.test.mjs`). Node 22. There are no dependencies to install and no build or lint step configured.
- Run one test file: `node --test test/cart.test.mjs`
- Run one test by name: `node --test --test-name-pattern="free shipping over the threshold"`

## Architecture

A small shop backend in plain ES modules (`"type": "module"`) with no framework and no external services. All state lives in memory in a single singleton, `db` in `src/store.mjs` (maps for sessions, orders and access). Code that reads or writes state goes through `db`. Tests call `db.reset()` in `beforeEach` to isolate state.

- **Money** is integer cents everywhere. `catalog.mjs` holds the prices. `cart.mjs` `priceCart(items, codes)` runs the pricing pipeline in this order: validate items, compute subtotal, pick shipping (`0` at or above `FREE_SHIPPING_OVER`, otherwise `SHIPPING`), apply coupons in the order given, then total = discounted amount + shipping. Coupon types are `percent`, `fixed` and `shipping`. An unknown SKU, bad quantity or unknown coupon throws.
- **Tax** (`tax.mjs`) takes decimal rates such as `0.0875`. `taxFor` floors fractional cents (see known issues).
- **Auth** (`auth.mjs`) resolves a token to a `{ userId, role }` session in `db.sessions`. `role` is `customer` or `admin`.
- **Webhooks** (`webhook.mjs`) sign and verify `t=<ts>,v1=<hmac>` headers, where the HMAC-SHA256 covers `${t}.${payload}`. `handleEvent` grants access on `checkout.completed` via `db.grantAccess(userId, plan)` and returns `"ignored"` for other event types. `verifySignature` accepts a `now` argument but does not yet check the timestamp against it, so there is no replay window.
- **Mailer** (`mailer.mjs`) builds unsubscribe links with an HMAC keyed by `LINK_SECRET`, and lowercases the email before signing. The secret is read once when the module loads, so it must be in the environment before the process starts. Setting it later has no effect.
- **Secrets** come from the environment; see README.md.

## Known issues (as of the current commit)

- `test/tax.test.mjs` "tax rounds to the nearest cent" fails. `taxFor(1000, 0.0875)` returns 87 because of `Math.floor`, while the test and the comment expect 88 from rounding. Decide which behavior is intended before changing either side.
- `test/mailer.test.mjs` is `test.skip` because `LINK_SECRET` is not set on dev machines. Set it in the environment to enable the test.
- `auth.mjs` ownership checks are broken. `getOrder` returns any order with a truthy `userId` to any session, not just its owner, and dereferences `session.role` without a null check, so an unknown token throws a TypeError. `listOrders` returns every order to any authenticated session.
