# Roadmap

## Phase 1 — Backend core
- [ ] FastAPI app + SQLAlchemy models (Product, Order, OrderItem)
- [ ] SQLite database init
- [ ] Seed script: 10 sản phẩm mẫu từ `seed/`
- [ ] API: GET /products, GET /products/:id
- [ ] API: POST /orders, GET /orders, PATCH /orders/:id/status

## Phase 2 — Frontend Store
- [ ] Home: grid sản phẩm, search theo tên, filter category/grade
- [ ] Product detail: ảnh, giá, grade, battery bar, số tồn, nút add to cart
- [ ] Cart: thay số lượng, xóa, subtotal + shipping + total
- [ ] Checkout: form (tên, SĐT, email, địa chỉ) → confirmation + order code

## Phase 3 — Frontend Admin
- [ ] Products: bảng, thêm/sửa sản phẩm
- [ ] Orders: danh sách, đổi trạng thái (New→Shipping→Completed/Cancelled)
- [ ] Overview: doanh thu, số đơn, cảnh báo tồn kho ≤ 3

## Phase 4 — Chất lượng
- [ ] Vitest: unit test shipping, stock logic
- [ ] pytest: backend API tests
- [ ] Không có lỗi console
- [ ] Giao diện theo brand (font Google, light/dark)
- [ ] `npm test` pass toàn bộ
