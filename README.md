# Vòng quanh Việt Nam

Game bàn cờ lấy cảm hứng từ Monopoly, xây dựng bằng Vue, Express, Prisma và PostgreSQL.

## Chạy local

Yêu cầu Node.js và PostgreSQL đang chạy. Tạo database tên `viet_city_tycoon` trong PostgreSQL trước.

1. Tạo cấu hình backend:

   ```powershell
   cd .\be
   Copy-Item .env.example .env
   ```

   Sửa `be/.env` và thay `YOUR_POSTGRES_PASSWORD` bằng mật khẩu PostgreSQL local của bạn. Không commit file `.env`.

2. Tạo bảng và nạp dữ liệu bàn cờ:

   ```powershell
   npm install
   npm run db:migrate -- --name init
   npm run db:seed
   npm run dev
   ```

3. Mở terminal thứ hai tại thư mục repo:

   ```powershell
   cd .\client
   npm install
   npm run dev
   ```

Vite chuyển tiếp `/api` sang Express ở `http://localhost:3000`. Endpoint `GET /api/board/tiles` đọc dữ liệu từ PostgreSQL qua Prisma.
