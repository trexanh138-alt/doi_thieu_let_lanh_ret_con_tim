# Shop Sơn – đời thiếu lét lạnh rét con tim

Đồ án xây dựng ứng dụng bán sơn trên điện thoại bằng React Native (Expo) kết hợp máy chủ Node.js/Express và MongoDB. Người dùng có thể xem danh sách sơn, tìm kiếm, lọc theo loại sơn, chọn màu và dung tích, thêm vào giỏ hàng, đặt hàng theo tồn kho thực tế, xem lịch sử mua hàng và đánh giá sản phẩm; quản trị viên (Admin) quản lý danh sách sơn (thêm, sửa, xóa, cập nhật giá và tồn kho) và kiểm duyệt bình luận.

**Người thực hiện:** *Hoàng Thị Gia Nhi, Nguyễn Thị Mỹ Linh*

## Công nghệ sử dụng

- **Giao diện:** React Native (Expo, Expo Router)
- **Máy chủ:** Node.js, Express
- **Cơ sở dữ liệu:** MongoDB Compass (Mongoose)

## Chức năng chính gồm có:
### Khách hàng
- Xem danh sách sơn có phân trang, tìm kiếm theo từ khóa và lọc theo danh mục (Sơn Nội Thất, Sơn Ngoại Thất, Sơn Lót, Sơn Chống Thấm, Sơn Gỗ & Sắt, Phụ Kiện Sơn)
- Xem chi tiết sản phẩm: màu sắc, dung tích (1L, 5L, 18L), mức độ phủ, số lượng tồn kho thực tế (tự động cập nhật khi quay lại màn hình chính và báo `Hết hàng` khi tồn kho về 0)
- Quản lý giỏ hàng (thêm, xóa, tăng/giảm hoặc nhập số lượng trực tiếp) và đặt hàng (tự động kiểm tra và trừ tồn kho bằng `$gte` & `$inc` trên MongoDB)
- Đăng ký, đăng nhập, cập nhật thông tin cá nhân, đổi ảnh đại diện
- Xem lịch sử đơn hàng đã mua (`/orders`)
- Gửi, sửa và xóa đánh giá/bình luận theo từng sản phẩm
### Admin
- Thêm, sửa, xóa sản phẩm sơn (hỗ trợ tải ảnh lên thư mục `uploads/`)
- Cập nhật giá tiền (`price`) và số lượng tồn kho (`stock`) cho từng sản phẩm
- Quản lý sản phẩm thông qua middleware xác thực quyền `admin`
## Cấu trúc thư mục
```
backend/   # Máy chủ Node.js + Express (server.js, models/, uploads/, seedPaints.js)
myapp/     # Ứng dụng Expo (src/app/(tabs)/index.jsx, cart.jsx, orders.jsx, add-paints.jsx, auth.tsx, data.js, son_1.png ...)
```
## Hướng dẫn chạy
1. **Máy chủ**
   - Tạo file `backend/.env`:
     ```
     ADMIN_EMAILS=chinho@gmail.com
     ```
   - Cài thư viện và khởi chạy:
     ```bash
     cd backend
     npm install
     node server.js
     ```
   - Máy chủ chạy tại cổng 3000 (0.0.0.0) và tự động tạo thư mục `uploads/` để lưu ảnh nếu chưa có.
   - (Tùy chọn) Nạp dữ liệu sơn mẫu: `node seedPaints.js`
2. **Ứng dụng**
   - Cập nhật địa chỉ IP máy đang chạy backend trong các file gọi API, sau đó chạy:
     ```bash
     cd myapp
     npm install
     npx expo start
     ```
   - Mở ứng dụng bằng Expo Go trên điện thoại (đảm bảo điện thoại và máy tính đang chung một mạng Wi-Fi).
   - quét mã qr
3. **Tài khoản**
   - Tài khoản đăng ký trực tiếp trên ứng dụng mặc định có quyền khách hàng (customer).
   - Để cấp quyền admin: thêm email vào biến môi trường `ADMIN_EMAILS` trong `backend/.env` (mặc định là `chinho@gmail.com`). Đăng ký hoặc đăng nhập lại bằng email đó, hệ thống sẽ tự động gán role `admin`.

## API chính

### Sản phẩm (Sơn)

- `GET /api/paints` — Lấy danh sách sơn
- `POST /api/paints` — Thêm sản phẩm sơn mới (Admin, có upload ảnh)
- `PATCH /api/paints/:id` — Cập nhật thông tin, giá và tồn kho (Admin)
- `DELETE /api/paints/:id` — Xóa sản phẩm sơn (Admin)

### Đơn hàng

- `POST /api/orders` — Tạo đơn hàng mới và trừ tồn kho
- `GET /api/orders/my-orders` — Lấy lịch sử đơn hàng của tài khoản đang đăng nhập

### Đánh giá & Bình luận

- `GET /api/reviews/paint/:paintId` — Lấy danh sách đánh giá theo sản phẩm
- `POST /api/reviews` — Gửi đánh giá mới
- `PATCH /api/reviews/:id` — Sửa đánh giá của chính mình
- `DELETE /api/reviews/:id` — Xóa đánh giá của chính mình

### Tài khoản

- `POST /api/auth/register` — Đăng ký tài khoản
- `POST /api/auth/login` — Đăng nhập
- `GET /api/auth/me` — Xem thông tin tài khoản hiện tại
- `PATCH /api/auth/me` — Cập nhật thông tin tài khoản
- `PATCH /api/auth/me/avatar` — Cập nhật ảnh đại diện
### một số hình ảnh về app
### trang chủ
<img width="303" height="689" alt="image" src="https://github.com/user-attachments/assets/4ddae57f-5475-4504-b191-fb8e62304218" />

### tài khoản

<img width="848" height="1931" alt="image" src="https://github.com/user-attachments/assets/6894fff1-2081-4ad9-af01-7b56821a98ef" />

### giỏ hàng

<img width="848" height="1931" alt="image" src="https://github.com/user-attachments/assets/a6cdf19a-50de-4338-ae66-944867860e83" />

