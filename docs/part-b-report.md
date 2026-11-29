# BÁO CÁO PHẦN B – QUẢN TRỊ BÁC SĨ, CHUYÊN KHOA & GIAO DIỆN ADMIN

> Tài liệu này được trình bày theo đúng cấu trúc mẫu báo cáo `LTW_BT_NHOM_N3 (1).docx` (Học viện Công nghệ Bưu chính Viễn thông) để bạn copy trực tiếp vào phần nội dung của nhóm.

---

## I. MỞ ĐẦU (Đóng góp của Phần B)

### 1.1. Giới thiệu nhiệm vụ Phần B
Phần B phụ trách phân hệ **Quản trị Bác sĩ & Chuyên khoa** của website đặt lịch khám **MiniClinic**, cho phép quản trị viên đăng nhập bằng Session và thực hiện đầy đủ các thao tác CRUD (Thêm, Xem, Sửa, Xóa) trên dữ liệu MySQL thực tế, bao gồm:
- Xây dựng Backend API `api/doctors.php` (CRUD bác sĩ + upload ảnh đại diện vào `uploads/doctors/`).
- Xây dựng Backend API `api/specialties.php` (CRUD chuyên khoa + kiểm tra ràng buộc khóa ngoại).
- Kết nối giao diện Admin (`admin/`) với các API backend thực tế (`auth.php`, `stats.php`, `doctors.php`, `specialties.php`, `appointments.php`).

*Ghi chú khảo sát:* Tại thời điểm khảo sát trên cả branch `main` và `feature/lastest_user`, thư mục giao diện Admin chưa có trong mã nguồn, vì vậy Phần B đã xây dựng giao diện Admin tại `admin/` đồng bộ với API hiện có và không ảnh hưởng tới phân hệ người dùng (`users_page/`).

### 1.2. Công nghệ – kỹ thuật sử dụng
- **Front-end Admin:** HTML5, CSS3 (Grid/Flexbox, Responsive), JavaScript thuần (ES6+, `fetch` API, `FormData`).
- **Back-end:** PHP thuần (PHP 8+), PDO (Prepared Statements), xác thực Session (`includes/helpers.php`).
- **Cơ sở dữ liệu:** MySQL 8.0 (`miniclinic`).
- **Kỹ thuật áp dụng:** RESTful API trả JSON thống nhất, Upload file an toàn (kiểm tra MIME thực tế bằng `finfo` + `getimagesize`), kiểm tra ràng buộc khóa ngoại trước khi xóa.

---

## II. PHÂN TÍCH THIẾT KẾ (Phần B)

### 2.1. Mô tả chức năng
- **Xác thực Admin (`api/auth.php`):** Kiểm tra phiên đăng nhập (`require_admin()`), chỉ tài khoản có `role = 'admin'` mới được phép gọi các API quản trị.
- **Quản trị Bác sĩ (`api/doctors.php`):**
  - `GET api/doctors.php`: Lấy danh sách bác sĩ kèm tên chuyên khoa, hỗ trợ tìm kiếm (`q`) và lọc theo `specialty_id`, `is_active`.
  - `GET api/doctors.php?id={id}`: Lấy thông tin chi tiết 1 bác sĩ.
  - `POST api/doctors.php`: Thêm bác sĩ mới (hỗ trợ `FormData` kèm file ảnh `photo`).
  - `PUT` / `POST` (`_method=PUT`) `api/doctors.php?id={id}`: Cập nhật bác sĩ; giữ nguyên ảnh cũ nếu không chọn ảnh mới, xóa ảnh cũ an toàn nếu đổi sang ảnh mới.
  - `DELETE api/doctors.php?id={id}`: Xóa bác sĩ (chặn `409` nếu bác sĩ đã có lịch hẹn trong `appointments`) và dọn file ảnh không còn sử dụng.
- **Quản trị Chuyên khoa (`api/specialties.php`):**
  - `GET api/specialties.php` & `?id={id}`: Lấy danh sách / chi tiết chuyên khoa kèm số bác sĩ trực thuộc (`doctor_count`).
  - `POST api/specialties.php`: Thêm chuyên khoa mới, kiểm tra trùng tên (`409`).
  - `PUT api/specialties.php?id={id}`: Cập nhật tên và mô tả chuyên khoa, kiểm tra trùng tên (`409`).
  - `DELETE api/specialties.php?id={id}`: Kiểm tra ràng buộc khóa ngoại với `doctors`; trả về `409` nếu đang có bác sĩ sử dụng chuyên khoa.

### 2.2. Thiết kế CSDL liên quan Phần B
- **Bảng `specialties`:** `id` (INT PK AI), `name` (VARCHAR(100) NOT NULL UNIQUE), `description` (TEXT).
- **Bảng `doctors`:** `id` (INT PK AI), `specialty_id` (INT NOT NULL, FK → `specialties.id`), `full_name` (VARCHAR(100) NOT NULL), `phone` (VARCHAR(15)), `photo` (VARCHAR(255)), `description` (TEXT), `is_active` (TINYINT(1) DEFAULT 1), `created_at` (TIMESTAMP).
- **Quan hệ liên quan:** `specialties (1) — (N) doctors`, `doctors (1) — (N) appointments`.

### 2.3. Giao diện chính Admin (mô tả)
- **Màn hình Đăng nhập (`admin/index.html`):** Form nhập `username` và `password`, hiển thị lỗi trực tiếp nếu sai thông tin.
- **Bố cục Dashboard (`admin/`):**
  - **Sidebar trái:** Điều hướng giữa 3 tab (*Quản lý Bác sĩ*, *Quản lý Chuyên khoa*, *Lịch hẹn khám*) và nút *Đăng xuất*.
  - **Thẻ thống kê nhanh:** Hiển thị số bác sĩ đang hoạt động, số chuyên khoa, lịch hẹn hôm nay và tổng lịch hẹn từ `api/stats.php`.
  - **Tab Quản lý Bác sĩ:** Thanh tìm kiếm + bộ lọc chuyên khoa/trạng thái, nút `+ Thêm bác sĩ`, bảng danh sách có ảnh đại diện, trạng thái và nút `Sửa` / `Xóa`; Modal thêm/sửa có xem trước ảnh trước khi lưu.
  - **Tab Quản lý Chuyên khoa:** Nút `+ Thêm chuyên khoa`, bảng danh sách hiển thị số bác sĩ trực thuộc và nút `Sửa` / `Xóa`.

---

## III. TRIỂN KHAI (Phần B)

### 3.1. Cấu trúc thư mục phần B
```text
miniclinic/
├── admin/
│   ├── index.html          # Giao diện đăng nhập & dashboard quản trị
│   ├── style.css           # Giao diện responsive cho Admin
│   └── app.js              # Kết nối Fetch API (auth, stats, doctors, specialties, appointments)
├── api/
│   ├── doctors.php         # Backend CRUD bác sĩ + upload ảnh
│   └── specialties.php     # Backend CRUD chuyên khoa + kiểm tra khóa ngoại
├── uploads/doctors/        # Thư mục lưu ảnh đại diện bác sĩ
└── docs/
    ├── part-b-report.md    # Nội dung báo cáo Phần B
    └── part-b-demo-script.md # Kịch bản video demo 2–3 phút
```

### 3.2. Quy trình xử lý trọng tâm

**Quy trình upload ảnh (`handle_photo_upload()` trong `api/doctors.php`):**
1. Kiểm tra `$_FILES['photo']`; nếu không có file (`UPLOAD_ERR_NO_FILE`) thì giữ `null` (khi thêm) hoặc giữ ảnh cũ (khi sửa).
2. Kiểm tra lỗi upload và giới hạn dung lượng tối đa **2MB** (`2 * 1024 * 1024` bytes).
3. Kiểm tra **MIME type thực tế** bằng `finfo(FILEINFO_MIME_TYPE)` (chỉ chấp nhận `image/jpeg`, `image/png`, `image/webp`) và xác thực lại bằng `getimagesize()` để chặn file `.php` hoặc file thực thi giả mạo đuôi ảnh.
4. Sinh tên file ngẫu nhiên `doc_<16-hex>.<ext>` bằng `random_bytes(8)` và lưu vào `uploads/doctors/`.
5. Khi cập nhật ảnh mới hoặc xóa bác sĩ, `delete_unused_photo()` kiểm tra đường dẫn hợp lệ và đếm xem có bác sĩ khác dùng chung ảnh không trước khi xóa file cũ.

**Cách Admin Frontend kết nối Backend (`admin/app.js`):**
- Hàm `apiRequest()` dùng `fetch(..., { credentials: 'same-origin' })` để gửi cookie `PHPSESSID` trong mọi request.
- Chuyên khoa gửi JSON (`Content-Type: application/json`).
- Bác sĩ gửi `FormData` để hỗ trợ upload file; khi sửa gửi `POST` kèm `_method=PUT` vì PHP chỉ phân tích `$_FILES` ở phương thức `POST`.
- Thông báo thành công/lỗi hiển thị qua Toast (`showToast()`), tự quay về màn hình đăng nhập khi gặp mã `401`.

### 3.3. Code tiêu biểu
- `handle_photo_upload()` và `delete_unused_photo()` trong `api/doctors.php`.
- Kiểm tra ràng buộc khóa ngoại `SELECT COUNT(*) FROM doctors WHERE specialty_id = ?` trước khi xóa trong `api/specialties.php`.
- Hàm `apiRequest()` và xử lý `FormData` trong `admin/app.js`.

---

## IV. KẾT QUẢ, KIỂM THỬ & ĐÁNH GIÁ

### 4.1. Kết quả kiểm thử
> **Ghi chú trung thực:** Máy phát triển hiện tại chưa cài đặt `php` trong PATH nên chưa chạy kiểm thử trực tiếp trên PHP server. Đã kiểm tra cú pháp JavaScript bằng `node --check miniclinic/admin/app.js` (**PASS**).

| Nhóm | Test case | Kết quả mong đợi | Trạng thái hiện tại |
|---|---|---|---|
| Doctors API | `GET api/doctors.php` & `?id=1` | Trả về JSON `200`, danh sách / chi tiết bác sĩ | Chưa chạy (thiếu PHP) |
| Doctors API | `POST api/doctors.php` (kèm ảnh JPG/PNG/WEBP) | Tạo bác sĩ `201`, lưu file vào `uploads/doctors/` | Chưa chạy (thiếu PHP) |
| Doctors API | `POST` thiếu tên / sai SĐT / file `.php` / ảnh > 2MB | Trả về `422` cùng thông báo tiếng Việt rõ ràng | Chưa chạy (thiếu PHP) |
| Doctors API | `POST` (`_method=PUT`) sửa có ảnh & không ảnh | Giữ ảnh cũ nếu không chọn mới; xóa ảnh cũ khi đổi ảnh | Chưa chạy (thiếu PHP) |
| Doctors API | `DELETE` bác sĩ chưa có lịch / đã có lịch / ID không tồn tại | Xóa `200` / chặn `409` / báo `404` | Chưa chạy (thiếu PHP) |
| Specialties API | `GET`, `POST`, `PUT`, `DELETE` chuyên khoa | Đúng mã `200/201`, chặn xóa `409` khi có bác sĩ | Chưa chạy (thiếu PHP) |
| Admin UI | Đăng nhập, CRUD Bác sĩ + Ảnh, CRUD Chuyên khoa, mất mạng | Giao diện cập nhật ngay, Toast báo lỗi khi mất kết nối | Chưa chạy (thiếu PHP) |

### 4.2. Hình ảnh minh họa cần chụp
1. Màn hình đăng nhập Admin (`admin/index.html`).
2. Bảng danh sách Bác sĩ kèm 4 thẻ thống kê.
3. Modal thêm bác sĩ đang chọn ảnh đại diện (có ảnh xem trước).
4. Danh sách bác sĩ hiển thị bác sĩ mới kèm ảnh vừa upload.
5. Tab Quản lý Chuyên khoa và thông báo lỗi khi thử xóa chuyên khoa đang có bác sĩ.
6. Bảng `doctors` và `specialties` trong phpMyAdmin / MySQL Workbench.

### 4.3. Hạn chế và hướng phát triển
- **Hạn chế:** Chưa có phân trang phía server cho danh sách dài; chưa tự nén/resize ảnh khi upload.
- **Hướng phát triển:** Bổ sung phân trang (`page`, `limit`) cho API danh sách và hỗ trợ cấu hình khung giờ làm việc riêng cho từng bác sĩ.
