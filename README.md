# Take Ownership — Refurbished Device Shop

Web shop bán thiết bị tân trang. Backend FastAPI + SQLite, frontend React/Vite/TypeScript.

## Yêu cầu
- Node.js ≥ 18
- Python ≥ 3.11 + [uv](https://docs.astral.sh/uv/)

## Cài đặt

```bash
npm install
```

## Chạy dev

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000

## Reset dữ liệu mẫu

```bash
npm run seed
```

Load lại 10 sản phẩm mẫu, xóa hết đơn hàng cũ.

## Chạy tests

```bash
npm test
```

Chạy Vitest (frontend) + pytest (backend).

## Tech stack

| Layer | Công nghệ |
|---|---|
| Backend | Python, FastAPI, SQLAlchemy Core, SQLite |
| Frontend | React 19, Vite, TypeScript |
| State | Zustand (cart) |
| Test | Vitest + pytest |

## Tính năng

**Store (khách):** xem sản phẩm, search/filter, giỏ hàng, checkout, xem đơn.

**Admin:** quản lý sản phẩm, đơn hàng (New→Shipping→Completed/Cancelled), overview doanh thu + cảnh báo kho thấp.
