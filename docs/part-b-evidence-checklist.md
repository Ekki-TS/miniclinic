# DANH SÁCH ẢNH MINH CHỨNG PHẦN B – MINICLINIC

> Lưu ý: Không sử dụng ảnh giả. Các ảnh dưới đây cần chụp từ hệ thống thật khi chạy trên trình duyệt và MySQL Workbench/phpMyAdmin.

| STT | Tên file gợi ý | Màn hình cần mở | Thao tác thực hiện | Kết quả cần thấy trên ảnh | Vị trí chèn trong báo cáo |
|---|---|---|---|---|---|
| 1 | `01-admin-login.png` | `http://localhost:8000/admin/` | Mở trang khi chưa đăng nhập | Form đăng nhập MiniClinic Admin (`username`, `password`) | Mục 2.3 & IV.1 |
| 2 | `02-admin-dashboard.png` | `http://localhost:8000/admin/` | Đăng nhập `admin / admin123` | 4 thẻ thống kê (Bác sĩ, Chuyên khoa, Hôm nay, Tổng lịch hẹn) | Mục 2.3 & IV.2 |
| 3 | `03-doctors-list.png` | Tab **Quản lý Bác sĩ** | Lọc/tìm kiếm danh sách bác sĩ | Bảng bác sĩ từ `seed.sql` kèm chuyên khoa, SĐT, trạng thái | Mục III.5 & IV.2 |
| 4 | `04-doctor-add-modal.png` | Modal **Thêm bác sĩ** | Nhập thông tin + chọn file ảnh | Form đầy đủ trường và ảnh xem trước (`preview`) | Mục III.7 & III.8 |
| 5 | `05-doctor-photo-preview.png` | Modal **Thêm/Sửa bác sĩ** | Chọn file ảnh `.jpg` / `.png` | Hình ảnh hiển thị rõ trong khung preview trước khi bấm Lưu | Mục IV.6 |
| 6 | `06-doctor-after-add.png` | Tab **Quản lý Bác sĩ** | Bấm **Lưu thông tin** | Toast xanh thành công + dòng bác sĩ mới kèm ảnh vừa upload | Mục IV.2 & IV.6 |
| 7 | `07-doctor-edit.png` | Modal **Cập nhật bác sĩ** | Bấm **Sửa** ở một bác sĩ | Thông tin cũ được điền sẵn và hiển thị ảnh hiện tại | Mục III.9 |
| 8 | `08-specialties-list.png` | Tab **Quản lý Chuyên khoa** | Mở tab Chuyên khoa | Bảng chuyên khoa kèm badge số lượng bác sĩ trực thuộc | Mục III.11 |
| 9 | `09-specialty-fk-warning.png` | Tab **Quản lý Chuyên khoa** | Bấm **Xóa** chuyên khoa đang có bác sĩ | Toast đỏ báo không thể xóa chuyên khoa đang có bác sĩ | Mục III.13 & IV.8 |
| 10 | `10-doctor-fk-warning.png` | Tab **Quản lý Bác sĩ** | Bấm **Xóa** bác sĩ đang có lịch hẹn | Toast đỏ báo không thể xóa bác sĩ đang có lịch hẹn | Mục III.10 & IV.8 |
| 11 | `11-mysql-data.png` | MySQL Workbench / phpMyAdmin | Chạy `SELECT * FROM doctors; SELECT * FROM specialties;` | Dữ liệu trong bảng MySQL khớp với giao diện Admin | Mục IV.2 |
| 12 | `12-appointments-tab.png` | Tab **Lịch hẹn khám** | Mở tab Lịch hẹn, thử duyệt/hủy | Bảng lịch hẹn thật với trạng thái Chờ duyệt / Đã duyệt / Đã hủy | Mục III.15 |
