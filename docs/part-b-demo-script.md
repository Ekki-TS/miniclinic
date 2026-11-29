# KỊCH BẢN VIDEO DEMO PHẦN B – MINICLINIC (2–3 PHÚT)

**Tổng thời lượng:** 2 phút 45 giây  
**Chuẩn bị trước khi quay:**
- Đã import `database/schema.sql` và `database/seed.sql` vào MySQL, cập nhật mật khẩu đúng trong `config/db.local.php`.
- Đã chạy `php -S localhost:8000` (hoặc bật Apache + MySQL trên XAMPP).
- Mở sẵn trình duyệt ở `http://localhost:8000/admin/` và 1 tab MySQL Workbench / phpMyAdmin.
- Chuẩn bị sẵn 1 ảnh mẫu `.jpg` hoặc `.png` (< 2MB) trên Desktop.

---

| Thời gian | Thao tác | Lời thoại | Kết quả cần hiển thị |
|---|---|---|---|
| **0:00 – 0:20** | **Mở đầu & Giới thiệu:** Mở màn hình đăng nhập `admin/` | "Em chào thầy/cô và các bạn. Đây là phần demo hệ thống đặt lịch khám MiniClinic, em phụ trách Phần B gồm quản trị bác sĩ, chuyên khoa và giao diện Admin." | Trang đăng nhập `MiniClinic Admin` hiển thị gọn, rõ ràng. |
| **0:20 – 0:40** | **Đăng nhập Admin & Dashboard:** Nhập `admin` / `admin123`, bấm **Đăng nhập** | "Trước tiên em đăng nhập bằng tài khoản quản trị viên để tạo phiên Session. Nếu chưa đăng nhập, mọi API quản trị đều bị hàm `require_admin()` chặn với mã 401." | Toast xanh "Đăng nhập thành công", hiện 4 thẻ thống kê và bảng danh sách bác sĩ. |
| **0:40 – 1:00** | **Tìm kiếm & Lọc bác sĩ:** Gõ từ khóa vào ô tìm kiếm, chọn lọc chuyên khoa | "Chuyển sang phần quản lý bác sĩ, danh sách được lấy từ MySQL qua `api/doctors.php`. Em có thể tìm nhanh theo tên, số điện thoại hoặc lọc theo chuyên khoa và trạng thái." | Bảng cập nhật ngay theo từ khóa và bộ lọc. |
| **1:00 – 1:35** | **Thêm bác sĩ & Upload ảnh:** Bấm **+ Thêm bác sĩ**, điền thông tin, chọn ảnh mẫu, bấm **Lưu thông tin** | "Tiếp theo em thêm một bác sĩ mới và chọn ảnh đại diện. Giao diện xem trước ảnh ngay lập tức. Ở backend, PHP kiểm tra MIME thực tế bằng `finfo` và `getimagesize`, giới hạn 2MB rồi lưu vào `uploads/doctors/`." | Ảnh xem trước hiện trong modal; bấm Lưu hiện Toast thành công và dòng bác sĩ mới kèm ảnh. |
| **1:35 – 1:55** | **Sửa & Xóa bác sĩ:** Bấm **Sửa** đổi SĐT (giữ nguyên ảnh cũ), sau đó bấm **Xóa** bác sĩ vừa tạo | "Khi cập nhật mà không chọn ảnh mới, hệ thống giữ nguyên ảnh cũ. Khi xóa bác sĩ chưa có lịch hẹn, hệ thống xóa bản ghi và dọn luôn file ảnh không còn dùng." | Thông tin cập nhật đúng; sau khi xóa, bác sĩ biến mất khỏi bảng. |
| **1:55 – 2:25** | **Quản lý Chuyên khoa & Khóa ngoại:** Sang tab **Quản lý Chuyên khoa**, thêm 1 chuyên khoa mới, rồi thử **Xóa** chuyên khoa đang có bác sĩ | "Tiếp theo là phần quản lý chuyên khoa. Em thêm mới một chuyên khoa thành công. Nếu thử xóa chuyên khoa đang có bác sĩ, API `specialties.php` kiểm tra khóa ngoại và chặn lại với mã 409." | Chuyên khoa mới thêm thành công; xóa chuyên khoa có bác sĩ hiện Toast đỏ cảnh báo. |
| **2:25 – 2:45** | **Xác nhận MySQL & Kết thúc:** Mở tab MySQL Workbench / phpMyAdmin chạy `SELECT` bảng `doctors` và `specialties` | "Kiểm tra lại trong MySQL cho thấy toàn bộ dữ liệu đều được lưu thực tế. Phần trình bày của em đến đây là hết, cảm ơn thầy/cô và các bạn đã lắng nghe." | Dữ liệu trong bảng MySQL khớp hoàn toàn với giao diện Admin. |
