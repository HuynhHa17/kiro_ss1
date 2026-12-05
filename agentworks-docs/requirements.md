# Requirements (Lean)

Local web shop for refurbished devices: **Store** (customers) + **Admin** (owner).

## Functional
| ID | Area | Requirement |
|---|---|---|
| FR-1 | Home | Product grid; search by name; filter by category and grade; battery %; "Sold out" badge when stock = 0 |
| FR-2 | Product | Photo, description, price, grade + meaning, battery bar, stock count, add-to-cart (blocked over stock) |
| FR-3 | Cart | Change qty, remove, subtotal + shipping + total; item count always in header |
| FR-4 | Checkout | Name, phone, email, address — all required; confirmation page shows order code |
| FR-5 | Admin Products | Table; add/edit; photo chosen from files in `seed/images/` (optional) |
| FR-6 | Admin Orders | Order detail; status New → Shipping → Completed / Cancelled; Cancelled restores stock |
| FR-7 | Admin Overview | Revenue (excl. cancelled), order count, low-stock devices (stock ≤ 3) |

## Business rules
- Shipping: flat 30,000 VND per order.
- Placing an order decrements stock atomically; order rejected if any line exceeds stock.
- Status transitions: New → Shipping | Cancelled; Shipping → Completed | Cancelled; Completed/Cancelled are final.

## Success criteria (priority 1, 3, 4, 5)
1. `npm install` → `npm run dev` → home shows 10 seed products
2. Search + filter work
3. End-to-end purchase; stock decreases; order visible in admin
4. `npm run seed` resets data
5. Admin add/edit reflects in store immediately
6. Data persists across restart (SQLite file)
7. `npm test` passes, includes shipping + stock tests, no console errors
8. Brand: Google Font; light bg `#F0F4F5` / white cards; dark bg `#04232E` / black cards; no single-side borders

## Tech constraints
Python + FastAPI + SQLAlchemy Core (no raw SQL) + SQLite · React + Vite + TS · Vitest + pytest + Playwright.
