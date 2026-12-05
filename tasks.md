# Tasks

## Đang làm
- [ ] Chạy `npm run seed` để load 10 sản phẩm mẫu
- [ ] Chạy `npm run dev` kiểm tra backend + frontend khởi động được

## Backend
- [ ] Kiểm tra models: Product (name, price, grade, battery, stock, category, image)
- [ ] Kiểm tra models: Order, OrderItem
- [ ] API POST /orders: tạo đơn, trừ stock
- [ ] API PATCH /orders/:id/status: Cancelled → hoàn stock
- [ ] pytest backend/tests pass

## Frontend — Store
- [ ] Home page: grid + search + filter hoạt động
- [ ] Product page: hiện đủ thông tin, add to cart
- [ ] Cart: badge header luôn hiện số item
- [ ] Checkout form: validate required fields → order code

## Frontend — Admin
- [ ] /admin/products: thêm sản phẩm mới
- [ ] /admin/orders: đổi trạng thái đơn
- [ ] /admin/overview: doanh thu + cảnh báo stock

## Kiểm tra cuối
- [ ] `npm run seed` reset sạch
- [ ] Mua end-to-end không lỗi
- [ ] `npm test` xanh hết
- [ ] Không có lỗi console
- [ ] Light mode + Dark mode đúng brand
