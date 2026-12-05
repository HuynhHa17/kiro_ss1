# Workspace Scan

- **Type:** Greenfield (no prior commits; scaffold only).
- **Layout:** `backend/` (FastAPI + SQLAlchemy Core + SQLite, managed by `uv`), `frontend/` (React + Vite + TS, npm workspace), `seed/` (seed-products.json, images/), `e2e/` (Playwright).
- **Root scripts:** `install`, `dev`, `seed`, `test` (package.json).
- **Skipped stages (exam rule):** Codebase Analysis (greenfield), User Stories, NFR, Infrastructure Design.
