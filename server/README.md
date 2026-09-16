# Restaurant Backend API

Backend API cho ứng dụng web nhà hàng Hương Vị, được xây dựng với Node.js, Express và MySQL.

## Cài đặt

1. Cài đặt dependencies:

```bash
npm install
```

2. Cấu hình database:

- Tạo database MySQL tên `restaurant_db`
- Import schema từ `src/config/schema.sql`
- Cập nhật thông tin kết nối trong file `.env`

3. Chạy server:

```bash
# Development
npm run dev

# Production
npm start
```

Server sẽ chạy tại `http://localhost:3001`

## API Endpoints

### Authentication

- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/register` - Đăng ký
- `GET /api/auth/verify` - Xác thực token

### Menu Items

- `GET /api/menu` - Lấy danh sách món ăn
- `GET /api/menu/:id` - Lấy chi tiết món ăn
- `POST /api/menu` - Thêm món ăn mới (Admin)
- `PUT /api/menu/:id` - Cập nhật món ăn (Admin)
- `PATCH /api/menu/:id/status` - Cập nhật trạng thái (Admin)
- `DELETE /api/menu/:id` - Xóa món ăn (Admin)

### Reservations

- `GET /api/reservations` - Lấy danh sách đặt bàn
- `GET /api/reservations/:id` - Lấy chi tiết đặt bàn
- `POST /api/reservations` - Tạo đặt bàn mới
- `PUT /api/reservations/:id` - Cập nhật đặt bàn (Admin)
- `PATCH /api/reservations/:id/status` - Cập nhật trạng thái (Admin)
- `DELETE /api/reservations/:id` - Xóa đặt bàn (Admin)

## Database Schema

### users

- id, email, password, role, created_at, updated_at

### menu_items

- id, name, category, price, description, status, image, featured, rating, created_at, updated_at

### reservations

- id, name, guests, date, time, status, phone, note, created_at, updated_at

## Tech Stack

- Node.js
- Express.js
- MySQL (mysql2)
- JWT Authentication
- bcryptjs (password hashing)
