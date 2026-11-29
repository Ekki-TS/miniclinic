# KỊCH BẢN VIDEO DEMO PHẦN B – MINICLINIC (2–3 PHÚT)

**Tổng thời lượng dự kiến:** 2 phút 40 giây  
**Chuẩn bị trước khi quay:**
- Đã import `database/schema.sql` và `database/seed.sql` vào MySQL.
- Đã bật Apache + MySQL (hoặc `php -S localhost:8000`).
- Mở sẵn trình duyệt ở `http://localhost/miniclinic/admin/` (hoặc `http://localhost:8000/admin/`) và 1 tab MySQL Workbench/phpMyAdmin.
- Chuẩn bị sẵn 1 ảnh mẫu (`.jpg` hoặc `.png`, dưới 2MB) trên Desktop để upload.

---

| Thời gian | Phần trình diễn | Thao tác trên màn hình | Lời thoại ngắn gọn | Kết quả cần thấy trên màn hình |
|---|---|---|---|---|
| **0:00 – 0:25** | 1. Đăng nhập Admin | Mở trang `admin/`, nhập `admin` / `admin123`, bấm **Đăng nhập**. | "Chào thầy/cô và các bạn, đây là phần B quản trị hệ thống MiniClinic. Trước tiên em đăng nhập bằng tài khoản quản trị viên để xác thực session." | Toast "Đăng nhập thành công", chuyển vào Dashboard với 4 thẻ thống kê. |
| **0:25 – 0:45** | 2. Xem danh sách bác sĩ | Chỉ vào bảng **Danh sách Bác sĩ**, thử gõ từ khóa vào ô tìm kiếm hoặc lọc theo chuyên khoa. | "Sau khi đăng nhập, giao diện tải danh sách bác sĩ từ MySQL qua API `doctors.php`, hỗ trợ tìm kiếm và lọc theo chuyên khoa." | Bảng hiển thị đúng 4 bác sĩ mẫu từ `seed.sql`, lọc hoạt động mượt. |
| **0:45 – 1:20** | 3. Thêm bác sĩ & upload ảnh | Bấm **+ Thêm bác sĩ**, nhập họ tên, chọn chuyên khoa, nhập SĐT, chọn file ảnh mẫu, bấm **Lưu thông tin**. | "Tiếp theo em thêm một bác sĩ mới kèm upload ảnh đại diện. Backend kiểm tra MIME type thực tế, giới hạn 2MB và lưu vào thư mục `uploads/doctors`." | Modal hiển thị ảnh xem trước; sau khi lưu hiện Toast thành công và bác sĩ mới xuất hiện trên bảng kèm ảnh. |
| **1:20 – 1:45** | 4. Sửa thông tin bác sĩ | Bấm **Sửa** ở bác sĩ vừa tạo, đổi số điện thoại hoặc mô tả (không chọn ảnh mới), bấm **Lưu**. | "Khi cập nhật thông tin mà không chọn ảnh mới, API giữ nguyên ảnh cũ của bác sĩ và cập nhật các trường còn lại." | Thông tin mới cập nhật ngay trên bảng, ảnh cũ vẫn giữ nguyên. |
| **1:45 – 2:05** | 5. Xóa bác sĩ | Bấm **Xóa** ở bác sĩ vừa tạo và xác nhận. | "Khi xóa bác sĩ chưa có lịch hẹn, hệ thống xóa bản ghi trong database đồng thời dọn dẹp file ảnh không còn sử dụng." | Toast "Xóa bác sĩ thành công", dòng bác sĩ biến mất khỏi bảng. |
| **2:05 – 2:25** | 6. Quản lý chuyên khoa | Chuyển sang tab **Quản lý Chuyên khoa**. Thêm 1 chuyên khoa mới, sau đó thử bấm **Xóa** một chuyên khoa đang có bác sĩ (như Nội tổng quát). | "Ở phần chuyên khoa, hệ thống hỗ trợ thêm/sửa/xóa. Đặc biệt khi xóa chuyên khoa đang có bác sĩ, API `specialties.php` kiểm tra khóa ngoại và chặn thao tác." | Chuyên khoa mới thêm thành công; xóa chuyên khoa đang có bác sĩ hiện thông báo lỗi màu đỏ rõ ràng. |
| **2:25 – 2:40** | 7. Xác nhận Database | Chuyển sang tab phpMyAdmin / MySQL Workbench, chạy lại `SELECT` trên bảng `specialties` và `doctors`. | "Cuối cùng em kiểm tra lại trên MySQL để xác nhận mọi thay đổi từ giao diện Admin đều đã được lưu trực tiếp vào cơ sở dữ liệu thật." | Dữ liệu trong bảng MySQL khớp hoàn toàn với giao diện Admin. |
