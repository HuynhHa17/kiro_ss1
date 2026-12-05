# Execution Plan

Stages run: Workspace Scan → Requirements Analysis → Delivery Planning → Implementation → Build & Verify.

| # | Unit | Scope | Verify |
|---|---|---|---|
| 1 | Define | Requirements + plan docs, repo hygiene | Docs reviewed |
| 2 | Backend API | Products CRUD, images list, orders (atomic stock), status transitions, overview, seed | pytest |
| 3 | Store UI | Home/search/filter, product, cart, checkout, confirmation; header count | Vitest + manual |
| 4 | Admin UI | Products (image picker), orders (status), overview | manual + e2e |
| 5 | Brand & polish | Google Font, light/dark theme tokens, no single-side borders, no console errors | visual check |
| 6 | Tests | Vitest pricing/cart, pytest shipping/stock, Playwright purchase flow | `npm test`, `npm run test:e2e` |

Commit cadence: one commit per unit (`Define:` / `Build:` / `Test:`), no squash.
