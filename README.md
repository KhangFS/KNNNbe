### 1. Thông tin cốt lõi của dự án (System Requirements)

* **Mục tiêu:** Website học tập nội bộ (tối ưu cho sinh viên UIT chia sẻ tài liệu và lộ trình), quy mô <100 users, chi phí 0đ.
* **Tech Stack:** Node.js (CommonJS), Express.js.
* **Database:** SQLite (`better-sqlite3` đồng bộ, lưu file cục bộ `database.sqlite`).
* **Architecture:** MVC nguyên thủy, tối giản (YAGNI).
* **Bảo mật & Xác thực:** Sử dụng `express-session` lưu ở memory và `bcrypt` mã hóa mật khẩu. Tuyệt đối KHÔNG dùng JWT.
* **Xử lý File:** Upload ảnh/tài liệu qua client-side (Imgur/Drive). Backend chỉ nhận và lưu chuỗi URL, không xử lý file stream vật lý.

### 2. Báo cáo tiến độ các Module (Milestones)

| **Giai đoạn** | **Tên Module**            | **Trạng thái** | **Chi tiết triển khai**                                                                                                                                                                                                                                       |
| --------------------- | -------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Phase 1**     | **Project Setup & Schema** | ✅ Hoàn thành        | Khởi tạo thư mục. Tạo file `database.js`chứa mã SQL tạo 8 bảng chuẩn YAGNI:`Users`,`Posts`,`Comments`,`Likes`,`Materials`,`Majors`,`Subjects`,`User_Subject_Records`. Đã thiết lập đầy đủ Foreign Keys và `ON DELETE CASCADE`. |
| **Phase 2**     | **Auth Module**            | ✅ Hoàn thành        | Xây dựng API `/auth/register`(bắt lỗi trùng username),`/auth/login`(cấp phát session),`/auth/logout`. Tạo middleware `requireLogin`để chặn request trái phép.                                                                                    |
| **Phase 3**     | **Social & Materials**     | ✅ Hoàn thành        | Viết CRUD API cho `/social/posts`,`/social/comments`, API `/social/likes`(dạng toggle), và `/materials`(lưu Drive URL). Đã nhúng middleware `requireLogin`bảo vệ các route này vào `app.js`.                                                  |
| **Phase 4**     | **Roadmap & CGPA**         | ⏳ Đang chờ          | Viết API cập nhật điểm (`User_Subject_Records`) và truy vấn tính toán Điểm trung bình chung (CGPA) trực tiếp bằng SQL.                                                                                                                               |

### 3. Cấu trúc thư mục hiện tại (Backup Tree)

Nếu bạn mang dự án sang máy khác, hãy đảm bảo khởi tạo lại đúng cấu trúc file và nội dung code tương ứng mà chúng ta đã làm:

**Plaintext**

```
/uit-internal-portal
├── /controllers
│   ├── authController.js
│   ├── socialController.js
│   └── materialController.js
├── /middlewares
│   └── auth.js
├── /routes
│   ├── authRoutes.js
│   ├── socialRoutes.js
│   └── materialRoutes.js
├── app.js
├── database.js
├── package.json
└── (database.sqlite - file tự sinh ra khi chạy)
```

*Các package bắt buộc cần `npm install`: `express`, `express-session`, `better-sqlite3`, `bcrypt`.*
