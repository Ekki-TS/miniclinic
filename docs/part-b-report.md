# BÁO CÁO PHẦN B – QUẢN TRỊ BÁC SĨ, CHUYÊN KHOA & GIAO DIỆN ADMIN

> **Lưu ý:** File mẫu `LTW_BT_NHOM_N3.docx` chưa có sẵn trong thư mục dự án nên tài liệu này được trình bày theo đầy đủ 12 mục nội dung của Phần B để nhóm copy vào file Word báo cáo chung.

---

## 1. Mô tả nhiệm vụ Phần B

Phần B phụ trách xây dựng hoàn chỉnh phân hệ **Quản trị Bác sĩ & Chuyên khoa** cho hệ thống đặt lịch khám **MiniClinic**, bao gồm:
- Xây dựng Backend API `api/doctors.php` hỗ trợ CRUD bác sĩ và upload ảnh đại diện an toàn.
- Xây dựng Backend API `api/specialties.php` hỗ trợ CRUD chuyên khoa và kiểm tra ràng buộc khóa ngoại.
- Kiểm tra và kết nối giao diện Admin (`admin/`) với các API backend thực tế (`auth.php`, `stats.php`, `doctors.php`, `specialties.php`, `appointments.php`) sử dụng dữ liệu MySQL.

*Ghi chú khảo sát mã nguồn:* Tại thời điểm khảo sát trên cả branch `main` và `feature/lastest_user`, thư mục giao diện Admin chưa tồn tại trong repository, vì vậy Phần B đã bổ sung giao diện Admin hoàn chỉnh tại thư mục `admin/` mà không làm ảnh hưởng tới phân hệ người dùng (`users_page/`).

---

## 2. Công nghệ sử dụng

- **Backend:** PHP thuần (PHP 8+), PDO (Prepared Statements), Session authentication (`includes/helpers.php`).
- **Cơ sở dữ liệu:** MySQL 8.0 (`miniclinic`), bảng `users`, `specialties`, `doctors`, `appointments`.
- **Frontend Admin:** HTML5, CSS3 (Grid/Flexbox responsive), JavaScript thuần (ES6+, `fetch` API, `FormData`).
- **Quản lý mã nguồn:** Git & GitHub (branch riêng `feature/part-b-doctors-specialties-admin`).

---

## 3. Mô tả API `api/doctors.php`

Tất cả endpoint trong `api/doctors.php` đều gọi `require_admin()` để kiểm tra phiên đăng nhập Admin (`$_SESSION['user']['role'] === 'admin'`). Định dạng JSON thống nhất: `{ "success": bool, "data": ..., "message": "..." }`.

| Phương thức | URL / Tham số | Chức năng | Mã trạng thái |
|---|---|---|---|
| `GET` | `api/doctors.php` (hỗ trợ `?specialty_id=&is_active=&q=`) | Lấy danh sách bác sĩ kèm tên chuyên khoa, hỗ trợ lọc & tìm kiếm | `200` |
| `GET` | `api/doctors.php?id={id}` | Lấy thông tin chi tiết một bác sĩ | `200`, `404` |
| `POST` | `api/doctors.php` (`FormData` hoặc JSON) | Thêm bác sĩ mới, hỗ trợ upload file `photo` | `201`, `422` |
| `PUT` / `POST` (`_method=PUT`) | `api/doctors.php?id={id}` | Cập nhật bác sĩ; giữ ảnh cũ nếu không gửi ảnh mới, xóa ảnh cũ nếu đổi ảnh | `200`, `404`, `422` |
| `DELETE` | `api/doctors.php?id={id}` | Xóa bác sĩ (chặn nếu bác sĩ đã có lịch hẹn) và xóa ảnh liên quan | `200`, `404`, `409`, `422` |

---

## 4. Mô tả API `api/specialties.php`

Tất cả endpoint trong `api/specialties.php` đều được bảo vệ bởi `require_admin()`.

| Phương thức | URL / Tham số | Chức năng | Mã trạng thái |
|---|---|---|---|
| `GET` | `api/specialties.php` | Lấy danh sách chuyên khoa kèm số lượng bác sĩ (`doctor_count`) | `200` |
| `GET` | `api/specialties.php?id={id}` | Lấy chi tiết một chuyên khoa | `200`, `404` |
| `POST` | `api/specialties.php` (JSON `name`, `description`) | Thêm chuyên khoa mới, kiểm tra trùng tên | `201`, `409`, `422` |
| `PUT` | `api/specialties.php?id={id}` | Cập nhật tên và mô tả chuyên khoa, kiểm tra trùng tên | `200`, `404`, `409`, `422` |
| `DELETE` | `api/specialties.php?id={id}` | Xóa chuyên khoa; từ chối nếu đang có bác sĩ trực thuộc | `200`, `404`, `409`, `422` |

---

## 5. Mô tả chức năng quản trị bác sĩ

- Hiển thị bảng danh sách bác sĩ gồm: ID, ảnh đại diện (hoặc ký tự đại diện nếu chưa có ảnh), họ tên, mô tả ngắn, chuyên khoa, số điện thoại, trạng thái (`Hoạt động` / `Ngưng`).
- Tìm kiếm nhanh theo tên hoặc số điện thoại; lọc theo chuyên khoa và trạng thái.
- Thêm mới / Chỉnh sửa thông tin qua Modal với xem trước ảnh trực tiếp trước khi lưu.
- Xóa bác sĩ có xác nhận; nếu bác sĩ đã có lịch hẹn trong bảng `appointments`, hệ thống giữ toàn vẹn dữ liệu và hướng dẫn chuyển sang trạng thái `Ngưng hoạt động`.

---

## 6. Mô tả chức năng quản trị chuyên khoa

- Hiển thị danh sách chuyên khoa cùng số lượng bác sĩ đang thuộc chuyên khoa đó (`doctor_count`).
- Thêm mới và chỉnh sửa chuyên khoa qua Modal, kiểm tra tên chuyên khoa không rỗng, tối đa 100 ký tự và không trùng lặp.
- Xóa chuyên khoa có kiểm tra ràng buộc khóa ngoại với bảng `doctors` để tránh lỗi dữ liệu hoặc mất liên kết bác sĩ.

---

## 7. Mô tả quy trình upload ảnh

Quy trình xử lý ảnh trong `handle_photo_upload()` (`api/doctors.php`):
1. Kiểm tra `$_FILES['photo']`: nếu không có file (`UPLOAD_ERR_NO_FILE`) thì bỏ qua (giữ nguyên `null` khi thêm hoặc giữ ảnh cũ khi sửa).
2. Kiểm tra mã lỗi upload của PHP và giới hạn dung lượng tối đa **2MB** (`2 * 1024 * 1024` bytes).
3. Kiểm tra **MIME type thực tế** bằng `finfo(FILEINFO_MIME_TYPE)` (chỉ chấp nhận `image/jpeg`, `image/png`, `image/webp`) và xác thực thêm bằng `getimagesize()` nhằm ngăn file PHP/file thực thi giả mạo đuôi ảnh.
4. Tạo tên file ngẫu nhiên duy nhất (`doc_<16-hex>.<ext>`) bằng `random_bytes(8)` — không dùng tên file gốc từ client.
5. Lưu vào `uploads/doctors/` và lưu đường dẫn tương đối `uploads/doctors/<filename>` vào cột `photo` của bảng `doctors`.
6. Khi cập nhật ảnh mới hoặc xóa bác sĩ, hàm `delete_unused_photo()` kiểm tra đường dẫn thuộc `uploads/doctors/` và đếm xem có bác sĩ khác dùng chung đường dẫn đó không trước khi `@unlink()`.

---

## 8. Mô tả cách Admin kết nối Backend

- Giao diện `admin/index.html` nạp `admin/app.js` và gọi `checkSession()` (`GET ../api/auth.php?action=me`) ngay khi mở trang.
- Nếu chưa đăng nhập (`401`), hiển thị form đăng nhập gửi JSON tới `POST ../api/auth.php?action=login` kèm `credentials: 'same-origin'` để trình duyệt lưu cookie `PHPSESSID`.
- Toàn bộ thao tác CRUD gọi qua hàm dùng chung `apiRequest(endpoint, options)`:
  - Chuyên khoa gửi JSON với `Content-Type: application/json`.
  - Bác sĩ gửi `FormData` để hỗ trợ file ảnh; khi cập nhật gửi `POST` kèm `_method=PUT` vì PHP chỉ phân tích `$_FILES` trên phương thức `POST`.
- Mọi lỗi kết nối hoặc lỗi nghiệp vụ từ API (`success: false`) được hiển thị trực tiếp qua hệ thống thông báo Toast (`showToast()`), không dùng `alert()`.

---

## 9. Các đoạn code tiêu biểu

- **Kiểm tra MIME thực tế và lưu file an toàn (`api/doctors.php`):** dùng `finfo(FILEINFO_MIME_TYPE)`, `getimagesize()`, `random_bytes(8)` và `move_uploaded_file()`.
- **Xóa ảnh an toàn (`api/doctors.php`):** hàm `delete_unused_photo()` kiểm tra tiền tố `uploads/doctors/` và đếm tham chiếu trong DB trước khi xóa file.
- **Chống xóa chuyên khoa đang sử dụng (`api/specialties.php`):** truy vấn `SELECT COUNT(*) FROM doctors WHERE specialty_id = ?` và trả mã `409 Conflict` trước khi `DELETE`.
- **Hàm gọi API thống nhất (`admin/app.js`):** hàm `apiRequest()` tự động xử lý `credentials: 'same-origin'`, bắt lỗi mất kết nối và chuyển về màn hình đăng nhập khi hết phiên (`401`).

---

## 10. Kết quả kiểm thử

> **Trạng thái môi trường:** Máy phát triển hiện tại chưa cài đặt `php` trong PATH nên **chưa thể chạy kiểm thử trực tiếp** trên PHP server. Chỉ mới kiểm tra cú pháp JavaScript bằng `node --check miniclinic/admin/app.js` (**PASS**).

Danh sách test case cần chạy khi bật PHP + MySQL (XAMPP/Laragon hoặc `php -S`):

| Nhóm | Test case | Kết quả mong đợi | Trạng thái hiện tại |
|---|---|---|---|
| Doctors API | `GET api/doctors.php` & `?id=1` | Trả về JSON `200`, danh sách / chi tiết bác sĩ | Chưa chạy (thiếu PHP) |
| Doctors API | `POST api/doctors.php` (kèm ảnh JPG/PNG/WEBP) | Tạo bác sĩ `201`, lưu file vào `uploads/doctors/` | Chưa chạy (thiếu PHP) |
| Doctors API | `POST` thiếu `full_name` / sai SĐT / file `.php` / ảnh > 2MB | Trả về `422` cùng thông báo tiếng Việt rõ ràng | Chưa chạy (thiếu PHP) |
| Doctors API | `POST` (`_method=PUT`) cập nhật có ảnh & không ảnh | Không đổi ảnh nếu không chọn file mới; đổi ảnh thì xóa ảnh cũ | Chưa chạy (thiếu PHP) |
| Doctors API | `DELETE` bác sĩ chưa có lịch / đã có lịch / ID không tồn tại | Xóa `200` / chặn `409` / báo `404` | Chưa chạy (thiếu PHP) |
| Specialties API | `GET`, `POST`, `PUT`, `DELETE` chuyên khoa | Đúng mã `200/201`, chặn xóa `409` khi có bác sĩ | Chưa chạy (thiếu PHP) |
| Admin UI | Đăng nhập, CRUD Bác sĩ + Ảnh, CRUD Chuyên khoa, mất mạng | Giao diện cập nhật ngay, Toast báo lỗi khi mất kết nối | Chưa chạy (thiếu PHP) |

---

## 11. Hình ảnh minh họa cần chụp

Sau khi khởi động XAMPP/PHP và mở `http://localhost/miniclinic/admin/`:
1. Màn hình đăng nhập Admin (`admin/index.html`).
2. Trang danh sách Bác sĩ sau khi đăng nhập (thấy 4 thẻ thống kê và bảng bác sĩ).
3. Modal thêm bác sĩ đang chọn ảnh đại diện (có ảnh xem trước).
4. Danh sách bác sĩ hiển thị bác sĩ mới kèm ảnh vừa upload.
5. Trang quản lý Chuyên khoa và thông báo lỗi khi thử xóa chuyên khoa đang có bác sĩ.
6. Bảng `doctors` và `specialties` trong phpMyAdmin / MySQL Workbench chứng minh dữ liệu đã lưu thật.

---

## 12. Hạn chế và hướng phát triển

- **Hạn chế:**
  - Chưa có phân trang phía server nếu số lượng bác sĩ hoặc lịch hẹn tăng lớn.
  - Chưa có chức năng cắt/nén ảnh tự động trước khi lưu.
- **Hướng phát triển:**
  - Bổ sung phân trang (`page`, `limit`) cho `api/doctors.php` và `api/appointments.php`.
  - Hỗ trợ lịch làm việc linh hoạt theo từng bác sĩ thay vì cố định khung giờ chung.
