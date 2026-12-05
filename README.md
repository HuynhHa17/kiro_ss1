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

## Tài khoản & phân quyền

| Role | Làm được gì |
|---|---|
| **Guest** (chưa đăng nhập) | Xem sản phẩm, giỏ hàng, đặt hàng không cần tài khoản, xem đơn bằng mã đơn |
| **User** (đăng ký tại `/register`) | Như guest, cộng thêm: đơn gắn vào tài khoản, trang **My orders** theo dõi trạng thái, checkout tự điền tên/email |
| **Admin** | Quản lý sản phẩm, đơn hàng, overview |

Admin đầu tiên được tạo khi server khởi động (nếu chưa có admin), lấy từ biến môi trường:

```bash
ADMIN_EMAIL=you@shop.vn ADMIN_PASSWORD='mật-khẩu-mạnh' npm run dev
```

Nếu không đặt, dev dùng `admin@takeownership.vn` / `admin12345` và in cảnh báo. **Đổi trước khi deploy.**

### Bảo mật

- Mật khẩu băm bằng scrypt (salt riêng từng tài khoản), không lưu plaintext.
- Session: token ngẫu nhiên trong cookie `HttpOnly`, `SameSite=Lax`; DB chỉ lưu SHA-256 của token, đăng xuất là thu hồi ngay.
- Mọi API quản trị kiểm tra role ở server (`401` khi chưa đăng nhập, `403` khi sai role). Giao diện ẩn link chỉ để gọn, không phải lớp bảo vệ.
- Chặn ghi cross-site: request ghi có `Origin` lạ bị từ chối (`403`).
- Giới hạn đăng nhập sai: 5 lần / 15 phút theo IP + email (`429`).
- Đơn của user chỉ chủ đơn và admin xem được; mã đơn sinh bằng `secrets`.
- Header bảo mật: `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Cache-Control: no-store` cho API.
- Font tự host, không gọi bên thứ ba.

Biến môi trường khi deploy: `COOKIE_SECURE=1` (bắt buộc khi chạy HTTPS), `ALLOWED_ORIGINS` (danh sách origin được gọi API, phân tách bằng dấu phẩy).

## Reset dữ liệu mẫu

```bash
npm run seed
```

Load lại 10 sản phẩm mẫu, xóa hết đơn hàng cũ. Tài khoản được giữ lại.

## Chạy tests

```bash
npm test
```

Chạy Vitest (frontend) + pytest (backend). E2E: `npm run test:e2e` (Playwright, dùng DB và port riêng).

## Tech stack

| Layer | Công nghệ |
|---|---|
| Backend | Python, FastAPI, SQLAlchemy Core, SQLite |
| Frontend | React 19, Vite, TypeScript |
| State | Zustand (cart) |
| Test | Vitest + pytest |

## Tính năng

**Store (khách):** xem sản phẩm, search/filter, giỏ hàng, checkout, xem đơn.

**Tài khoản:** đăng ký / đăng nhập, My orders với tiến trình đơn (Placed → On the way → Delivered).

**Admin:** quản lý sản phẩm, đơn hàng (New→Shipping→Completed/Cancelled), overview doanh thu + cảnh báo kho thấp.
