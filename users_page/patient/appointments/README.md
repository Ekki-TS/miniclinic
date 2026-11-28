# Appointments Module (Thanh Lịch Hẹn Của Bạn)

Thư mục chứa toàn bộ giao diện và logic của thành phần **"Các Lịch Hẹn Của Bạn"** (Right Drawer & Floating Launcher).

## Cấu trúc thư mục
- `appointments.css`: Toàn bộ CSS phong cách giao diện (Nút nổi bên phải, Drawer kéo ra từ cạnh phải, Bộ lọc thẻ Sắp tới / Đã khám, Phân trang 5 lịch/trang).
- `appointments.js`: Tự động khởi tạo DOM (nếu trang chưa có), quản lý trạng thái, nạp **10 dữ liệu lịch khám ảo chuẩn** (5 sắp tới + 5 đã khám), lọc và phân trang chính xác 5 lịch mỗi trang.

## Dữ liệu lịch khám mẫu (10 Mock Appointments)
- `PK-1021`: BS. CKII Nguyễn Văn An (Khoa Nội Tổng Quát) - Chờ khám
- `PK-1022`: PGS. TS. BS Lê Hoàng Quân (Khoa Tim Mạch) - Chờ khám
- `PK-1023`: ThS. BS Đỗ Thị Thúy Hằng (Khoa Nhi) - Chờ khám
- `PK-1024`: BS. CKI Phan Kim Oanh (Khoa Da Liễu) - Chờ khám
- `PK-1025`: ThS. BS Nguyễn Quỳnh Trang (Khoa Sản Phụ Khoa) - Chờ khám
- `PK-1026`: BS. CKII Hoàng Đình Trọng (Khoa Tai Mũi Họng) - Đã khám (Viêm xoang hàm sàng cấp)
- `PK-1027`: BS. CKII Bùi Văn Hùng (Khoa Ngoại & Chấn Thương) - Đã khám (Thoái hóa khớp gối độ 2)
- `PK-1028`: ThS. BS Đặng Hoài Nam (Khoa Mắt) - Đã khám (Cận loạn thị 2.5 độ)
- `PK-1029`: ThS. BS Trần Minh Đức (Khoa Nội Tổng Quát) - Đã khám (Trào ngược dạ dày thực quản GERD)
- `PK-1030`: BS. CKI Vũ Quốc Bảo (Khoa Nhi) - Đã khám (Thiếu vi chất và còi xương nhẹ)

## Cách tích hợp vào bất kỳ trang nào
Chỉ cần nhúng 2 dòng:
```html
<link rel="stylesheet" href="appointments/appointments.css">
<!-- Đặt trước script.js -->
<script src="appointments/appointments.js"></script>
```

Module sẽ tự động tạo nút nổi bên phải và bảng trượt lịch hẹn mà không cần thêm bất kỳ thẻ HTML thủ công nào.
