# BÁO CÁO PHẦN B – QUẢN TRỊ BÁC SĨ, CHUYÊN KHOA & GIAO DIỆN ADMIN

> Tài liệu này được biên soạn theo cấu trúc mẫu `LTW_BT_NHOM_N3 (1).docx` (Học viện Công nghệ Bưu chính Viễn thông), đồng thời tổng hợp đầy đủ hiện trạng mã nguồn và kết quả kiểm thử thực tế trên máy phát triển.

---

## I. MỞ ĐẦU

### 1.1. Lý do thực hiện chức năng quản trị
Trong hệ thống đặt lịch khám bệnh **MiniClinic**, phân hệ người dùng (`users_page/`) cho phép bệnh nhân xem chuyên khoa, chọn bác sĩ và đặt lịch khám. Tuy nhiên, để phòng khám vận hành thực tế, quản trị viên cần một giao diện riêng để thêm/sửa/xóa thông tin bác sĩ, cập nhật ảnh đại diện, quản lý danh mục chuyên khoa và theo dõi lịch hẹn trực tiếp trên cơ sở dữ liệu MySQL.

### 1.2. Mục tiêu Phần B
- Xây dựng đầy đủ Backend API quản trị Bác sĩ (`api/doctors.php`) và Chuyên khoa (`api/specialties.php`) bằng PHP thuần + PDO MySQL.
- Xử lý upload ảnh đại diện bác sĩ an toàn, kiểm tra định dạng thực tế và dọn dẹp ảnh cũ hợp lý.
- Xây dựng và kết nối giao diện Admin (`admin/`) với các API backend thực tế (`auth.php`, `stats.php`, `doctors.php`, `specialties.php`, `appointments.php`).

### 1.3. Phạm vi công việc
- **Backend Phần B:** `api/doctors.php`, `api/specialties.php`, thư mục lưu ảnh `uploads/doctors/`.
- **Frontend Admin:** `admin/index.html`, `admin/style.css`, `admin/app.js` (xây dựng mới do khảo sát trên `main` và `feature/lastest_user` chưa có giao diện Admin).
- **Không chỉnh sửa** phân hệ người dùng (`users_page/`) hay API của thành viên khác (`api/auth.php`, `api/stats.php`, `api/appointments.php`, `api/public.php`).

### 1.4. Công nghệ sử dụng
- **Front-end Admin:** HTML5, CSS3 (Grid/Flexbox, Responsive), JavaScript thuần (ES6+, `fetch` API, `FormData`).
- **Back-end:** PHP 8.3.37 (thuần), PDO (`pdo_mysql`), `fileinfo`, `mbstring`, Session (`includes/helpers.php`).
- **Cơ sở dữ liệu:** MySQL 8.0 (`miniclinic`).

### 1.5. Kết quả mong đợi
Một phân hệ Admin hoàn chỉnh, dễ hiểu theo kiến thức Lập trình Web cơ bản, kết nối dữ liệu MySQL thật, bảo vệ bằng Session và sẵn sàng bàn giao cho trưởng nhóm.

---

## II. PHÂN TÍCH VÀ THIẾT KẾ

### 2.1. Khảo sát hiện trạng source code

| Chức năng | File xử lý | Cách hoạt động | Trạng thái |
|---|---|---|---|
| Đăng nhập Admin | `api/auth.php`, `admin/app.js` | Gửi JSON `username`/`password`, kiểm tra `password_verify()`, lưu `$_SESSION['user']` | Đã viết code, chặn test DB |
| Kiểm tra session & đăng xuất | `api/auth.php`, `includes/helpers.php` | `GET ?action=me` gọi `require_admin()`, trả `401` nếu chưa đăng nhập | Đã chạy thực tế (`401` OK) |
| Dashboard & Thống kê | `api/stats.php`, `admin/app.js` | Đếm bác sĩ hoạt động, chuyên khoa, lịch hẹn hôm nay & tổng lịch hẹn | Đã viết code, chặn test DB |
| Danh sách bác sĩ | `api/doctors.php`, `admin/app.js` | `GET api/doctors.php` JOIN `specialties`, trả JSON danh sách hoặc chi tiết `?id=` | Đã viết code, chặn test DB |
| Tìm kiếm và lọc bác sĩ | `api/doctors.php`, `admin/app.js` | Lọc theo `q` (tên/SĐT), `specialty_id`, `is_active` bằng Prepared Statements | Đã viết code, chặn test DB |
| Thêm bác sĩ | `api/doctors.php`, `admin/app.js` | `POST` nhận `FormData` hoặc JSON, kiểm tra dữ liệu và `INSERT INTO doctors` | Đã viết code, chặn test DB |
| Upload ảnh bác sĩ | `api/doctors.php` (`handle_photo_upload`) | Kiểm tra lỗi, size `<= 2MB`, MIME thực tế (`finfo` + `getimagesize`), lưu `uploads/doctors/` | Đã viết code, chặn test DB |
| Sửa bác sĩ | `api/doctors.php`, `admin/app.js` | `PUT` hoặc `POST` (`_method=PUT`); giữ ảnh cũ nếu không đổi, xóa ảnh cũ nếu đổi | Đã viết code, chặn test DB |
| Xóa bác sĩ | `api/doctors.php` | Kiểm tra `appointments` trước khi `DELETE` (`409` nếu có lịch), dọn ảnh không dùng | Đã viết code, chặn test DB |
| Danh sách chuyên khoa | `api/specialties.php`, `admin/app.js` | `GET` kèm `COUNT(d.id) AS doctor_count` | Đã viết code, chặn test DB |
| Thêm chuyên khoa | `api/specialties.php`, `admin/app.js` | `POST` JSON `name`/`description`, kiểm tra trùng tên (`409`) | Đã viết code, chặn test DB |
| Sửa chuyên khoa | `api/specialties.php`, `admin/app.js` | `PUT` JSON cập nhật tên/mô tả, kiểm tra trùng tên (`409`) | Đã viết code, chặn test DB |
| Xóa chuyên khoa | `api/specialties.php`, `admin/app.js` | Kiểm tra `doctors` trước khi `DELETE` (`409` nếu đang có bác sĩ) | Đã viết code, chặn test DB |
| Quản lý lịch hẹn | `api/appointments.php`, `admin/app.js` | Lấy danh sách lịch hẹn theo trạng thái, duyệt (`approve`) hoặc hủy (`cancel`) | Đã viết code, chặn test DB |

### 2.2. Thiết kế cơ sở dữ liệu liên quan Phần B
Dựa trên `database/schema.sql`:
- **Bảng `specialties`:** `id` (INT PK AI), `name` (VARCHAR(100) NOT NULL UNIQUE), `description` (TEXT).
- **Bảng `doctors`:** `id` (INT PK AI), `specialty_id` (INT NOT NULL, FK → `specialties.id`), `full_name` (VARCHAR(100) NOT NULL), `phone` (VARCHAR(15)), `photo` (VARCHAR(255)), `description` (TEXT), `is_active` (TINYINT(1) DEFAULT 1), `created_at` (TIMESTAMP).
- **Quan hệ:** `specialties (1) — (N) doctors` và `doctors (1) — (N) appointments`.

### 2.3. Luồng xử lý Frontend – Backend – Database
```text
[Admin UI: admin/index.html + app.js]
        │  fetch('../api/<endpoint>.php', { credentials: 'same-origin' })
        ▼
[PHP API: api/doctors.php | api/specialties.php]
        │  1. require_admin() -> Kiểm tra $_SESSION['user']['role'] === 'admin'
        │  2. Validate dữ liệu & file ảnh (finfo + getimagesize)
        │  3. PDO Prepared Statements (prepare + execute)
        ▼
[MySQL 8.0: miniclinic]  ──▶  [JSON Response: { success, data, message }]
```

### 2.4. Thiết kế API
- **`api/doctors.php`**: `GET` (danh sách / `?id=`), `POST` (thêm + upload), `PUT` / `POST?_method=PUT` (cập nhật), `DELETE` (xóa).
- **`api/specialties.php`**: `GET` (danh sách / `?id=`), `POST` (thêm), `PUT` (cập nhật), `DELETE` (xóa).

---

## III. TRIỂN KHAI

### 3.1. Cấu trúc thư mục Phần B
- `admin/index.html`, `admin/style.css`, `admin/app.js`: Giao diện đăng nhập, Dashboard thống kê và 3 tab quản lý (Bác sĩ, Chuyên khoa, Lịch hẹn).
- `api/doctors.php`: API CRUD bác sĩ và upload ảnh vào `uploads/doctors/`.
- `api/specialties.php`: API CRUD chuyên khoa và kiểm tra khóa ngoại.
- `docs/`: Tài liệu báo cáo, kịch bản demo, câu hỏi bảo vệ, danh sách ảnh minh chứng, hướng dẫn chạy & quay video.

### 3.2. Chi tiết triển khai các chức năng chính
- **Kết nối Frontend – Backend (`admin/app.js`):** Hàm `apiRequest(endpoint, options)` tự động gửi cookie session (`credentials: 'same-origin'`), kiểm tra `response.ok && payload.success`, bắt lỗi mất kết nối và tự chuyển về màn hình đăng nhập nếu nhận `401`.
- **Đăng nhập & Phân quyền (`api/auth.php`, `includes/helpers.php`):** Tất cả API quản trị gọi `require_admin()` ở đầu file.
- **Lấy danh sách, tìm kiếm và lọc bác sĩ (`api/doctors.php`):** Hỗ trợ `q` (`LIKE` trên `full_name` và `phone`), `specialty_id`, `is_active` bằng tham số `?` an toàn.
- **Thêm/Sửa bác sĩ & Upload ảnh (`api/doctors.php`):**
  - **Mục đích:** Lưu thông tin bác sĩ và ảnh đại diện an toàn.
  - **Đầu vào:** `full_name`, `specialty_id`, `phone`, `description`, `is_active`, file `photo` (tùy chọn).
  - **Xử lý lỗi:** Trả `422` nếu thiếu tên, SĐT sai định dạng `/^0\d{9,10}$/`, chuyên khoa không tồn tại, file > 2MB hoặc MIME không phải `image/jpeg`, `image/png`, `image/webp`.
  - **Ảnh cũ:** Khi cập nhật không chọn ảnh mới thì giữ nguyên `$existing['photo']`; khi đổi ảnh hoặc xóa bác sĩ, `delete_unused_photo()` chỉ xóa file nằm trong `uploads/doctors/` nếu không còn bác sĩ nào khác dùng chung.
- **Quản lý chuyên khoa (`api/specialties.php`):**
  - Kiểm tra trùng tên chuyên khoa trước khi `INSERT`/`UPDATE` (trả `409 Conflict`).
  - Kiểm tra `SELECT COUNT(*) FROM doctors WHERE specialty_id = ?` trước khi `DELETE` (trả `409 Conflict` nếu đang có bác sĩ trực thuộc).
- **Toast & Chống XSS (`admin/app.js`):** Dùng `showToast()` hiển thị góc trên phải thay cho `alert()`, và `escapeHtml()` khi render dữ liệu ra bảng.

### 3.3. Đoạn code tiêu biểu

Kiểm tra MIME type thực tế và lưu file ảnh an toàn (`api/doctors.php`):
```php
$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($file['tmp_name']);
if (!isset(ALLOWED_MIME_EXT[$mime])) {
    respond(false, null, 'Chỉ chấp nhận file ảnh JPG, JPEG, PNG hoặc WEBP', 422);
}
if (@getimagesize($file['tmp_name']) === false) {
    respond(false, null, 'File tải lên không phải là ảnh hợp lệ', 422);
}
$filename = 'doc_' . bin2hex(random_bytes(8)) . '.' . ALLOWED_MIME_EXT[$mime];
```

Chặn xóa chuyên khoa đang có bác sĩ (`api/specialties.php`):
```php
$inUse = db()->prepare('SELECT COUNT(*) FROM doctors WHERE specialty_id = ?');
$inUse->execute([$id]);
$doctorCount = (int) $inUse->fetchColumn();
if ($doctorCount > 0) {
    respond(false, null, "Không thể xóa chuyên khoa đang có $doctorCount bác sĩ trực thuộc", 409);
}
```

---

## IV. KẾT QUẢ, KIỂM THỬ VÀ ĐÁNH GIÁ

### 4.1. Môi trường đã kiểm tra thực tế
- Đã cài đặt **PHP 8.3.37** (`winget`) và bật các extension: `pdo_mysql`, `fileinfo`, `mbstring`, `openssl`, `curl`.
- Máy có sẵn **MySQL Server 8.0.46** (service `MySQL80` đang chạy), nhưng tài khoản `root` có mật khẩu riêng không có trong repo (`config/db.local.php` chứa mật khẩu của máy thành viên khác nên kết nối MySQL trên máy này bị `Access denied`).

### 4.2. Bảng kết quả kiểm thử

| Mã test | Chức năng | Dữ liệu kiểm thử | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|
| TC01 | Cú pháp PHP toàn project | Chạy `php -l` trên 10 file `.php` | 0 lỗi cú pháp | `No syntax errors detected` trên cả 10 file | **PASS** |
| TC02 | Cú pháp JS Admin | Chạy `node --check admin/app.js` | 0 lỗi cú pháp | Thoát mã 0, không lỗi | **PASS** |
| TC03 | Extension PHP bắt buộc | Chạy `php -m` | Có `pdo_mysql`, `fileinfo`, `mbstring` | Đã bật đầy đủ | **PASS** |
| TC04 | Tải giao diện Admin tĩnh | `GET http://127.0.0.1:8000/admin/` (+ CSS, JS) | HTTP `200` | HTTP `200` | **PASS** |
| TC05 | Chặn API khi chưa đăng nhập | `GET api/doctors.php`, `specialties.php`, `stats.php`, `appointments.php` | HTTP `401` JSON tiếng Việt | HTTP `401` `{"success":false,"data":null,"message":"Bạn chưa đăng nhập"}` | **PASS** |
| TC06 | Xử lý lỗi khi DB không kết nối được | `POST api/auth.php?action=login` với cấu hình DB sai | HTTP `500` JSON, không lộ thông tin DB | HTTP `500` `{"success":false,"data":null,"message":"Lỗi máy chủ"}` | **PASS** |
| TC07 | Đăng nhập Admin hợp lệ | `admin` / `admin123` (từ `seed.sql`) | HTTP `200`, tạo session | Chưa kết nối được MySQL (thiếu mật khẩu `root` máy local) | **BLOCKED** |
| TC08 | CRUD Bác sĩ & Upload ảnh | Thêm/sửa/xóa bác sĩ, ảnh JPG/PNG/WEBP, file `.php`, ảnh > 2MB | Đúng `201`/`200`/`422`/`409` | Chờ nhập mật khẩu MySQL vào `config/db.local.php` | **BLOCKED** |
| TC09 | CRUD Chuyên khoa & Khóa ngoại | Thêm/sửa/xóa chuyên khoa, xóa chuyên khoa có bác sĩ | Đúng `201`/`200`/`409` | Chờ nhập mật khẩu MySQL vào `config/db.local.php` | **BLOCKED** |
| TC10 | Dashboard & Quản lý lịch hẹn | Xem thống kê, duyệt/hủy lịch hẹn trên UI | Khớp dữ liệu MySQL | Chờ nhập mật khẩu MySQL vào `config/db.local.php` | **BLOCKED** |

### 4.3. Vị trí chèn ảnh minh chứng
*(Chèn các ảnh từ `docs/part-b-evidence-checklist.md` sau khi nhập mật khẩu MySQL và chạy kiểm thử giao diện):*
- `[Ảnh 1: 01-admin-login.png – Màn hình đăng nhập Admin]`
- `[Ảnh 2: 02-admin-dashboard.png – Dashboard & thống kê]`
- `[Ảnh 3: 06-doctor-after-add.png – Danh sách bác sĩ kèm ảnh vừa upload]`
- `[Ảnh 4: 09-specialty-fk-warning.png – Cảnh báo khóa ngoại khi xóa chuyên khoa]`
- `[Ảnh 5: 11-mysql-data.png – Dữ liệu thực tế trong MySQL]`

### 4.4. Ưu điểm, hạn chế và hướng phát triển
- **Ưu điểm:** Code PHP và JS thuần, dễ đọc, đúng kiến trúc sẵn có của nhóm; bảo mật tốt (Session, Prepared Statements, kiểm tra MIME thực tế, kiểm tra khóa ngoại).
- **Hạn chế:** Chưa có phân trang phía server khi danh sách bác sĩ lớn; chưa tự nén/resize ảnh khi upload.
- **Hướng phát triển:** Bổ sung phân trang (`page`, `limit`) cho API danh sách và hỗ trợ cấu hình lịch làm việc riêng cho từng bác sĩ.
