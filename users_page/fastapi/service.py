"""
Business logic and service layer for HealthCare Clinic.
"""

import sys
import os
import random
from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import or_

# Thêm đường dẫn thư mục hiện tại để tương thích hoàn toàn khi chạy hoặc import
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

try:
    import model
    import schema
except ImportError:
    from . import model, schema


# =============================================================================
# STANDARD TIME SLOTS TEMPLATE
# =============================================================================
STANDARD_SLOTS = [
    {"id": "slot-1", "time": "08:00 - 08:30", "period": "morning"},
    {"id": "slot-2", "time": "08:30 - 09:00", "period": "morning"},
    {"id": "slot-3", "time": "09:00 - 09:30", "period": "morning"},
    {"id": "slot-4", "time": "09:30 - 10:00", "period": "morning"},
    {"id": "slot-5", "time": "10:00 - 10:30", "period": "morning"},
    {"id": "slot-6", "time": "13:30 - 14:00", "period": "afternoon"},
    {"id": "slot-7", "time": "14:00 - 14:30", "period": "afternoon"},
    {"id": "slot-8", "time": "14:30 - 15:00", "period": "afternoon"},
    {"id": "slot-9", "time": "15:00 - 15:30", "period": "afternoon"},
    {"id": "slot-10", "time": "15:30 - 16:00", "period": "afternoon"},
]


# =============================================================================
# 1. DATABASE SEEDING
# =============================================================================
INITIAL_DEPARTMENTS = [
    {"id": "noi-tong-quat", "name": "Khoa Nội Tổng Quát", "icon": "fa-stethoscope", "desc": "Khám và điều trị các bệnh lý nội khoa người lớn, tiêu hóa, hô hấp"},
    {"id": "tim-mach", "name": "Khoa Tim Mạch", "icon": "fa-heart-pulse", "desc": "Chuyên sâu chẩn đoán và điều trị bệnh lý tim mạch, huyết áp, mạch vành"},
    {"id": "nhi-khoa", "name": "Khoa Nhi", "icon": "fa-baby", "desc": "Khám, tư vấn dinh dưỡng và chăm sóc sức khỏe toàn diện cho trẻ em"},
    {"id": "tai-mui-hong", "name": "Khoa Tai Mũi Họng", "icon": "fa-ear-listen", "desc": "Khám nội soi, điều trị các bệnh viêm xoang, thanh quản, họng, tai"},
    {"id": "da-lieu", "name": "Khoa Da Liễu", "icon": "fa-wand-magic-sparkles", "desc": "Điều trị bệnh lý da liễu và chăm sóc thẩm mỹ y khoa kỹ thuật cao"},
    {"id": "mat", "name": "Khoa Mắt", "icon": "fa-eye", "desc": "Đo thị lực khúc xạ, khám và điều trị chuyên sâu các bệnh về mắt"},
    {"id": "ngoai-chan-thuong", "name": "Khoa Ngoại & Chấn Thương", "icon": "fa-bone", "desc": "Phẫu thuật ngoại khoa, cơ xương khớp và phục hồi chấn thương"},
    {"id": "san-phu-khoa", "name": "Khoa Sản Phụ Khoa", "icon": "fa-person-breastfeeding", "desc": "Khám thai định kỳ, siêu âm 4D, tư vấn sức khỏe phụ nữ toàn diện"}
]

INITIAL_DOCTORS = [
    {
        "id": "doc-001",
        "name": "BS. CKII Nguyễn Văn An",
        "title": "Bác sĩ Chuyên khoa II - Trưởng Khoa Nội",
        "department_id": "noi-tong-quat",
        "department_name": "Khoa Nội Tổng Quát",
        "room": "Phòng 101 - Tầng 1",
        "experience": "18 năm kinh nghiệm",
        "phone": "0903 111 222",
        "rating": 4.9,
        "review_count": 142,
        "available": True,
        "avatar": "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80",
        "price_standard": 150000,
        "price_priority": 350000,
        "bio": "Bác sĩ CKII Nguyễn Văn An từng tu nghiệp chuyên sâu về Nội tiêu hóa và gan mật tại Bệnh viện Đại học Tokyo (Nhật Bản). Hơn 18 năm cống hiến trong công tác khám chữa bệnh nội khoa tổng quát và tầm soát bệnh lý mạn tính.",
        "education": [
            "Tốt nghiệp Bác sĩ Đa khoa - Đại học Y Dược TP.HCM (2006)",
            "Bác sĩ Chuyên khoa I Nội Tổng quát (2011)",
            "Bác sĩ Chuyên khoa II Nội Tổng quát - ĐH Y Dược (2018)",
            "Chứng chỉ Nội soi Tiêu hóa Can thiệp nâng cao (Nhật Bản - 2021)"
        ],
        "specialties": [
            "Bệnh lý dạ dày, trào ngược dạ dày thực quản (GERD)",
            "Rối loạn chuyển hóa: Đái tháo đường, mỡ máu cao, gout",
            "Bệnh gan nhiễm mỡ, viêm gan siêu vi B, C",
            "Khám và tầm soát sức khỏe tổng quát định kỳ"
        ],
        "schedule": "Thứ 2 - Thứ 7 (Sáng: 07:30 - 11:30 | Chiều: 13:30 - 17:00)",
        "reviews": [
            {"patient": "Trần Minh H.", "rating": 5, "date": "15/11/2026", "comment": "Bác sĩ An giải thích rất chi tiết và nhẹ nhàng, kê đơn chuẩn xác chỉ sau 3 ngày triệu chứng ợ hơi giảm hẳn."},
            {"patient": "Lê Hoàng P.", "rating": 5, "date": "02/11/2026", "comment": "Phòng khám sạch đẹp, bác sĩ hỏi han bệnh sử rất cẩn thận, dặn dò chế độ ăn chu đáo."}
        ]
    },
    {
        "id": "doc-002",
        "name": "ThS. BS Trần Minh Đức",
        "title": "Thạc sĩ - Bác sĩ Nội trú",
        "department_id": "noi-tong-quat",
        "department_name": "Khoa Nội Tổng Quát",
        "room": "Phòng 102 - Tầng 1",
        "experience": "10 năm kinh nghiệm",
        "phone": "0903 222 333",
        "rating": 4.8,
        "review_count": 98,
        "available": True,
        "avatar": "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&auto=format&fit=crop&q=80",
        "price_standard": 150000,
        "price_priority": 350000,
        "bio": "Thạc sĩ Trần Minh Đức tốt nghiệp Bác sĩ Nội trú loại giỏi, có nhiều công trình nghiên cứu về kiểm soát huyết áp và bệnh lý hô hấp mạn tính ở người cao tuổi.",
        "education": [
            "Bác sĩ Nội trú Nội khoa - Đại học Y Hà Nội (2016)",
            "Thạc sĩ Y khoa - Chuyên ngành Nội khoa (2018)",
            "Chứng chỉ Siêu âm Tổng quát và Điện tâm đồ nâng cao"
        ],
        "specialties": [
            "Tăng huyết áp và bệnh lý mạch máu ngoại biên",
            "Viêm phế quan mạn tính, Hen phế quản người lớn",
            "Rối loạn tiền đình và đau đầu mạn tính"
        ],
        "schedule": "Thứ 2 - Thứ 6 (Sáng: 08:00 - 12:00 | Chiều: 13:30 - 17:30)",
        "reviews": [
            {"patient": "Vũ Thị M.", "rating": 5, "date": "20/11/2026", "comment": "Bác sĩ Đức trẻ nhưng rất tâm lý, lắng nghe người già chia sẻ từng triệu chứng nhỏ."}
        ]
    },
    {
        "id": "doc-003",
        "name": "PGS. TS. BS Lê Hoàng Quân",
        "title": "Phó Giáo Sư - Chuyên gia Tim Mạch Can Thiệp",
        "department_id": "tim-mach",
        "department_name": "Khoa Tim Mạch",
        "room": "Phòng 201 - Tầng 2",
        "experience": "24 năm kinh nghiệm",
        "phone": "0903 333 444",
        "rating": 5.0,
        "review_count": 215,
        "available": True,
        "avatar": "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80",
        "price_standard": 150000,
        "price_priority": 350000,
        "bio": "Chuyên gia đầu ngành về can thiệp tim mạch, từng công tác tại các trung tâm tim mạch lớn tại Pháp và Việt Nam.",
        "education": [
            "Bác sĩ Đa khoa - ĐH Y Dược TP.HCM (2000)",
            "Tiến sĩ Y khoa chuyên ngành Tim Mạch (2008)",
            "Phong hàm Phó Giáo Sư Y học (2015)"
        ],
        "specialties": ["Bệnh mạch vành", "Rối loạn nhịp tim", "Suy tim", "Can thiệp đặt stent"],
        "schedule": "Thứ 2, 4, 6 (08:00 - 12:00)",
        "reviews": [
            {"patient": "Nguyễn Văn H.", "rating": 5, "date": "18/11/2026", "comment": "Bác sĩ Quân giải thích phác đồ điều trị tim mạch rất an tâm, không còn lo lắng."}
        ]
    },
    {
        "id": "doc-004",
        "name": "BS. CKI Phạm Thanh Hương",
        "title": "Bác sĩ Chuyên khoa I Tim Mạch",
        "department_id": "tim-mach",
        "department_name": "Khoa Tim Mạch",
        "room": "Phòng 202 - Tầng 2",
        "experience": "12 năm kinh nghiệm",
        "phone": "0903 444 555",
        "rating": 4.8,
        "review_count": 87,
        "available": True,
        "avatar": "https://images.unsplash.com/photo-1594824813571-638f02614d3f?w=300&auto=format&fit=crop&q=80",
        "price_standard": 150000,
        "price_priority": 350000,
        "bio": "Chuyên gia siêu âm tim Doppler màu, chẩn đoán sớm các bệnh van tim và tăng huyết áp kháng trị.",
        "education": ["BS Đa khoa - ĐH Y Dược (2012)", "BS CKI Tim Mạch (2017)"],
        "specialties": ["Tăng huyết áp", "Bệnh cơ tim", "Siêu âm tim Doppler"],
        "schedule": "Thứ 3, 5, 7 (08:00 - 16:30)",
        "reviews": []
    },
    {
        "id": "doc-005",
        "name": "ThS. BS Đỗ Thị Thúy Hằng",
        "title": "Thạc sĩ - Trưởng Khoa Nhi",
        "department_id": "nhi-khoa",
        "department_name": "Khoa Nhi",
        "room": "Phòng 105 - Tầng 1",
        "experience": "15 năm kinh nghiệm",
        "phone": "0903 555 666",
        "rating": 4.9,
        "review_count": 164,
        "available": True,
        "avatar": "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80",
        "price_standard": 150000,
        "price_priority": 350000,
        "bio": "Chuyên gia hàng đầu về dinh dưỡng và miễn dịch trẻ nhỏ, khám ân cần, giúp các bé không sợ hãi.",
        "education": ["BS Đa khoa (2009)", "Thạc sĩ Nhi khoa (2014)"],
        "specialties": ["Viêm phổi trẻ em", "Dinh dưỡng & chậm lớn", "Dị ứng thời tiết"],
        "schedule": "Thứ 2 - Thứ 7 (07:30 - 17:00)",
        "reviews": []
    },
    {
        "id": "doc-006",
        "name": "BS. CKI Vũ Quốc Bảo",
        "title": "Bác sĩ Chuyên khoa I Nhi",
        "department_id": "nhi-khoa",
        "department_name": "Khoa Nhi",
        "room": "Phòng 106 - Tầng 1",
        "experience": "8 năm kinh nghiệm",
        "phone": "0903 666 777",
        "rating": 4.7,
        "review_count": 76,
        "available": True,
        "avatar": "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&auto=format&fit=crop&q=80",
        "price_standard": 150000,
        "price_priority": 350000,
        "bio": "Bác sĩ trẻ năng động, nhiều kinh nghiệm điều trị sốt xuất huyết, tay chân miệng và nhiễm khuẩn hô hấp.",
        "education": ["BS Đa khoa (2016)", "BS CKI Nhi khoa (2020)"],
        "specialties": ["Nhiễm khuẩn hô hấp", "Bệnh truyền nhiễm trẻ em", "Tư vấn tiêm chủng"],
        "schedule": "Thứ 2 - Thứ 6 (08:00 - 17:00)",
        "reviews": []
    },
    {
        "id": "doc-007",
        "name": "BS. CKII Hoàng Minh Tuấn",
        "title": "Bác sĩ Chuyên khoa II - Trưởng Khoa Tai Mũi Họng",
        "department_id": "tai-mui-hong",
        "department_name": "Khoa Tai Mũi Họng",
        "room": "Phòng 205 - Tầng 2",
        "experience": "20 năm kinh nghiệm",
        "phone": "0903 777 888",
        "rating": 4.9,
        "review_count": 135,
        "available": True,
        "avatar": "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=300&auto=format&fit=crop&q=80",
        "price_standard": 150000,
        "price_priority": 350000,
        "bio": "Chuyên gia nội soi tai mũi họng vi phẫu, phẫu thuật nạo VA, cắt amidan bằng công nghệ Plasma hiện đại.",
        "education": ["BS Đa khoa (2004)", "BS CKII Tai Mũi Họng (2016)"],
        "specialties": ["Viêm xoang mạn tính", "Viêm tai giữa", "Cắt amidan Plasma"],
        "schedule": "Thứ 2 - Thứ 7 (08:00 - 17:00)",
        "reviews": []
    },
    {
        "id": "doc-008",
        "name": "ThS. BS Ngô Thị Mai",
        "title": "Thạc sĩ Tai Mũi Họng",
        "department_id": "tai-mui-hong",
        "department_name": "Khoa Tai Mũi Họng",
        "room": "Phòng 206 - Tầng 2",
        "experience": "9 năm kinh nghiệm",
        "phone": "0903 888 999",
        "rating": 4.8,
        "review_count": 62,
        "available": True,
        "avatar": "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80",
        "price_standard": 150000,
        "price_priority": 350000,
        "bio": "Khám và điều trị êm ái các bệnh lý họng, thanh quản và dị ứng mũi xoang.",
        "education": ["BS Đa khoa (2015)", "Thạc sĩ TMH (2019)"],
        "specialties": ["Viêm họng mạn", "Nội soi phát hiện sớm ung thư vòm họng"],
        "schedule": "Thứ 2 - Thứ 6 (08:00 - 17:00)",
        "reviews": []
    },
    {
        "id": "doc-009",
        "name": "BS. CKI Trần Phương Thảo",
        "title": "Bác sĩ Chuyên khoa I Da Liễu",
        "department_id": "da-lieu",
        "department_name": "Khoa Da Liễu",
        "room": "Phòng 301 - Tầng 3",
        "experience": "11 năm kinh nghiệm",
        "phone": "0903 999 111",
        "rating": 4.9,
        "review_count": 178,
        "available": True,
        "avatar": "https://images.unsplash.com/photo-1594824813571-638f02614d3f?w=300&auto=format&fit=crop&q=80",
        "price_standard": 150000,
        "price_priority": 350000,
        "bio": "Chuyên gia điều trị mụn trứng cá chuẩn y khoa, viêm da cơ địa và ứng dụng laser thẩm mỹ y khoa.",
        "education": ["BS Đa khoa (2013)", "BS CKI Da Liễu (2018)"],
        "specialties": ["Mụn trứng cá & sẹo rỗ", "Viêm da cơ địa, vảy nến", "Laser thẩm mỹ"],
        "schedule": "Thứ 2 - Thứ 7 (08:30 - 18:00)",
        "reviews": []
    },
    {
        "id": "doc-010",
        "name": "ThS. BS Lê Trí Dũng",
        "title": "Thạc sĩ Da Liễu",
        "department_id": "da-lieu",
        "department_name": "Khoa Da Liễu",
        "room": "Phòng 302 - Tầng 3",
        "experience": "7 năm kinh nghiệm",
        "phone": "0903 101 010",
        "rating": 4.7,
        "review_count": 54,
        "available": True,
        "avatar": "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&auto=format&fit=crop&q=80",
        "price_standard": 150000,
        "price_priority": 350000,
        "bio": "Điều trị chuyên sâu các bệnh nấm da, rụng tóc và bệnh da dị ứng tiếp xúc.",
        "education": ["BS Đa khoa (2017)", "Thạc sĩ Da Liễu (2021)"],
        "specialties": ["Rụng tóc, hói đầu", "Nấm da & mày đay"],
        "schedule": "Thứ 2 - Thứ 6 (08:00 - 17:00)",
        "reviews": []
    },
    {
        "id": "doc-011",
        "name": "ThS. BS Đặng Hoài Nam",
        "title": "Thạc sĩ - Trưởng Khoa Mắt",
        "department_id": "mat",
        "department_name": "Khoa Mắt",
        "room": "Phòng 305 - Tầng 3",
        "experience": "16 năm kinh nghiệm",
        "phone": "0903 202 020",
        "rating": 4.9,
        "review_count": 119,
        "available": True,
        "avatar": "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80",
        "price_standard": 150000,
        "price_priority": 350000,
        "bio": "Chuyên gia đo khám tật khúc xạ, kiểm soát tiến triển cận thị ở trẻ em và điều trị đục thủy tinh thể.",
        "education": ["BS Đa khoa (2008)", "Thạc sĩ Nhãn khoa (2014)"],
        "specialties": ["Tật khúc xạ cận - viễn - loạn", "Bệnh cườm nước (Glaucoma)", "Đục thủy tinh thể"],
        "schedule": "Thứ 2 - Thứ 7 (08:00 - 17:00)",
        "reviews": []
    },
    {
        "id": "doc-012",
        "name": "BS. CKII Bùi Văn Hùng",
        "title": "Bác sĩ Chuyên khoa II - Trưởng Khoa Ngoại & Chấn Thương",
        "department_id": "ngoai-chan-thuong",
        "department_name": "Khoa Ngoại & Chấn Thương",
        "room": "Phòng 401 - Tầng 4",
        "experience": "22 năm kinh nghiệm",
        "phone": "0903 303 030",
        "rating": 4.9,
        "review_count": 188,
        "available": True,
        "avatar": "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=300&auto=format&fit=crop&q=80",
        "price_standard": 150000,
        "price_priority": 350000,
        "bio": "Phẫu thuật viên chấn thương chỉnh hình giàu kinh nghiệm, chuyên sâu nội soi khớp gối và cột sống.",
        "education": ["BS Đa khoa (2002)", "BS CKII Ngoại Chấn Thương (2015)"],
        "specialties": ["Thoát vị đĩa đệm", "Thoái hóa khớp gối", "Chấn thương thể thao"],
        "schedule": "Thứ 2 - Thứ 6 (07:30 - 16:30)",
        "reviews": []
    },
    {
        "id": "doc-013",
        "name": "BS. CKI Nguyễn Thị Bích Liên",
        "title": "Bác sĩ Chuyên khoa I Sản Phụ Khoa",
        "department_id": "san-phu-khoa",
        "department_name": "Khoa Sản Phụ Khoa",
        "room": "Phòng 405 - Tầng 4",
        "experience": "14 năm kinh nghiệm",
        "phone": "0903 404 040",
        "rating": 4.9,
        "review_count": 155,
        "available": True,
        "avatar": "https://images.unsplash.com/photo-1594824813571-638f02614d3f?w=300&auto=format&fit=crop&q=80",
        "price_standard": 150000,
        "price_priority": 350000,
        "bio": "Bác sĩ sản khoa tận tâm, siêu âm thai dị tật thai nhi chuẩn xác, tư vấn chăm sóc thai kỳ an toàn.",
        "education": ["BS Đa khoa (2010)", "BS CKI Sản Phụ Khoa (2016)"],
        "specialties": ["Khám thai & Siêu âm 4D", "Tầm soát ung thư cổ tử cung", "Viêm nhiễm phụ khoa"],
        "schedule": "Thứ 2 - Thứ 7 (08:00 - 17:00)",
        "reviews": []
    }
]

def seed_initial_data(db: Session):
    """Seed departments, doctors and initial appointments if empty."""
    # Seed Departments
    if db.query(model.Department).count() == 0:
        for d in INITIAL_DEPARTMENTS:
            dept = model.Department(**d)
            db.add(dept)
        db.commit()

    # Seed Doctors
    if db.query(model.Doctor).count() == 0:
        for doc in INITIAL_DOCTORS:
            doctor = model.Doctor(**doc)
            db.add(doctor)
        db.commit()

    # Seed Initial Appointments (10 mock appointments)
    if db.query(model.Appointment).count() == 0:
        today = datetime.now().date()
        mock_appointments = [
            # 5 Lịch sắp tới
            {
                "id": "PK-1021",
                "patient_name": "Trần Văn Nam",
                "phone": "0912 345 678",
                "dob": "1988-04-12",
                "gender": "Nam",
                "department_id": "noi-tong-quat",
                "department_name": "Khoa Nội Tổng Quát",
                "doctor_id": "doc-001",
                "doctor_name": "BS. CKII Nguyễn Văn An",
                "room": "Phòng 101 - Tầng 1",
                "is_random_doctor": False,
                "type": "priority",
                "date": today.strftime("%Y-%m-%d"),
                "time_slot": "08:00 - 08:30",
                "fee": 350000,
                "status": "waiting",
                "diagnosis": "",
                "symptoms": "Thường xuyên đau thượng vị, ợ hơi, chướng bụng sau khi ăn no."
            },
            {
                "id": "PK-1022",
                "patient_name": "Lê Thị Thu Thảo",
                "phone": "0988 765 432",
                "dob": "1995-09-20",
                "gender": "Nữ",
                "department_id": "tim-mach",
                "department_name": "Khoa Tim Mạch",
                "doctor_id": "doc-003",
                "doctor_name": "PGS. TS. BS Lê Hoàng Quân",
                "room": "Phòng 201 - Tầng 2",
                "is_random_doctor": True,
                "type": "standard",
                "date": today.strftime("%Y-%m-%d"),
                "time_slot": "09:00 - 09:30",
                "fee": 150000,
                "status": "waiting",
                "diagnosis": "",
                "symptoms": "Hồi hộp đánh trống ngực, thỉnh thoảng khó thở khi vận động nhanh."
            },
            {
                "id": "PK-1023",
                "patient_name": "Nguyễn Hoàng Long",
                "phone": "0934 567 890",
                "dob": "2001-01-15",
                "gender": "Nam",
                "department_id": "da-lieu",
                "department_name": "Khoa Da Liễu",
                "doctor_id": "doc-009",
                "doctor_name": "BS. CKI Trần Phương Thảo",
                "room": "Phòng 301 - Tầng 3",
                "is_random_doctor": False,
                "type": "priority",
                "date": (today + timedelta(days=1)).strftime("%Y-%m-%d"),
                "time_slot": "10:00 - 10:30",
                "fee": 350000,
                "status": "waiting",
                "diagnosis": "",
                "symptoms": "Mụn bọc sưng đỏ tái phát hai bên má, cần tư vấn phác đồ chuẩn y khoa."
            },
            {
                "id": "PK-1024",
                "patient_name": "Hoàng Minh Châu",
                "phone": "0912 345 678",
                "dob": "1992-11-03",
                "gender": "Nữ",
                "department_id": "tai-mui-hong",
                "department_name": "Khoa Tai Mũi Họng",
                "doctor_id": "doc-007",
                "doctor_name": "BS. CKII Hoàng Minh Tuấn",
                "room": "Phòng 205 - Tầng 2",
                "is_random_doctor": True,
                "type": "standard",
                "date": (today + timedelta(days=2)).strftime("%Y-%m-%d"),
                "time_slot": "13:30 - 14:00",
                "fee": 150000,
                "status": "waiting",
                "diagnosis": "",
                "symptoms": "Viêm họng hạt tái diễn nhiều lần, nuốt vướng, khan tiếng kéo dài."
            },
            {
                "id": "PK-1025",
                "patient_name": "Vũ Đăng Khoa",
                "phone": "0977 889 900",
                "dob": "1990-06-25",
                "gender": "Nam",
                "department_id": "ngoai-chan-thuong",
                "department_name": "Khoa Ngoại & Chấn Thương",
                "doctor_id": "doc-012",
                "doctor_name": "BS. CKII Bùi Văn Hùng",
                "room": "Phòng 401 - Tầng 4",
                "is_random_doctor": False,
                "type": "priority",
                "date": (today + timedelta(days=3)).strftime("%Y-%m-%d"),
                "time_slot": "14:00 - 14:30",
                "fee": 350000,
                "status": "waiting",
                "diagnosis": "",
                "symptoms": "Đau mỏi cột sống thắt lưng lan xuống chân trái, tê bì bắp chân."
            },
            # 5 Lịch đã hoàn thành
            {
                "id": "PK-1026",
                "patient_name": "Trần Văn Nam",
                "phone": "0912 345 678",
                "dob": "1988-04-12",
                "gender": "Nam",
                "department_id": "tim-mach",
                "department_name": "Khoa Tim Mạch",
                "doctor_id": "doc-004",
                "doctor_name": "BS. CKI Phạm Thanh Hương",
                "room": "Phòng 202 - Tầng 2",
                "is_random_doctor": True,
                "type": "standard",
                "date": (today - timedelta(days=2)).strftime("%Y-%m-%d"),
                "time_slot": "09:30 - 10:00",
                "fee": 150000,
                "status": "completed",
                "diagnosis": "Tăng huyết áp độ 1. Đã đo điện tâm đồ, kê đơn Amlodipine 5mg và dặn dò giảm muối.",
                "symptoms": "Đo huyết áp tại nhà thấy lên 145/90 mmHg, hoa mắt chóng mặt khi đứng dậy."
            },
            {
                "id": "PK-1027",
                "patient_name": "Bùi Quang Huy",
                "phone": "0903 111 222",
                "dob": "1982-05-18",
                "gender": "Nam",
                "department_id": "ngoai-chan-thuong",
                "department_name": "Khoa Ngoại & Chấn Thương",
                "doctor_id": "doc-012",
                "doctor_name": "BS. CKII Bùi Văn Hùng",
                "room": "Phòng 401 - Tầng 4",
                "is_random_doctor": False,
                "type": "priority",
                "date": (today - timedelta(days=4)).strftime("%Y-%m-%d"),
                "time_slot": "08:30 - 09:00",
                "fee": 350000,
                "status": "completed",
                "diagnosis": "Thoái hóa khớp gối độ 2. Điều trị nội khoa bảo tồn, bổ sung glucosamine.",
                "symptoms": "Đau nhức khớp gối phải khi lên xuống cầu thang, có tiếng lục cục."
            },
            {
                "id": "PK-1028",
                "patient_name": "Phạm Ngọc Lan",
                "phone": "0945 678 123",
                "dob": "1998-12-05",
                "gender": "Nữ",
                "department_id": "mat",
                "department_name": "Khoa Mắt",
                "doctor_id": "doc-011",
                "doctor_name": "ThS. BS Đặng Hoài Nam",
                "room": "Phòng 305 - Tầng 3",
                "is_random_doctor": True,
                "type": "standard",
                "date": (today - timedelta(days=6)).strftime("%Y-%m-%d"),
                "time_slot": "14:30 - 15:00",
                "fee": 150000,
                "status": "completed",
                "diagnosis": "Tật khúc xạ: Cận loạn thị 2.5 độ hai mắt. Đã đo và kê đơn kính.",
                "symptoms": "Mắt mờ nhìn xa khó, thường xuyên mỏi mắt và đau đầu khi làm việc máy tính."
            },
            {
                "id": "PK-1029",
                "patient_name": "Trịnh Đình Trọng",
                "phone": "0966 333 444",
                "dob": "1985-08-30",
                "gender": "Nam",
                "department_id": "noi-tong-quat",
                "department_name": "Khoa Nội Tổng Quát",
                "doctor_id": "doc-002",
                "doctor_name": "ThS. BS Trần Minh Đức",
                "room": "Phòng 102 - Tầng 1",
                "is_random_doctor": False,
                "type": "standard",
                "date": (today - timedelta(days=9)).strftime("%Y-%m-%d"),
                "time_slot": "09:00 - 09:30",
                "fee": 150000,
                "status": "completed",
                "diagnosis": "Bệnh trào ngược dạ dày thực quản (GERD) độ A. Đã kê đơn thuốc ức chế PPI.",
                "symptoms": "Nóng rát sau xương ức, nuốt vướng khó chịu, đắng miệng buổi sáng."
            },
            {
                "id": "PK-1030",
                "patient_name": "Ngô Phương Anh",
                "phone": "0979 555 666",
                "dob": "2021-03-22",
                "gender": "Nữ",
                "department_id": "nhi-khoa",
                "department_name": "Khoa Nhi",
                "doctor_id": "doc-006",
                "doctor_name": "BS. CKI Vũ Quốc Bảo",
                "room": "Phòng 106 - Tầng 1",
                "is_random_doctor": True,
                "type": "standard",
                "date": (today - timedelta(days=12)).strftime("%Y-%m-%d"),
                "time_slot": "15:30 - 16:00",
                "fee": 150000,
                "status": "completed",
                "diagnosis": "Thiếu vi chất và còi xương dinh dưỡng nhẹ. Đã tư vấn bổ sung Vitamin D3 K2.",
                "symptoms": "Bé chậm tăng cân, rụng tóc vành khăn, đổ mồ hôi trộm ban đêm."
            }
        ]

        for apt in mock_appointments:
            item = model.Appointment(**apt)
            db.add(item)
        db.commit()


# =============================================================================
# 2. DEPARTMENT SERVICES
# =============================================================================
def get_departments(db: Session) -> List[model.Department]:
    return db.query(model.Department).all()


# =============================================================================
# 3. DOCTOR SERVICES
# =============================================================================
def get_doctors(
    db: Session,
    department_id: Optional[str] = None,
    search: Optional[str] = None,
    sort: Optional[str] = None,
    limit: Optional[int] = None
) -> List[model.Doctor]:
    query = db.query(model.Doctor)

    if department_id and department_id != "all":
        query = query.filter(model.Doctor.department_id == department_id)

    if search and search.strip():
        term = f"%{search.strip().lower()}%"
        query = query.filter(
            or_(
                model.Doctor.name.ilike(term),
                model.Doctor.title.ilike(term),
                model.Doctor.department_name.ilike(term),
                model.Doctor.bio.ilike(term)
            )
        )

    if sort == "rating":
        query = query.order_by(model.Doctor.rating.desc())
    elif sort == "exp":
        query = query.order_by(model.Doctor.experience.desc())
    else:
        query = query.order_by(model.Doctor.id.asc())

    if limit and limit > 0:
        query = query.limit(limit)

    return query.all()


def get_doctor_by_id(db: Session, doctor_id: str) -> Optional[model.Doctor]:
    return db.query(model.Doctor).filter(model.Doctor.id == doctor_id).first()


# =============================================================================
# 4. TIME SLOTS SERVICES
# =============================================================================
def get_available_slots(
    db: Session,
    doctor_id: Optional[str] = None,
    department_id: Optional[str] = None,
    date_str: Optional[str] = None
) -> List[Dict[str, Any]]:
    if not date_str:
        date_str = datetime.now().strftime("%Y-%m-%d")

    # Lấy các lịch hẹn đã đặt trong ngày
    query = db.query(model.Appointment).filter(
        model.Appointment.date == date_str,
        model.Appointment.status != "cancelled"
    )

    if doctor_id and doctor_id != "all":
        query = query.filter(model.Appointment.doctor_id == doctor_id)
    elif department_id and department_id != "all":
        query = query.filter(model.Appointment.department_id == department_id)

    booked_appointments = query.all()
    booked_slots = {apt.time_slot for apt in booked_appointments}

    result = []
    for slot in STANDARD_SLOTS:
        is_booked = slot["time"] in booked_slots
        result.append({
            "id": slot["id"],
            "time": slot["time"],
            "slot": slot["time"],
            "period": slot["period"],
            "available": not is_booked,
            "remaining": 0 if is_booked else 1
        })

    return result


# =============================================================================
# 5. APPOINTMENT SERVICES
# =============================================================================
def create_appointment(db: Session, apt_in: schema.AppointmentCreate) -> model.Appointment:
    # 1. Xác định chuyên khoa
    dept = db.query(model.Department).filter(model.Department.id == apt_in.departmentId).first()
    dept_name: str = str(dept.name) if dept is not None else "Khoa Khám Bệnh"

    # 2. Quy tắc chọn bác sĩ:
    # - Khám Thường (standard): Bác sĩ LUÔN LUÔN được chọn ngẫu nhiên trong khoa!
    # - Khám Ưu Tiên (priority): Bệnh nhân được chọn bác sĩ riêng (hoặc ngẫu nhiên nếu không chọn).
    assigned_doctor = None
    is_random = False

    if apt_in.type == "standard":
        is_random = True
        available_doctors = db.query(model.Doctor).filter(
            model.Doctor.department_id == apt_in.departmentId,
            model.Doctor.available.is_(True)
        ).all()
        if available_doctors:
            assigned_doctor = random.choice(available_doctors)
        else:
            assigned_doctor = db.query(model.Doctor).filter(
                model.Doctor.department_id == apt_in.departmentId
            ).first()
    else:  # priority
        if apt_in.doctorId and apt_in.doctorId != "all":
            assigned_doctor = db.query(model.Doctor).filter(
                model.Doctor.id == apt_in.doctorId
            ).first()
            is_random = False
        else:
            is_random = True
            available_doctors = db.query(model.Doctor).filter(
                model.Doctor.department_id == apt_in.departmentId
            ).all()
            if available_doctors:
                assigned_doctor = random.choice(available_doctors)

    doc_id: Optional[str] = str(assigned_doctor.id) if assigned_doctor is not None else None
    doc_name: str = str(assigned_doctor.name) if assigned_doctor is not None else "Bác sĩ phụ trách phòng khám"
    room: str = str(assigned_doctor.room) if assigned_doctor is not None else "Phòng khám chung"

    # 3. Kiểm tra trùng lịch của bác sĩ tại khung giờ đó
    if doc_id is not None:
        existing = db.query(model.Appointment).filter(
            model.Appointment.doctor_id == doc_id,
            model.Appointment.date == apt_in.date,
            model.Appointment.time_slot == apt_in.timeSlot,
            model.Appointment.status != "cancelled"
        ).first()
        if existing is not None:
            raise ValueError(f"Bác sĩ {doc_name} đã kín lịch vào khung giờ {apt_in.timeSlot} ngày {apt_in.date}. Vui lòng chọn khung giờ khác!")

    # 4. Sinh mã phiếu PK-xxxx duy nhất
    while True:
        code = f"PK-{random.randint(1000, 9999)}"
        if db.query(model.Appointment).filter(model.Appointment.id == code).first() is None:
            break

    # 5. Xác định chi phí
    fee = 350000 if apt_in.type == "priority" else 150000

    # 6. Tạo đối tượng và lưu DB
    appointment = model.Appointment(
        id=code,
        patient_name=apt_in.patientName.strip(),
        phone=apt_in.phone.strip(),
        dob=apt_in.dob,
        gender=apt_in.gender,
        email=apt_in.email,
        address=apt_in.address,
        department_id=apt_in.departmentId,
        department_name=dept_name,
        doctor_id=doc_id,
        doctor_name=doc_name,
        room=room,
        is_random_doctor=is_random,
        type=apt_in.type,
        date=apt_in.date,
        time_slot=apt_in.timeSlot,
        fee=fee,
        status="waiting",
        symptoms=apt_in.symptoms,
        created_at=datetime.utcnow()
    )

    db.add(appointment)
    db.commit()
    db.refresh(appointment)
    return appointment


def get_appointments(
    db: Session,
    phone: Optional[str] = None,
    code: Optional[str] = None,
    status: Optional[str] = None
) -> List[model.Appointment]:
    query = db.query(model.Appointment)

    if phone and phone.strip():
        clean_phone = phone.strip().replace(" ", "").replace(".", "")
        query = query.filter(
            or_(
                model.Appointment.phone.ilike(f"%{clean_phone}%"),
                model.Appointment.phone.ilike(f"%{phone.strip()}%")
            )
        )

    if code and code.strip():
        query = query.filter(model.Appointment.id.ilike(f"%{code.strip()}%"))

    if status and status != "all":
        query = query.filter(model.Appointment.status == status)

    return query.order_by(model.Appointment.created_at.desc()).all()


def get_appointment_by_id(db: Session, apt_id: str) -> Optional[model.Appointment]:
    return db.query(model.Appointment).filter(model.Appointment.id == apt_id).first()


def cancel_appointment(db: Session, apt_id: str) -> Optional[model.Appointment]:
    apt = db.query(model.Appointment).filter(model.Appointment.id == apt_id).first()
    if apt is not None:
        setattr(apt, "status", "cancelled")
        db.commit()
        db.refresh(apt)
    return apt
