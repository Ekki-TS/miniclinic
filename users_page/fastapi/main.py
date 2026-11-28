"""
HealthCare Clinic REST API
FastAPI Backend Application
"""

import sys
import os
from typing import Optional, List
from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI, Depends, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

# Add current directory to sys.path
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

try:
    from database import engine, Base, get_db, SessionLocal
    import model
    import schema
    import service
except ImportError:
    from .database import engine, Base, get_db, SessionLocal
    from . import model, schema, service


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan event to create tables and seed initial data on startup."""
    print("[HealthCare API] Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        service.seed_initial_data(db)
        print("[HealthCare API] Database tables and initial seed data ready!")
    except Exception as e:
        print(f"[HealthCare API] Seed warning: {e}")
    finally:
        db.close()
        
    yield
    print("[HealthCare API] Shutting down...")


app = FastAPI(
    title="HealthCare Clinic REST API",
    description="Hệ thống Backend FastAPI cho Phòng khám Đa khoa Quốc tế HealthCare.",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for all frontend origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =============================================================================
# HEALTH CHECK & WELCOME
# =============================================================================
@app.get("/", tags=["General"])
def root():
    return {
        "status": 200,
        "success": True,
        "service": "HealthCare Clinic REST API",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/api/health", tags=["General"])
def health_check(db: Session = Depends(get_db)):
    try:
        dept_count = db.query(model.Department).count()
        doc_count = db.query(model.Doctor).count()
        apt_count = db.query(model.Appointment).count()
        return {
            "status": "healthy",
            "database": "connected",
            "counts": {
                "departments": dept_count,
                "doctors": doc_count,
                "appointments": apt_count
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database connection error: {str(e)}"
        )


# =============================================================================
# DEPARTMENTS ENDPOINTS
# =============================================================================
@app.get("/api/departments", response_model=schema.ApiResponse, tags=["Departments"])
def get_departments(db: Session = Depends(get_db)):
    """Lấy danh sách các chuyên khoa khám bệnh."""
    departments = service.get_departments(db)
    data = [schema.DepartmentOut.model_validate(d) for d in departments]
    return {
        "status": 200,
        "success": True,
        "message": "Lấy danh sách chuyên khoa thành công",
        "data": data
    }


# =============================================================================
# DOCTORS ENDPOINTS
# =============================================================================
@app.get("/api/doctors", response_model=schema.ApiResponse, tags=["Doctors"])
def get_doctors(
    department: Optional[str] = Query(None, description="Lọc theo mã chuyên khoa"),
    search: Optional[str] = Query(None, description="Từ khóa tìm kiếm tên, học vị, triệu chứng"),
    sort: Optional[str] = Query("default", description="Sắp xếp: 'rating' hoặc 'exp'"),
    limit: Optional[int] = Query(None, description="Giới hạn số lượng bác sĩ"),
    db: Session = Depends(get_db)
):
    """Lấy danh sách đội ngũ bác sĩ với các tùy chọn lọc, tìm kiếm và sắp xếp."""
    doctors = service.get_doctors(
        db,
        department_id=department,
        search=search,
        sort=sort,
        limit=limit
    )
    data = [schema.DoctorOut.model_validate(doc) for doc in doctors]
    return {
        "status": 200,
        "success": True,
        "total": len(data),
        "data": data
    }


@app.get("/api/doctors/{doctor_id}", response_model=schema.ApiResponse, tags=["Doctors"])
def get_doctor_detail(doctor_id: str, db: Session = Depends(get_db)):
    """Lấy thông tin chi tiết hồ sơ một bác sĩ theo mã."""
    doctor = service.get_doctor_by_id(db, doctor_id)
    if not doctor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Không tìm thấy bác sĩ với mã '{doctor_id}'!"
        )
    return {
        "status": 200,
        "success": True,
        "data": schema.DoctorOut.model_validate(doctor)
    }


# =============================================================================
# TIME SLOTS ENDPOINTS
# =============================================================================
@app.get("/api/available-slots", tags=["TimeSlots"])
def get_available_slots(
    doctorId: Optional[str] = Query(None, description="Mã bác sĩ"),
    departmentId: Optional[str] = Query(None, description="Mã chuyên khoa"),
    date: Optional[str] = Query(None, description="Ngày khám (YYYY-MM-DD)"),
    db: Session = Depends(get_db)
):
    """Lấy danh sách khung giờ khám và kiểm tra tình trạng còn trống theo thời gian thực."""
    slots = service.get_available_slots(
        db,
        doctor_id=doctorId,
        department_id=departmentId,
        date_str=date
    )
    available_count = sum(1 for s in slots if s["available"])
    return {
        "status": 200,
        "success": True,
        "total": len(slots),
        "data": slots,
        "slots": slots,
        "summary": {
            "availableCount": available_count,
            "totalSlots": len(slots)
        }
    }


# =============================================================================
# APPOINTMENTS ENDPOINTS
# =============================================================================
@app.post("/api/appointments", status_code=status.HTTP_201_CREATED, tags=["Appointments"])
def create_appointment(payload: schema.AppointmentCreate, db: Session = Depends(get_db)):
    """
    Đặt lịch khám bệnh mới:
    - Với Khám Thường (standard): Hệ thống tự động chọn ngẫu nhiên bác sĩ trong chuyên khoa.
    - Với Khám Ưu Tiên (priority): Bệnh nhân được chọn bác sĩ trực tiếp.
    - Lưu trực tiếp thông tin vào cơ sở dữ liệu MySQL.
    """
    try:
        apt = service.create_appointment(db, payload)
        apt_dict = schema.AppointmentOut.model_validate(apt).model_dump()
        
        doc_obj = service.get_doctor_by_id(db, apt.doctor_id) if apt.doctor_id else None
        doc_dict = schema.DoctorOut.model_validate(doc_obj).model_dump() if doc_obj else {
            "name": apt.doctor_name,
            "room": apt.room,
            "title": "Bác sĩ phụ trách"
        }
        
        return {
            "status": 201,
            "success": True,
            "message": "Đặt lịch hẹn khám bệnh thành công!",
            "data": apt_dict,
            "appointment": apt_dict,
            "assignedDoctor": doc_dict,
            "isRandomDoctor": apt.is_random_doctor
        }
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Lỗi đặt lịch: {str(e)}")


@app.get("/api/appointments", response_model=schema.ApiResponse, tags=["Appointments"])
def get_appointments(
    phone: Optional[str] = Query(None, description="Số điện thoại bệnh nhân"),
    code: Optional[str] = Query(None, description="Mã phiếu hẹn (VD: PK-1021)"),
    id: Optional[str] = Query(None, description="Mã phiếu hẹn (tương đương code)"),
    status_filter: Optional[str] = Query(None, alias="status", description="Trạng thái lịch hẹn"),
    db: Session = Depends(get_db)
):
    """Tra cứu danh sách lịch hẹn theo số điện thoại hoặc mã phiếu khám."""
    lookup_code = code or id
    appointments = service.get_appointments(
        db,
        phone=phone,
        code=lookup_code,
        status=status_filter
    )
    data = [schema.AppointmentOut.model_validate(apt) for apt in appointments]
    return {
        "status": 200,
        "success": True,
        "total": len(data),
        "data": data
    }


@app.get("/api/appointments/{appointment_id}", response_model=schema.ApiResponse, tags=["Appointments"])
def get_appointment_by_id(appointment_id: str, db: Session = Depends(get_db)):
    """Lấy thông tin chi tiết một phiếu hẹn theo mã."""
    apt = service.get_appointment_by_id(db, appointment_id)
    if not apt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Không tìm thấy lịch hẹn với mã '{appointment_id}'!"
        )
    return {
        "status": 200,
        "success": True,
        "data": schema.AppointmentOut.model_validate(apt)
    }


@app.patch("/api/appointments/{appointment_id}/cancel", response_model=schema.ApiResponse, tags=["Appointments"])
@app.put("/api/appointments/{appointment_id}/cancel", response_model=schema.ApiResponse, tags=["Appointments"])
def cancel_appointment(appointment_id: str, db: Session = Depends(get_db)):
    """Hủy lịch hẹn khám bệnh."""
    apt = service.cancel_appointment(db, appointment_id)
    if not apt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Không tìm thấy lịch hẹn với mã '{appointment_id}' để hủy!"
        )
    return {
        "status": 200,
        "success": True,
        "message": f"Đã hủy lịch hẹn {appointment_id} thành công!",
        "data": schema.AppointmentOut.model_validate(apt)
    }


@app.post("/api/init-db", response_model=schema.ApiResponse, tags=["General"])
def force_init_db(db: Session = Depends(get_db)):
    """Tiện ích nạp lại dữ liệu ban đầu cho database."""
    Base.metadata.create_all(bind=engine)
    service.seed_initial_data(db)
    return {
        "status": 200,
        "success": True,
        "message": "Khởi tạo dữ liệu cơ sở dữ liệu MySQL thành công!"
    }


if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
