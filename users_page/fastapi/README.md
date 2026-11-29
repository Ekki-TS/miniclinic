# HealthCare Clinic - FastAPI Backend

Hệ thống Backend FastAPI cho Phòng khám Đa khoa Quốc tế HealthCare, kết nối trực tiếp với MySQL Database `pre_order`.

## 1. Cấu Trúc Thư Mục

```
fastapi/
│── database.py       # Khởi tạo SQLAlchemy Engine, SessionLocal, Base & get_db
│── model.py          # SQLAlchemy Models (departments, doctors, appointments)
│── schema.py         # Pydantic Schemas validate dữ liệu đầu vào & đầu ra
│── service.py        # Business logic: lọc bác sĩ, xếp ngẫu nhiên khám thường, tạo lịch, hủy lịch
│── main.py           # FastAPI App, CORS Middleware & các API Endpoints
│── requirements.txt  # Thư viện phụ thuộc
└── README.md         # Hướng dẫn sử dụng
```

## 2. Chuỗi Kết Nối Cơ Sở Dữ Liệu
Cấu hình qua biến môi trường DATABASE_URL (không lưu mật khẩu trong code):
```
mysql+pymysql://root:<YOUR_PASSWORD>@localhost:3306/miniclinic
```

## 3. Cách Khởi Chạy Backend

### Cách 1: Sử dụng file chạy nhanh (Windows)
Nhấp đúp chuột vào file:
```
d:\laptrinhweb\run_backend.bat
```

### Cách 2: Khởi chạy bằng dòng lệnh
```bash
cd d:\laptrinhweb\fastapi
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

Sau khi chạy:
- **Tài liệu Swagger UI tương tác**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **Tài liệu ReDoc**: [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)
- **Kiểm tra trạng thái**: [http://127.0.0.1:8000/api/health](http://127.0.0.1:8000/api/health)

## 4. Danh Sách Các REST API Endpoints

| Phương thức | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/api/departments` | Lấy danh sách 8 chuyên khoa |
| `GET` | `/api/doctors` | Lấy danh sách bác sĩ (lọc chuyên khoa, tìm kiếm, sắp xếp) |
| `GET` | `/api/doctors/{id}` | Lấy chi tiết hồ sơ 1 bác sĩ |
| `GET` | `/api/available-slots` | Khung giờ khám còn trống theo bác sĩ & ngày |
| `POST` | `/api/appointments` | Đặt lịch khám mới (Tự chọn bác sĩ ngẫu nhiên với Khám Thường) |
| `GET` | `/api/appointments` | Tra cứu lịch hẹn theo số điện thoại hoặc mã phiếu |
| `GET` | `/api/appointments/{id}` | Xem chi tiết 1 phiếu khám |
| `PATCH` | `/api/appointments/{id}/cancel` | Hủy lịch hẹn |
