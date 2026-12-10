# Hoa Phủ Hotel

Trang chủ công khai dùng bản website tĩnh sáu ngôn ngữ trong `public/网站预览/`. Tài nguyên nằm trong `public/网站/`. Trang Đặt phòng dùng ezBe, mã khách sạn `KG708B`.

```sh
npm ci
npm run build
npm run preview
```

Thư mục xuất bản là `dist/`. Trang quản trị mở tại `admin.html#/admin` với cấu hình Supabase hiện có của ứng dụng React. Biểu mẫu liên hệ trên website tĩnh dùng khóa công khai và URL Supabase trong `public/网站/static/hotel/contact-config.js`.

## V2 full-stack

Xem [cấu hình Supabase, vận hành và giới hạn](V2.md). V2 giữ bản Luxury Editorial và mặc định không nhận đơn thật khi chưa cấu hình môi trường.
