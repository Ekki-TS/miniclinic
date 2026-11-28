"""
SQLAlchemy ORM models for HealthCare Clinic.
Fully typed with SQLAlchemy 2.0 Mapped & mapped_column for full Pylance / IDE compatibility.
Tables:
- departments
- doctors
- appointments
"""

import sys
import os
from typing import Optional, List, Any
from datetime import datetime
from sqlalchemy import (
    String, Integer, Float, Boolean, Text, JSON, DateTime, ForeignKey
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

try:
    from database import Base
except ImportError:
    from .database import Base


class Department(Base):
    __tablename__ = "departments"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    icon: Mapped[Optional[str]] = mapped_column(String(100), default="fa-stethoscope", nullable=True)
    desc: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Relationships
    doctors: Mapped[List["Doctor"]] = relationship("Doctor", back_populates="department", cascade="all, delete-orphan")
    appointments: Mapped[List["Appointment"]] = relationship("Appointment", back_populates="department")


class Doctor(Base):
    __tablename__ = "doctors"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    title: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    department_id: Mapped[str] = mapped_column(String(50), ForeignKey("departments.id", ondelete="CASCADE"), nullable=False, index=True)
    department_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    room: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    experience: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    phone: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    rating: Mapped[float] = mapped_column(Float, default=5.0)
    review_count: Mapped[int] = mapped_column(Integer, default=0)
    available: Mapped[bool] = mapped_column(Boolean, default=True)
    avatar: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    price_standard: Mapped[int] = mapped_column(Integer, default=150000)
    price_priority: Mapped[int] = mapped_column(Integer, default=350000)
    bio: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    education: Mapped[Optional[Any]] = mapped_column(JSON, nullable=True)
    specialties: Mapped[Optional[Any]] = mapped_column(JSON, nullable=True)
    schedule: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    reviews: Mapped[Optional[Any]] = mapped_column(JSON, nullable=True)

    # Relationships
    department: Mapped[Optional["Department"]] = relationship("Department", back_populates="doctors")
    appointments: Mapped[List["Appointment"]] = relationship("Appointment", back_populates="doctor")


class Appointment(Base):
    __tablename__ = "appointments"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, index=True)  # e.g. "PK-1021"
    patient_name: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    dob: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    gender: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    email: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    address: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    department_id: Mapped[str] = mapped_column(String(50), ForeignKey("departments.id"), nullable=False, index=True)
    department_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    doctor_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("doctors.id"), nullable=True, index=True)
    doctor_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    room: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    is_random_doctor: Mapped[bool] = mapped_column(Boolean, default=False)

    type: Mapped[str] = mapped_column(String(50), default="standard")  # "standard" | "priority"
    date: Mapped[str] = mapped_column(String(50), nullable=False, index=True)  # YYYY-MM-DD
    time_slot: Mapped[str] = mapped_column(String(50), nullable=False)  # "08:00 - 08:30"
    fee: Mapped[int] = mapped_column(Integer, default=150000)
    status: Mapped[str] = mapped_column(String(50), default="waiting")  # "waiting", "in_progress", "completed", "cancelled"
    diagnosis: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    symptoms: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # Relationships
    department: Mapped[Optional["Department"]] = relationship("Department", back_populates="appointments")
    doctor: Mapped[Optional["Doctor"]] = relationship("Doctor", back_populates="appointments")
