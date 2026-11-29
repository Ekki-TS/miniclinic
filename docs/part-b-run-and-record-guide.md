# HƯỚNG DẪN CHẠY DỰ ÁN VÀ QUAY VIDEO DEMO PHẦN B – MINICLINIC

## 1. Chuẩn bị môi trường (PHP 8+ & MySQL 8.0)

Bạn có thể chạy bằng **PHP CLI + MySQL 8.0** (đã cài trên máy) hoặc **XAMPP**:

### Cách A: Dùng PHP 8.3 + MySQL 8.0 có sẵn
1. Kiểm tra PHP trong terminal mới:
   ```powershell
   php -v
   php -m
   ```
   Đảm bảo các extension `pdo_mysql`, `fileinfo`, `mbstring` đã được bật trong `php.ini`.
2. Đảm bảo dịch vụ `MySQL80` đang chạy (`services.msc` → `MySQL80` = Running).

### Cách B: Dùng XAMPP (nếu muốn chạy qua Apache)
1. Cài XAMPP (PHP 8.2+), mở **XAMPP Control Panel**, bật **Apache** và **MySQL**.
2. Copy hoặc trỏ thư mục `miniclinic` vào `C:\xampp\htdocs\miniclinic`.

---

## 2. Cấu hình Database và Import dữ liệu

1. Tạo/kiểm tra file `config/db.local.php` (copy từ `config/db.local.php.example`) và điền đúng mật khẩu MySQL trên máy của bạn:
   ```php
   <?php
   return [
       'host' => '127.0.0.1',
       'name' => 'miniclinic',
       'user' => 'root',
       'pass' => 'MAT_KHAU_MYSQL_CUA_BAN',
   ];
   ```
   *(Lưu ý: Không commit file chứa mật khẩu thật lên Git).*
2. Import lần lượt 2 file SQL (qua MySQL Workbench, phpMyAdmin hoặc dòng lệnh):
   - `database/schema.sql`
   - `database/seed.sql`
3. Tài khoản Admin demo mặc định trong `database/seed.sql`:
   - **Username:** `admin`
   - **Password:** `admin123`

---

## 3. Khởi động Server và mở trang Admin

Tại thư mục `C:\Users\Admin\Desktop\MiniClinic\miniclinic`, chạy:
```powershell
php -S localhost:8000
```
Sau đó mở trình duyệt truy cập:
- Giao diện Admin: `http://localhost:8000/admin/`
- *(Nếu dùng XAMPP: `http://localhost/miniclinic/admin/`)*

---

## 4. Kiểm tra nhanh API bằng trình duyệt / PowerShell

1. Truy cập `http://localhost:8000/api/doctors.php` khi **chưa đăng nhập** → phải trả về HTTP `401` (`{"success":false,"data":null,"message":"Bạn chưa đăng nhập"}`).
2. Đăng nhập tại `http://localhost:8000/admin/` rồi mở tab **Quản lý Bác sĩ**, **Quản lý Chuyên khoa**, **Lịch hẹn khám** để kiểm tra dữ liệu load từ MySQL.

---

## 5. Chuẩn bị dữ liệu & Quay video Demo (2–3 phút)

1. Chuẩn bị sẵn 1 ảnh `.jpg` hoặc `.png` (< 2MB) trên Desktop để demo upload ảnh bác sĩ.
2. Mở sẵn 2 tab trình duyệt:
   - Tab 1: `http://localhost:8000/admin/` (đang ở màn hình đăng nhập).
   - Tab 2: MySQL Workbench / phpMyAdmin (mở sẵn bảng `doctors` và `specialties`).
3. **Công cụ quay màn hình trên Windows:**
   - Nhấn `Win + G` (Xbox Game Bar) hoặc dùng **Clipchamp** / **OBS Studio** (chế độ Display Capture, độ phân giải 1080p, bật micro).
4. Thực hiện theo đúng thứ tự trong `docs/part-b-demo-script.md` (tổng thời lượng 2–3 phút).
5. Kiểm tra lại video sau khi quay: nghe rõ lời thoại, thấy rõ Toast thông báo, ảnh bác sĩ upload thành công và dữ liệu cập nhật trong MySQL.
