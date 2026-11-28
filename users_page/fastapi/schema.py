"""
Pydantic schemas for data validation and serialization.
"""

from typing import List, Optional, Any
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


# =============================================================================
# Department Schemas
# =============================================================================
class DepartmentBase(BaseModel):
    id: str
    name: str
    icon: Optional[str] = "fa-stethoscope"
    desc: Optional[str] = None

class DepartmentOut(DepartmentBase):
    model_config = ConfigDict(from_attributes=True)


# =============================================================================
# Doctor Schemas
# =============================================================================
class DoctorOut(BaseModel):
    id: str
    name: str
    title: Optional[str] = None
    departmentId: str = Field(validation_alias="department_id")
    departmentName: Optional[str] = Field(default=None, validation_alias="department_name")
    room: Optional[str] = None
    experience: Optional[str] = None
    phone: Optional[str] = None
    rating: float = 5.0
    reviewCount: int = Field(default=0, validation_alias="review_count")
    available: bool = True
    avatar: Optional[str] = None
    priceStandard: int = Field(default=150000, validation_alias="price_standard")
    pricePriority: int = Field(default=350000, validation_alias="price_priority")
    bio: Optional[str] = None
    education: Optional[List[str]] = None
    specialties: Optional[List[str]] = None
    schedule: Optional[str] = None
    reviews: Optional[List[Any]] = None

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)


# =============================================================================
# TimeSlot Schemas
# =============================================================================
class SlotOut(BaseModel):
    id: str
    time: str
    slot: Optional[str] = None
    period: str  # "morning" | "afternoon"
    available: bool
    remaining: int = 1


# =============================================================================
# Appointment Schemas
# =============================================================================
class AppointmentCreate(BaseModel):
    patientName: str = Field(..., min_length=2, description="Họ và tên bệnh nhân")
    phone: str = Field(..., min_length=9, description="Số điện thoại liên hệ")
    dob: Optional[str] = None
    gender: Optional[str] = "Nam"
    email: Optional[str] = None
    address: Optional[str] = None
    departmentId: str
    doctorId: Optional[str] = None
    type: Optional[str] = "standard"  # "standard" | "priority"
    date: str  # YYYY-MM-DD
    timeSlot: str  # "08:00 - 08:30"
    symptoms: Optional[str] = None


class AppointmentOut(BaseModel):
    id: str
    patientName: str = Field(validation_alias="patient_name")
    phone: str
    dob: Optional[str] = None
    gender: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    departmentId: str = Field(validation_alias="department_id")
    departmentName: Optional[str] = Field(default=None, validation_alias="department_name")
    doctorId: Optional[str] = Field(default=None, validation_alias="doctor_id")
    doctorName: Optional[str] = Field(default=None, validation_alias="doctor_name")
    room: Optional[str] = None
    isRandomDoctor: bool = Field(default=False, validation_alias="is_random_doctor")
    type: str = "standard"
    date: str
    timeSlot: str = Field(validation_alias="time_slot")
    fee: int = 150000
    status: str = "waiting"
    diagnosis: Optional[str] = None
    symptoms: Optional[str] = None
    createdAt: Optional[datetime] = Field(default=None, validation_alias="created_at")

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)


# =============================================================================
# General Response Wrapper
# =============================================================================
class ApiResponse(BaseModel):
    status: int = 200
    success: bool = True
    message: Optional[str] = None
    data: Optional[Any] = None
