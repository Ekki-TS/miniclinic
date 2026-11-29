# CÂU HỎI BẢO VỆ PHẦN B – MINICLINIC (28 CÂU HỎI & TRẢ LỜI)

---

## Nhóm 1: Kiến trúc

**1. Vì sao hệ thống tách Frontend và Backend?**
→ Tách giao diện (`admin/`) và xử lý dữ liệu (`api/`) giúp code gọn, dễ bảo trì, dễ phân chia công việc giữa các thành viên và cho phép nhiều giao diện khác nhau (trang bệnh nhân, trang Admin) dùng chung một bộ API và database.

**2. Frontend Admin gọi PHP API bằng cách nào?**
→ `admin/app.js` dùng `fetch()` qua hàm dùng chung `apiRequest(endpoint, options)` gọi tới `../api/<tên-file>.php`, kèm `credentials: 'same-origin'` để trình duyệt gửi cookie phiên đăng nhập (`PHPSESSID`).

**3. Vì sao nhóm chọn PHP thuần và MySQL?**
→ PHP thuần và MySQL phù hợp với nội dung môn Lập trình Web cơ bản, dễ triển khai trên XAMPP hoặc PHP built-in server, không cần cài framework nặng như Laravel hay React.

**4. Giao diện Admin nằm ở đâu và giao tiếp với những API nào?**
→ Giao diện nằm tại `admin/index.html`, `admin/style.css`, `admin/app.js`, kết nối với 5 API: `auth.php`, `stats.php`, `doctors.php`, `specialties.php` và `appointments.php`.

---

## Nhóm 2: PHP và API

**5. Các phương thức GET, POST, PUT, DELETE khác nhau thế nào trong API Phần B?**
→ `GET` dùng để lấy danh sách hoặc chi tiết; `POST` dùng để thêm mới dữ liệu; `PUT` dùng để cập nhật bản ghi đã có; `DELETE` dùng để xóa bản ghi.

**6. PDO là gì và vì sao dùng PDO thay cho nối chuỗi SQL?**
→ PDO (PHP Data Objects) là thư viện truy vấn CSDL thống nhất trong PHP, hỗ trợ Prepared Statements để tách biệt câu lệnh SQL và dữ liệu người dùng gửi lên.

**7. Prepared Statements hoạt động thế nào?**
→ Câu lệnh SQL dùng dấu `?` làm placeholder (ví dụ `WHERE id = ?`), sau đó `execute([$id])` mới truyền giá trị vào, nhờ đó MySQL không hiểu nhầm dữ liệu nhập vào thành lệnh SQL.

**8. SQL Injection là gì và code Phần B phòng tránh ra sao?**
→ SQL Injection là lỗi chèn mã SQL độc hại qua input người dùng. Toàn bộ truy vấn trong `api/doctors.php` và `api/specialties.php` đều dùng `$pdo->prepare()` và `execute([...])`, không nối chuỗi trực tiếp.

**9. Mã HTTP `409 Conflict` trong API dùng khi nào?**
→ Dùng khi thao tác hợp lệ về cú pháp nhưng xung đột với trạng thái dữ liệu hiện tại, ví dụ: thêm/sửa chuyên khoa bị trùng tên, xóa chuyên khoa đang có bác sĩ, hoặc xóa bác sĩ đang có lịch hẹn.

**10. Vì sao khi cập nhật bác sĩ kèm ảnh lại gửi `POST` với `_method=PUT`?**
→ Vì PHP chỉ tự động phân tích dữ liệu `multipart/form-data` vào `$_POST` và `$_FILES` đối với phương thức `POST`. Gửi `POST` kèm `_method=PUT` giúp `api/doctors.php` vừa nhận được file ảnh mới vừa xử lý đúng luồng cập nhật.

**11. API trả về định dạng JSON thống nhất như thế nào?**
→ Dùng hàm `respond($ok, $data, $message, $status)` trong `includes/helpers.php` để luôn trả về cấu trúc `{"success": true/false, "data": ..., "message": "..."}` kèm HTTP status code phù hợp.

---

## Nhóm 3: Upload ảnh

**12. Quy trình kiểm tra file upload trong `api/doctors.php` gồm những bước nào?**
→ Kiểm tra mã lỗi `$_FILES['photo']['error']`, kiểm tra dung lượng `<= 2MB`, kiểm tra MIME type thực tế bằng `finfo(FILEINFO_MIME_TYPE)` (chỉ nhận `image/jpeg`, `image/png`, `image/webp`) và xác thực lại bằng `getimagesize()`.

**13. Vì sao không tin vào tên file hoặc `$_FILES['photo']['type']`?**
→ Vì tên file đuôi `.jpg` hoặc header `Content-Type` có thể bị người dùng tự đổi để giả mạo file `.php` thực thi mã độc. `finfo` đọc trực tiếp nội dung byte đầu của file nên đáng tin cậy hơn.

**14. Vì sao cần giới hạn dung lượng ảnh (2MB)?**
→ Tránh tốn dung lượng ổ đĩa, giảm thời gian tải trang và ngăn người dùng upload file quá lớn làm chậm hoặc quá tải server.

**15. Vì sao phải tạo tên file ngẫu nhiên khi lưu vào `uploads/doctors/`?**
→ Dùng `'doc_' . bin2hex(random_bytes(8)) . '.' . $ext` để tránh trùng tên ghi đè ảnh của bác sĩ khác và loại bỏ ký tự đặc biệt hoặc đường dẫn nguy hiểm (`../`) từ tên file gốc.

**16. Ảnh cũ được xử lý thế nào khi cập nhật hoặc xóa bác sĩ?**
→ Nếu cập nhật không chọn ảnh mới thì giữ nguyên `$existing['photo']`. Nếu có ảnh mới hoặc xóa bác sĩ, hàm `delete_unused_photo()` kiểm tra đường dẫn thuộc `uploads/doctors/` và đếm xem còn bác sĩ nào khác dùng chung ảnh đó không trước khi `@unlink()`.

---

## Nhóm 4: Database

**17. Khóa ngoại (Foreign Key) là gì?**
→ Là cột tham chiếu tới khóa chính của bảng khác để đảm bảo tính toàn vẹn dữ liệu, ví dụ `doctors.specialty_id` tham chiếu `specialties.id` và `appointments.doctor_id` tham chiếu `doctors.id`.

**18. Quan hệ giữa `specialties`, `doctors` và `appointments` trong MiniClinic là gì?**
→ Một chuyên khoa (`specialties`) có nhiều bác sĩ (`doctors`) – quan hệ `1-N`; một bác sĩ có nhiều lịch hẹn (`appointments`) – quan hệ `1-N`.

**19. Vì sao không thể xóa chuyên khoa đang có bác sĩ?**
→ Vì bảng `doctors` có khóa ngoại `specialty_id` trỏ tới `specialties.id`. Trong `api/specialties.php`, code kiểm tra `SELECT COUNT(*) FROM doctors WHERE specialty_id = ?`, nếu `> 0` thì trả về `409` để tránh làm hỏng dữ liệu bác sĩ.

**20. Vì sao không thể xóa bác sĩ đang có lịch hẹn?**
→ Vì bảng `appointments` có khóa ngoại `doctor_id` trỏ tới `doctors.id`. `api/doctors.php` kiểm tra trước, nếu đã có lịch hẹn thì chặn xóa (`409`) và gợi ý chuyển bác sĩ sang trạng thái `Ngưng hoạt động` (`is_active = 0`).

---

## Nhóm 5: Frontend

**21. Hệ thống thông báo Toast trong `admin/app.js` hoạt động thế nào?**
→ Hàm `showToast(message, type)` tạo một thẻ `div` động trong `#toastContainer` với class `toast-success` hoặc `toast-error`, hiển thị góc trên bên phải và tự xóa sau 3.5 giây, thay thế cho `alert()` gây gián đoạn trải nghiệm.

**22. Tìm kiếm và lọc bác sĩ hoạt động thế nào?**
→ Khi gõ vào ô tìm kiếm (`doctorSearch`) hoặc đổi bộ lọc chuyên khoa/trạng thái, `loadDoctors()` tạo `URLSearchParams` (`q`, `specialty_id`, `is_active`) và gọi lại `GET api/doctors.php?...` để lấy dữ liệu thật từ MySQL.

**23. Frontend xử lý lỗi API và chống XSS ra sao?**
→ Mọi phản hồi lỗi (`!response.ok || !payload.success`) đều ném `Error` để hiển thị qua `showToast(..., 'error')`. Khi render HTML từ dữ liệu DB, mọi chuỗi đều đi qua `escapeHtml()` để tránh XSS.

**24. Điều gì xảy ra nếu server PHP tắt hoặc mất kết nối API?**
→ `fetch()` ném exception, `apiRequest()` bắt lỗi và ném thông báo `'Không thể kết nối tới máy chủ API'`, giao diện hiện Toast màu đỏ thay vì giả lập thành công.

---

## Nhóm 6: Bảo mật và kiểm thử

**25. `require_admin()` hoạt động thế nào?**
→ Hàm trong `includes/helpers.php` kiểm tra `($_SESSION['user']['role'] ?? '') !== 'admin'`. Nếu chưa đăng nhập hoặc không phải quyền `admin`, API lập tức trả về HTTP `401` và dừng thực thi (`exit`).

**26. Session là gì và luồng đăng nhập Admin diễn ra ra sao?**
→ Session là phiên làm việc lưu trên server gắn với cookie `PHPSESSID` ở trình duyệt. Khi đăng nhập đúng `username`/`password` (`password_verify`), `api/auth.php` gọi `session_regenerate_id(true)` và lưu thông tin user vào `$_SESSION['user']`.

**27. Làm sao ngăn người chưa đăng nhập truy cập API quản trị?**
→ Cả `api/doctors.php`, `api/specialties.php`, `api/stats.php` và `api/appointments.php` đều gọi `require_admin()` ngay ở đầu file trước khi xử lý bất kỳ truy vấn nào.

**28. Hạn chế hiện tại của Phần B và hướng phát triển tiếp theo là gì?**
→ Hiện tại danh sách bác sĩ/chuyên khoa chưa phân trang phía server khi dữ liệu lớn và chưa tự nén kích thước ảnh khi upload; hướng phát triển tiếp theo là thêm phân trang (`page`, `limit`) và hỗ trợ cấu hình khung giờ làm việc riêng cho từng bác sĩ.
