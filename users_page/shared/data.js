/**
 * HealthCare Clinic - Shared Data & State Management
 * Quản lý dữ liệu tập trung lưu trữ trong localStorage / Memory
 * Màu sắc chủ đạo: Obsidian (#0B0F19), White Amethyst (#FAF7FD / #8B5CF6), Light Ocean Blue (#0EA5E9 / #38BDF8)
 */

const STORAGE_KEYS = {
    APPOINTMENTS: 'healthcare_appointments_v1',
    DOCTORS: 'healthcare_doctors_v1',
    DEPARTMENTS: 'healthcare_departments_v1',
    CURRENT_DOCTOR: 'healthcare_current_doctor_v1'
};

// Danh mục Chuyên khoa
const INITIAL_DEPARTMENTS = [
    { id: 'noi-tong-quat', name: 'Khoa Nội Tổng Quát', icon: 'fa-stethoscope', desc: 'Khám và điều trị các bệnh lý nội khoa người lớn, tiêu hóa, hô hấp' },
    { id: 'tim-mach', name: 'Khoa Tim Mạch', icon: 'fa-heart-pulse', desc: 'Chuyên sâu chẩn đoán và điều trị bệnh lý tim mạch, huyết áp, mạch vành' },
    { id: 'nhi-khoa', name: 'Khoa Nhi', icon: 'fa-baby', desc: 'Khám, tư vấn dinh dưỡng và chăm sóc sức khỏe toàn diện cho trẻ em' },
    { id: 'tai-mui-hong', name: 'Khoa Tai Mũi Họng', icon: 'fa-ear-listen', desc: 'Khám nội soi, điều trị các bệnh viêm xoang, thanh quản, họng, tai' },
    { id: 'da-lieu', name: 'Khoa Da Liễu', icon: 'fa-wand-magic-sparkles', desc: 'Điều trị bệnh lý da liễu và chăm sóc thẩm mỹ y khoa kỹ thuật cao' },
    { id: 'mat', name: 'Khoa Mắt', icon: 'fa-eye', desc: 'Đo thị lực khúc xạ, khám và điều trị chuyên sâu các bệnh về mắt' },
    { id: 'ngoai-chan-thuong', name: 'Khoa Ngoại & Chấn Thương', icon: 'fa-bone', desc: 'Phẫu thuật ngoại khoa, cơ xương khớp và phục hồi chấn thương' },
    { id: 'san-phu-khoa', name: 'Khoa Sản Phụ Khoa', icon: 'fa-person-breastfeeding', desc: 'Khám thai định kỳ, siêu âm 4D, tư vấn sức khỏe phụ nữ toàn diện' }
];

// Danh mục Bác sĩ chi tiết và đầy đủ thông tin hồ sơ
const INITIAL_DOCTORS = [
    // Khoa Nội Tổng Quát
    {
        id: 'doc-001',
        name: 'BS. CKII Nguyễn Văn An',
        title: 'Bác sĩ Chuyên khoa II - Trưởng Khoa Nội',
        departmentId: 'noi-tong-quat',
        departmentName: 'Khoa Nội Tổng Quát',
        room: 'Phòng 101 - Tầng 1',
        experience: '18 năm kinh nghiệm',
        phone: '0903 111 222',
        rating: 4.9,
        reviewCount: 142,
        available: true,
        avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80',
        priceStandard: 150000,
        pricePriority: 350000,
        bio: 'Bác sĩ CKII Nguyễn Văn An từng tu nghiệp chuyên sâu về Nội tiêu hóa và gan mật tại Bệnh viện Đại học Tokyo (Nhật Bản). Hơn 18 năm cống hiến trong công tác khám chữa bệnh nội khoa tổng quát và tầm soát bệnh lý mạn tính.',
        education: [
            'Tốt nghiệp Bác sĩ Đa khoa - Đại học Y Dược TP.HCM (2006)',
            'Bác sĩ Chuyên khoa I Nội Tổng quát (2011)',
            'Bác sĩ Chuyên khoa II Nội Tổng quát - ĐH Y Dược (2018)',
            'Chứng chỉ Nội soi Tiêu hóa Can thiệp nâng cao (Nhật Bản - 2021)'
        ],
        specialties: [
            'Bệnh lý dạ dày, trào ngược dạ dày thực quản (GERD)',
            'Rối loạn chuyển hóa: Đái tháo đường, mỡ máu cao, gout',
            'Bệnh gan nhiễm mỡ, viêm gan siêu vi B, C',
            'Khám và tầm soát sức khỏe tổng quát định kỳ'
        ],
        schedule: 'Thứ 2 - Thứ 7 (Sáng: 07:30 - 11:30 | Chiều: 13:30 - 17:00)',
        reviews: [
            { patient: 'Trần Minh H.', rating: 5, date: '15/11/2026', comment: 'Bác sĩ An giải thích rất chi tiết và nhẹ nhàng, kê đơn chuẩn xác chỉ sau 3 ngày triệu chứng ợ hơi giảm hẳn.' },
            { patient: 'Lê Hoàng P.', rating: 5, date: '02/11/2026', comment: 'Phòng khám sạch đẹp, bác sĩ hỏi han bệnh sử rất cẩn thận, dặn dò chế độ ăn chu đáo.' }
        ]
    },
    {
        id: 'doc-002',
        name: 'ThS. BS Trần Minh Đức',
        title: 'Thạc sĩ - Bác sĩ Nội trú',
        departmentId: 'noi-tong-quat',
        departmentName: 'Khoa Nội Tổng Quát',
        room: 'Phòng 102 - Tầng 1',
        experience: '10 năm kinh nghiệm',
        phone: '0903 222 333',
        rating: 4.8,
        reviewCount: 98,
        available: true,
        avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&auto=format&fit=crop&q=80',
        priceStandard: 150000,
        pricePriority: 350000,
        bio: 'Thạc sĩ Trần Minh Đức tốt nghiệp Bác sĩ Nội trú loại giỏi, có nhiều công trình nghiên cứu về kiểm soát huyết áp và bệnh lý hô hấp mạn tính ở người cao tuổi.',
        education: [
            'Bác sĩ Nội trú Nội khoa - Đại học Y Hà Nội (2016)',
            'Thạc sĩ Y khoa - Chuyên ngành Nội khoa (2018)',
            'Chứng chỉ Siêu âm Tổng quát và Điện tâm đồ nâng cao'
        ],
        specialties: [
            'Tăng huyết áp và bệnh lý mạch máu ngoại biên',
            'Viêm phế quản mạn tính, Hen phế quản người lớn',
            'Rối loạn tiền đình và đau đầu mạn tính'
        ],
        schedule: 'Thứ 2 - Thứ 6 (Sáng: 08:00 - 12:00 | Chiều: 13:30 - 17:30)',
        reviews: [
            { patient: 'Vũ Thị M.', rating: 5, date: '20/11/2026', comment: 'Bác sĩ Đức trẻ nhưng rất tâm lý, lắng nghe người già chia sẻ từng triệu chứng nhỏ.' }
        ]
    },

    // Khoa Tim Mạch
    {
        id: 'doc-003',
        name: 'PGS. TS. BS Lê Hoàng Quân',
        title: 'Phó Giáo Sư - Chuyên gia Tim Mạch Can Thiệp',
        departmentId: 'tim-mach',
        departmentName: 'Khoa Tim Mạch',
        room: 'Phòng 201 - Tầng 2',
        experience: '22 năm kinh nghiệm',
        phone: '0903 333 444',
        rating: 5.0,
        reviewCount: 215,
        available: true,
        avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80',
        priceStandard: 150000,
        pricePriority: 350000,
        bio: 'Phó Giáo Sư Lê Hoàng Quân là một trong những chuyên gia đầu ngành về Tim mạch can thiệp tại Việt Nam, từng thực hiện thành công hàng nghìn ca đặt stent và điều trị rối loạn nhịp phức tạp.',
        education: [
            'Tiến sĩ Y khoa chuyên ngành Tim mạch - ĐH Y Dược (2012)',
            'Được phong hàm Phó Giáo Sư Y học (2019)',
            'Hội viên Hội Tim Mạch Châu Âu (FESC)',
            'Tu nghiệp tại Viện Tim mạch Quốc gia Singapore (NHCS)'
        ],
        specialties: [
            'Bệnh động mạch vành, thiếu máu cơ tim cục bộ',
            'Rối loạn nhịp tim, hồi hộp, đánh trống ngực',
            'Suy tim mạn tính, tăng huyết áp kháng trị',
            'Đọc và phân tích siêu âm tim Doppler màu, Holter điện tâm đồ'
        ],
        schedule: 'Thứ 2, 4, 6 (Sáng: 07:30 - 12:00 | Chiều: 13:30 - 16:30)',
        reviews: [
            { patient: 'Đỗ Hữu T.', rating: 5, date: '18/11/2026', comment: 'Thầy Quân chẩn đoán cực kỳ chuẩn xác, mẹ tôi khám theo đơn thầy đã đỡ mệt hẳn.' },
            { patient: 'Ngô Quốc V.', rating: 5, date: '10/11/2026', comment: 'Dịch vụ Khám Ưu Tiên phòng khám chuyên gia rất đáng tiền, bác sĩ khám tận tình chu đáo.' }
        ]
    },
    {
        id: 'doc-004',
        name: 'BS. CKI Phạm Thị Mai Hương',
        title: 'Bác sĩ Chuyên khoa I Tim Mạch',
        departmentId: 'tim-mach',
        departmentName: 'Khoa Tim Mạch',
        room: 'Phòng 202 - Tầng 2',
        experience: '12 năm kinh nghiệm',
        phone: '0903 444 555',
        rating: 4.9,
        reviewCount: 112,
        available: true,
        avatar: 'https://images.unsplash.com/photo-1594824813590-79883500c598?w=300&auto=format&fit=crop&q=80',
        priceStandard: 150000,
        pricePriority: 350000,
        bio: 'Bác sĩ CKI Mai Hương có thế mạnh trong chẩn đoán hình ảnh tim mạch, siêu âm tim gắng sức và theo dõi kiểm soát huyết áp cá thể hóa cho từng bệnh nhân.',
        education: [
            'Bác sĩ Đa khoa - Đại học Y Dược (2014)',
            'Bác sĩ Chuyên khoa I Tim Mạch (2019)',
            'Chứng chỉ Siêu âm Tim qua thực quản chuyên sâu'
        ],
        specialties: [
            'Tầm soát bệnh lý van tim và cơ tim',
            'Tăng huyết áp người trẻ tuổi và phụ nữ mang thai',
            'Tư vấn chế độ vận động an toàn cho người bệnh tim'
        ],
        schedule: 'Thứ 3, 5, 7 (Sáng: 08:00 - 11:30 | Chiều: 13:30 - 17:00)',
        reviews: [
            { patient: 'Bùi Thị K.', rating: 5, date: '24/11/2026', comment: 'Bác sĩ Hương rất ân cần, giải thích kết quả điện tim dễ hiểu và dễ nhớ.' }
        ]
    },

    // Khoa Nhi
    {
        id: 'doc-005',
        name: 'ThS. BS Đỗ Thị Thúy Hằng',
        title: 'Thạc sĩ - Trưởng Đơn vị Nhi Khoa',
        departmentId: 'nhi-khoa',
        departmentName: 'Khoa Nhi',
        room: 'Phòng 105 - Tầng 1',
        experience: '14 năm kinh nghiệm',
        phone: '0903 555 666',
        rating: 4.9,
        reviewCount: 184,
        available: true,
        avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80',
        priceStandard: 150000,
        pricePriority: 350000,
        bio: 'Thạc sĩ Thúy Hằng từng công tác tại Bệnh viện Nhi Đồng 1, được các bậc phụ huynh tin tưởng nhờ phương pháp tiếp cận hạn chế lạm dụng kháng sinh và tâm lý yêu thương trẻ nhỏ.',
        education: [
            'Tốt nghiệp Thạc sĩ Nhi khoa - Đại học Y Dược TP.HCM (2015)',
            'Chứng chỉ Cấp cứu Nhi khoa nâng cao (PALS - Hoa Kỳ)',
            'Chứng chỉ Dinh dưỡng Lâm sàng Trẻ em'
        ],
        specialties: [
            'Nhiễm khuẩn hô hấp trên, viêm phế quản phổi trẻ em',
            'Rối loạn tiêu hóa, tiêu chảy cấp, nôn trớ sơ sinh',
            'Tư vấn biếng ăn, suy dinh dưỡng và tăng chiều cao chuẩn y khoa',
            'Khám sàng lọc và tư vấn phác đồ tiêm chủng vắc-xin'
        ],
        schedule: 'Thứ 2 - Thứ 7 (Sáng: 08:00 - 12:00 | Chiều: 14:00 - 18:00)',
        reviews: [
            { patient: 'Mẹ bé Bắp', rating: 5, date: '21/11/2026', comment: 'Bác sĩ Hằng khám bé nhẹ nhàng, bé không hề khóc một tiếng nào. Kê đơn thuốc hợp lý không lạm dụng kháng sinh.' }
        ]
    },
    {
        id: 'doc-006',
        name: 'BS. CKI Vũ Quốc Bảo',
        title: 'Bác sĩ Chuyên khoa I Nhi',
        departmentId: 'nhi-khoa',
        departmentName: 'Khoa Nhi',
        room: 'Phòng 106 - Tầng 1',
        experience: '8 năm kinh nghiệm',
        phone: '0903 666 777',
        rating: 4.7,
        reviewCount: 76,
        available: true,
        avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80',
        priceStandard: 150000,
        pricePriority: 350000,
        bio: 'Bác sĩ CKI Vũ Quốc Bảo năng động, tận tình, chuyên điều trị các bệnh lý dị ứng thời tiết và hen suyễn ở trẻ mầm non.',
        education: [
            'Bác sĩ Đa khoa - ĐH Y Dược (2018)',
            'Bác sĩ Chuyên khoa I Nhi khoa (2022)'
        ],
        specialties: [
            'Dị ứng đạm sữa bò, viêm da cơ địa trẻ nhỏ',
            'Theo dõi sốt phát ban, tay chân miệng, sốt xuất huyết'
        ],
        schedule: 'Thứ 2 - Thứ 6 (Sáng: 08:00 - 12:00 | Chiều: 13:30 - 17:00)',
        reviews: [
            { patient: 'Phụ huynh bé Na', rating: 5, date: '14/11/2026', comment: 'Bác Bảo rất kiên nhẫn giải thích cách vệ sinh mũi cho bé tại nhà.' }
        ]
    },

    // Khoa Tai Mũi Họng
    {
        id: 'doc-007',
        name: 'BS. CKII Hoàng Đình Trọng',
        title: 'Bác sĩ Chuyên khoa II Tai Mũi Họng',
        departmentId: 'tai-mui-hong',
        departmentName: 'Khoa Tai Mũi Họng',
        room: 'Phòng 205 - Tầng 2',
        experience: '16 năm kinh nghiệm',
        phone: '0903 777 888',
        rating: 4.8,
        reviewCount: 135,
        available: true,
        avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&auto=format&fit=crop&q=80',
        priceStandard: 150000,
        pricePriority: 350000,
        bio: 'Bác sĩ CKII Hoàng Đình Trọng có tay nghề nội soi ống mềm không đau hàng đầu, chẩn đoán sớm các khối u vòm họng và điều trị dứt điểm viêm xoang mạn tính.',
        education: [
            'Bác sĩ Chuyên khoa II Tai Mũi Họng - ĐH Y Hà Nội',
            'Chứng chỉ Nội soi Tai Mũi Họng dải tần hẹp (NBI) tầm soát ung thư sớm'
        ],
        specialties: [
            'Nội soi ống mềm không đau vùng tai mũi họng',
            'Viêm amidan hốc mủ, viêm VA quá phát',
            'Viêm tai giữa cấp và mạn tính, giảm thính lực',
            'Viêm mũi xoang dị ứng, polyp mũi'
        ],
        schedule: 'Thứ 2 - Thứ 7 (Sáng: 07:30 - 11:30 | Chiều: 13:30 - 17:00)',
        reviews: [
            { patient: 'Lê Văn T.', rating: 5, date: '12/11/2026', comment: 'Nội soi ống mềm của bác Trọng êm ru, không bị buồn nôn như những chỗ khác.' }
        ]
    },
    {
        id: 'doc-008',
        name: 'ThS. BS Ngô Thanh Vân',
        title: 'Thạc sĩ Tai Mũi Họng',
        departmentId: 'tai-mui-hong',
        departmentName: 'Khoa Tai Mũi Họng',
        room: 'Phòng 206 - Tầng 2',
        experience: '9 năm kinh nghiệm',
        phone: '0903 888 999',
        rating: 4.8,
        reviewCount: 88,
        available: true,
        avatar: 'https://images.unsplash.com/photo-1594824813590-79883500c598?w=300&auto=format&fit=crop&q=80',
        priceStandard: 150000,
        pricePriority: 350000,
        bio: 'Thạc sĩ Ngô Thanh Vân chuyên sâu về bệnh lý thanh quản, khàn tiếng kéo dài ở giáo viên, ca sĩ và chứng ù tai kéo dài.',
        education: [
            'Thạc sĩ Y khoa Tai Mũi Họng (2020)',
            'Chứng chỉ Phục hồi giọng nói và thính học lâm sàng'
        ],
        specialties: [
            'Khàn tiếng, hạt xơ dây thanh, polyp dây thanh',
            'Ù tai, chóng mặt tư thế kịch phát lành tính (BPPV)'
        ],
        schedule: 'Thứ 2 - Thứ 6 (Sáng: 08:00 - 12:00 | Chiều: 13:30 - 17:30)',
        reviews: [
            { patient: 'Nguyễn Thị D.', rating: 5, date: '05/11/2026', comment: 'Bác sĩ Vân nhẹ nhàng, làm thuốc tai rất sạch và dễ chịu.' }
        ]
    },

    // Khoa Da Liễu
    {
        id: 'doc-009',
        name: 'BS. CKI Phan Kim Oanh',
        title: 'Bác sĩ Chuyên khoa I Da Liễu',
        departmentId: 'da-lieu',
        departmentName: 'Khoa Da Liễu',
        room: 'Phòng 301 - Tầng 3',
        experience: '11 năm kinh nghiệm',
        phone: '0903 999 001',
        rating: 4.9,
        reviewCount: 160,
        available: true,
        avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80',
        priceStandard: 150000,
        pricePriority: 350000,
        bio: 'Bác sĩ CKI Phan Kim Oanh là chuyên gia hàng đầu trong phác đồ điều trị mụn trứng cá chuẩn y khoa, nám da chân sâu và phục hồi hàng rào bảo vệ da do nhiễm corticoid.',
        education: [
            'Bác sĩ Chuyên khoa I Da Liễu - Đại học Y Dược TP.HCM',
            'Chứng chỉ Laser và Ánh sáng trong Da liễu (Bệnh viện Da Liễu TW)'
        ],
        specialties: [
            'Mụn trứng cá nặng, mụn viêm bọc, sẹo rỗ sau mụn',
            'Nám da, tàn nhang, đồi mồi, rối loạn sắc tố',
            'Viêm da cơ địa, mề đay dị ứng mạn tính, vảy nến',
            'Ứng dụng Laser Pico và Mesotherapy trẻ hóa da'
        ],
        schedule: 'Thứ 2 - Thứ 7 (Sáng: 08:30 - 12:00 | Chiều: 14:00 - 19:00)',
        reviews: [
            { patient: 'Hà Kiều N.', rating: 5, date: '19/11/2026', comment: 'Da mình đỡ mụn viêm 80% chỉ sau 1 tháng theo phác đồ của bác Oanh. Rất biết ơn bác!' }
        ]
    },
    {
        id: 'doc-010',
        name: 'BS. Vũ Tuấn Kiệt',
        title: 'Bác sĩ Da Liễu Thẩm mỹ',
        departmentId: 'da-lieu',
        departmentName: 'Khoa Da Liễu',
        room: 'Phòng 302 - Tầng 3',
        experience: '7 năm kinh nghiệm',
        phone: '0903 999 002',
        rating: 4.7,
        reviewCount: 65,
        available: true,
        avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80',
        priceStandard: 150000,
        pricePriority: 350000,
        bio: 'Bác sĩ Tuấn Kiệt được đào tạo bài bản về thủ thuật thẩm mỹ nội khoa và điều trị nấm da, rụng tóc từng mảng.',
        education: [
            'Bác sĩ Đa khoa - ĐH Y Hà Nội',
            'Định hướng Chuyên khoa Da Liễu'
        ],
        specialties: [
            'Điều trị rụng tóc hói đầu ở nam và nữ',
            'Nấm móng, nấm da, lang ben, tổ đỉa'
        ],
        schedule: 'Thứ 2 - Thứ 6 (Sáng: 08:00 - 12:00 | Chiều: 13:30 - 17:30)',
        reviews: [
            { patient: 'Phan Minh Q.', rating: 5, date: '11/11/2026', comment: 'Bác Kiệt trị nấm da dứt điểm, tư vấn kỹ cách giặt giũ đồ để tránh tái phát.' }
        ]
    },

    // Khoa Mắt
    {
        id: 'doc-011',
        name: 'ThS. BS Đặng Hoài Nam',
        title: 'Thạc sĩ Nhãn khoa - Chuyên gia Tật Khúc Xạ',
        departmentId: 'mat',
        departmentName: 'Khoa Mắt',
        room: 'Phòng 305 - Tầng 3',
        experience: '13 năm kinh nghiệm',
        phone: '0903 999 003',
        rating: 4.9,
        reviewCount: 128,
        available: true,
        avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&auto=format&fit=crop&q=80',
        priceStandard: 150000,
        pricePriority: 350000,
        bio: 'Thạc sĩ Đặng Hoài Nam từng làm việc tại Bệnh viện Mắt TP.HCM, chuyên gia đo thị lực chính xác và điều trị hội chứng thị giác màn hình ở nhân viên văn phòng.',
        education: [
            'Thạc sĩ Nhãn khoa - Đại học Y Dược TP.HCM',
            'Chứng chỉ Phẫu thuật Phaco và Khúc xạ Ortho-K'
        ],
        specialties: [
            'Kiểm soát cận thị tiến triển ở trẻ em bằng kính đêm Ortho-K',
            'Khô mắt, mỏi mắt kỹ thuật số, viêm bờ mi',
            'Tầm soát đục thủy tinh thể và thoái hóa điểm vàng'
        ],
        schedule: 'Thứ 2 - Thứ 7 (Sáng: 08:00 - 11:30 | Chiều: 13:30 - 17:00)',
        reviews: [
            { patient: 'Đỗ Thùy L.', rating: 5, date: '17/11/2026', comment: 'Bác Nam đo độ cận rất kỹ lưỡng, thử kính cẩn thận từng chút một.' }
        ]
    },

    // Khoa Ngoại & Chấn Thương
    {
        id: 'doc-012',
        name: 'BS. CKII Bùi Văn Hùng',
        title: 'Bác sĩ CKII - Chuyên gia Cơ Xương Khớp',
        departmentId: 'ngoai-chan-thuong',
        departmentName: 'Khoa Ngoại & Chấn Thương',
        room: 'Phòng 401 - Tầng 4',
        experience: '20 năm kinh nghiệm',
        phone: '0903 999 004',
        rating: 5.0,
        reviewCount: 195,
        available: true,
        avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80',
        priceStandard: 150000,
        pricePriority: 350000,
        bio: 'Bác sĩ CKII Bùi Văn Hùng có hơn 20 năm kinh nghiệm trong chẩn đoán và điều trị thoái hóa khớp gối, thoát vị đĩa đệm và chấn thương thể thao không cần phẫu thuật.',
        education: [
            'Bác sĩ Chuyên khoa II Ngoại Chấn thương Chỉnh hình',
            'Tu nghiệp tại Trung tâm Y học Thể thao Seoul (Hàn Quốc)'
        ],
        specialties: [
            'Thoái hóa khớp gối, tiêm huyết tương giàu tiểu cầu (PRP)',
            'Thoát vị đĩa đệm cột sống cổ và thắt lưng',
            'Chấn thương dây chằng, rách sụn chêm khi chơi thể thao',
            'Đau vai gáy, viêm gân chóp xoay'
        ],
        schedule: 'Thứ 2, 3, 5, 7 (Sáng: 07:30 - 11:30 | Chiều: 13:30 - 16:30)',
        reviews: [
            { patient: 'Lê Văn Q.', rating: 5, date: '13/11/2026', comment: 'Bác Hùng tiêm PRP khớp gối cho tôi cực chuẩn, đỡ đau rõ rệt sau 1 tuần.' }
        ]
    },

    // Khoa Sản Phụ Khoa
    {
        id: 'doc-013',
        name: 'ThS. BS Nguyễn Quỳnh Trang',
        title: 'Thạc sĩ - Bác sĩ Sản Phụ Khoa',
        departmentId: 'san-phu-khoa',
        departmentName: 'Khoa Sản Phụ Khoa',
        room: 'Phòng 405 - Tầng 4',
        experience: '15 năm kinh nghiệm',
        phone: '0903 999 005',
        rating: 4.9,
        reviewCount: 220,
        available: true,
        avatar: 'https://images.unsplash.com/photo-1594824813590-79883500c598?w=300&auto=format&fit=crop&q=80',
        priceStandard: 150000,
        pricePriority: 350000,
        bio: 'Thạc sĩ Nguyễn Quỳnh Trang từng công tác tại Bệnh viện Từ Dũ, chuyên gia siêu âm hình thái thai nhi 4D/5D và điều trị rối loạn nội tiết tố nữ.',
        education: [
            'Thạc sĩ Sản Phụ Khoa - Đại học Y Dược TP.HCM',
            'Chứng chỉ Siêu âm Sản Phụ khoa thực hành của ISUOG',
            'Chứng chỉ Soi cổ tử cung tầm soát ung thư cổ tử cung'
        ],
        specialties: [
            'Khám thai định kỳ, siêu âm dị tật thai 4D chất lượng cao',
            'Tầm soát ung thư cổ tử cung bằng phương pháp ThinPrep & HPV DNA',
            'Khám và điều trị viêm nhiễm phụ khoa, nấm âm đạo tái phát',
            'Tư vấn tiền mãn kinh, rối loạn kinh nguyệt'
        ],
        schedule: 'Thứ 2 - Thứ 7 (Sáng: 08:00 - 12:00 | Chiều: 13:30 - 17:30)',
        reviews: [
            { patient: 'Ngô Thanh H.', rating: 5, date: '22/11/2026', comment: 'Bác Trang siêu âm kỹ từng ngón tay ngón chân của bé, giải thích siêu âm làm mẹ an tâm tuyệt đối.' }
        ]
    }
];

// Khung giờ khám chuẩn
const DEFAULT_TIME_SLOTS = [
    '08:00 - 08:30', '08:30 - 09:00', '09:00 - 09:30', 
    '09:30 - 10:00', '10:00 - 10:30', '10:30 - 11:00',
    '13:30 - 14:00', '14:00 - 14:30', '14:30 - 15:00',
    '15:00 - 15:30', '15:30 - 16:00', '16:00 - 16:30'
];

// Lấy ngày hôm nay định dạng YYYY-MM-DD
function getTodayString(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

// Dữ liệu Phiếu khám ban đầu (Bao gồm lịch sắp tới và lịch sử đã khám)
const INITIAL_APPOINTMENTS = [
    {
        id: 'PK-1021',
        patientName: 'Trần Văn Nam',
        phone: '0912 345 678',
        dob: '1988-04-12',
        gender: 'Nam',
        departmentId: 'noi-tong-quat',
        departmentName: 'Khoa Nội Tổng Quát',
        doctorId: 'doc-001',
        doctorName: 'BS. CKII Nguyễn Văn An',
        room: 'Phòng 101 - Tầng 1',
        isRandomDoctor: false,
        type: 'priority',
        date: getTodayString(0),
        timeSlot: '08:00 - 08:30',
        symptoms: 'Thường xuyên đau thượng vị, ợ hơi, chướng bụng sau khi ăn no.',
        status: 'waiting',
        diagnosis: '',
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
    },
    {
        id: 'PK-1022',
        patientName: 'Lê Thị Thu Thảo',
        phone: '0988 765 432',
        dob: '1995-09-20',
        gender: 'Nữ',
        departmentId: 'tim-mach',
        departmentName: 'Khoa Tim Mạch',
        doctorId: 'doc-003',
        doctorName: 'PGS. TS. BS Lê Hoàng Quân',
        room: 'Phòng 201 - Tầng 2',
        isRandomDoctor: true,
        type: 'standard',
        date: getTodayString(0),
        timeSlot: '09:00 - 09:30',
        symptoms: 'Hồi hộp đánh trống ngực, khó thở nhẹ khi leo cầu thang.',
        status: 'waiting',
        diagnosis: '',
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
    },
    {
        id: 'PK-1023',
        patientName: 'Nguyễn Minh Khang',
        phone: '0934 567 890',
        dob: '2019-06-15',
        gender: 'Nam',
        departmentId: 'nhi-khoa',
        departmentName: 'Khoa Nhi',
        doctorId: 'doc-005',
        doctorName: 'ThS. BS Đỗ Thị Thúy Hằng',
        room: 'Phòng 105 - Tầng 1',
        isRandomDoctor: false,
        type: 'priority',
        date: getTodayString(1),
        timeSlot: '09:30 - 10:00',
        symptoms: 'Bé sốt 38.5 độ ngày thứ 2, ho khan từng cơn, biếng ăn.',
        status: 'waiting',
        diagnosis: '',
        createdAt: new Date(Date.now() - 3600000 * 8).toISOString()
    },
    {
        id: 'PK-1024',
        patientName: 'Hoàng Quốc Tuấn',
        phone: '0908 888 999',
        dob: '1992-02-28',
        gender: 'Nam',
        departmentId: 'da-lieu',
        departmentName: 'Khoa Da Liễu',
        doctorId: 'doc-009',
        doctorName: 'BS. CKI Phan Kim Oanh',
        room: 'Phòng 301 - Tầng 3',
        isRandomDoctor: false,
        type: 'priority',
        date: getTodayString(1),
        timeSlot: '14:00 - 14:30',
        symptoms: 'Nổi mẩn đỏ ngứa vùng cẳng tay và lưng sau khi ăn hải sản.',
        status: 'waiting',
        diagnosis: '',
        createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
    },
    {
        id: 'PK-1025',
        patientName: 'Đặng Thu Hà',
        phone: '0918 222 333',
        dob: '1990-07-14',
        gender: 'Nữ',
        departmentId: 'san-phu-khoa',
        departmentName: 'Khoa Sản Phụ Khoa',
        doctorId: 'doc-013',
        doctorName: 'ThS. BS Nguyễn Quỳnh Trang',
        room: 'Phòng 405 - Tầng 4',
        isRandomDoctor: false,
        type: 'standard',
        date: getTodayString(2),
        timeSlot: '10:00 - 10:30',
        symptoms: 'Khám thai định kỳ 22 tuần, siêu âm hình thái 4D.',
        status: 'waiting',
        diagnosis: '',
        createdAt: new Date(Date.now() - 3600000 * 15).toISOString()
    },
    {
        id: 'PK-1026',
        patientName: 'Võ Thị Kim Liên',
        phone: '0977 123 456',
        dob: '1976-11-03',
        gender: 'Nữ',
        departmentId: 'tai-mui-hong',
        departmentName: 'Khoa Tai Mũi Họng',
        doctorId: 'doc-007',
        doctorName: 'BS. CKII Hoàng Đình Trọng',
        room: 'Phòng 205 - Tầng 2',
        isRandomDoctor: true,
        type: 'standard',
        date: getTodayString(-2),
        timeSlot: '10:30 - 11:00',
        symptoms: 'Nghẹt mũi kéo dài, đau vùng trán và hốc mắt khi cúi đầu.',
        status: 'completed',
        diagnosis: 'Viêm xoang hàm sàng cấp. Đã kê đơn kháng sinh và thuốc xịt kháng viêm.',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
    },
    {
        id: 'PK-1027',
        patientName: 'Bùi Quang Huy',
        phone: '0903 111 222',
        dob: '1982-05-18',
        gender: 'Nam',
        departmentId: 'ngoai-chan-thuong',
        departmentName: 'Khoa Ngoại & Chấn Thương',
        doctorId: 'doc-012',
        doctorName: 'BS. CKII Bùi Văn Hùng',
        room: 'Phòng 401 - Tầng 4',
        isRandomDoctor: false,
        type: 'priority',
        date: getTodayString(-4),
        timeSlot: '08:30 - 09:00',
        symptoms: 'Đau nhức khớp gối phải khi lên xuống cầu thang, có tiếng lục cục.',
        status: 'completed',
        diagnosis: 'Thoái hóa khớp gối độ 2. Điều trị nội khoa bảo tồn, bổ sung glucosamine.',
        createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
    },
    {
        id: 'PK-1028',
        patientName: 'Phạm Ngọc Lan',
        phone: '0945 678 123',
        dob: '1998-12-05',
        gender: 'Nữ',
        departmentId: 'mat',
        departmentName: 'Khoa Mắt',
        doctorId: 'doc-011',
        doctorName: 'ThS. BS Đặng Hoài Nam',
        room: 'Phòng 305 - Tầng 3',
        isRandomDoctor: true,
        type: 'standard',
        date: getTodayString(-6),
        timeSlot: '14:30 - 15:00',
        symptoms: 'Mắt mờ nhìn xa khó, thường xuyên mỏi mắt và đau đầu khi làm việc máy tính.',
        status: 'completed',
        diagnosis: 'Tật khúc xạ: Cận loạn thị 2.5 độ hai mắt. Đã đo và kê đơn kính.',
        createdAt: new Date(Date.now() - 86400000 * 6).toISOString()
    },
    {
        id: 'PK-1029',
        patientName: 'Trịnh Đình Trọng',
        phone: '0966 333 444',
        dob: '1985-08-30',
        gender: 'Nam',
        departmentId: 'noi-tong-quat',
        departmentName: 'Khoa Nội Tổng Quát',
        doctorId: 'doc-002',
        doctorName: 'ThS. BS Trần Minh Đức',
        room: 'Phòng 102 - Tầng 1',
        isRandomDoctor: false,
        type: 'standard',
        date: getTodayString(-9),
        timeSlot: '09:00 - 09:30',
        symptoms: 'Nóng rát sau xương ức, nuốt vướng khó chịu, đắng miệng buổi sáng.',
        status: 'completed',
        diagnosis: 'Bệnh trào ngược dạ dày thực quản (GERD) độ A. Đã kê đơn thuốc ức chế PPI.',
        createdAt: new Date(Date.now() - 86400000 * 9).toISOString()
    },
    {
        id: 'PK-1030',
        patientName: 'Ngô Phương Anh',
        phone: '0979 555 666',
        dob: '2021-03-22',
        gender: 'Nữ',
        departmentId: 'nhi-khoa',
        departmentName: 'Khoa Nhi',
        doctorId: 'doc-006',
        doctorName: 'BS. CKI Vũ Quốc Bảo',
        room: 'Phòng 106 - Tầng 1',
        isRandomDoctor: true,
        type: 'standard',
        date: getTodayString(-12),
        timeSlot: '15:30 - 16:00',
        symptoms: 'Bé chậm tăng cân, rụng tóc vành khăn, đổ mồ hôi trộm ban đêm.',
        status: 'completed',
        diagnosis: 'Thiếu vi chất và còi xương dinh dưỡng nhẹ. Đã tư vấn bổ sung Vitamin D3 K2.',
        createdAt: new Date(Date.now() - 86400000 * 12).toISOString()
    }
];

// Đối tượng Quản lý dữ liệu tập trung
const ClinicData = {
    // Khởi tạo dữ liệu
    init() {
        if (!localStorage.getItem(STORAGE_KEYS.DEPARTMENTS)) {
            localStorage.setItem(STORAGE_KEYS.DEPARTMENTS, JSON.stringify(INITIAL_DEPARTMENTS));
        }
        // Luôn cập nhật hoặc nạp bác sĩ giàu dữ liệu
        const storedDocs = localStorage.getItem(STORAGE_KEYS.DOCTORS);
        if (!storedDocs || !storedDocs.includes('bio')) {
            localStorage.setItem(STORAGE_KEYS.DOCTORS, JSON.stringify(INITIAL_DOCTORS));
        }
        const storedAppts = localStorage.getItem(STORAGE_KEYS.APPOINTMENTS);
        if (!storedAppts || JSON.parse(storedAppts).length < 10) {
            localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(INITIAL_APPOINTMENTS));
        }
        if (!localStorage.getItem(STORAGE_KEYS.CURRENT_DOCTOR)) {
            localStorage.setItem(STORAGE_KEYS.CURRENT_DOCTOR, 'all');
        }
    },

    // Lấy danh sách Chuyên khoa
    getDepartments() {
        this.init();
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.DEPARTMENTS)) || INITIAL_DEPARTMENTS;
        } catch {
            return INITIAL_DEPARTMENTS;
        }
    },

    // Lấy thông tin 1 chuyên khoa
    getDepartmentById(id) {
        const deps = this.getDepartments();
        return deps.find(d => d.id === id);
    },

    // Lấy danh sách Bác sĩ (hỗ trợ lọc theo khoa và tìm kiếm)
    getDoctors(departmentId = null, query = null) {
        this.init();
        let docs = [];
        try {
            docs = JSON.parse(localStorage.getItem(STORAGE_KEYS.DOCTORS)) || INITIAL_DOCTORS;
        } catch {
            docs = INITIAL_DOCTORS;
        }
        if (departmentId && departmentId !== 'all') {
            docs = docs.filter(d => d.departmentId === departmentId);
        }
        if (query && query.trim()) {
            const q = query.trim().toLowerCase();
            docs = docs.filter(d => 
                d.name.toLowerCase().includes(q) ||
                d.title.toLowerCase().includes(q) ||
                d.departmentName.toLowerCase().includes(q) ||
                (d.specialties && d.specialties.some(s => s.toLowerCase().includes(q)))
            );
        }
        return docs;
    },

    // Lấy bác sĩ theo ID
    getDoctorById(id) {
        const docs = this.getDoctors();
        return docs.find(d => d.id === id);
    },

    // Lấy bác sĩ ngẫu nhiên thuộc chuyên khoa
    getRandomDoctorByDepartment(departmentId) {
        const doctorsInDept = this.getDoctors(departmentId);
        if (!doctorsInDept || doctorsInDept.length === 0) {
            const allDocs = this.getDoctors();
            return allDocs[Math.floor(Math.random() * allDocs.length)];
        }
        const randomIndex = Math.floor(Math.random() * doctorsInDept.length);
        return doctorsInDept[randomIndex];
    },

    // Tính toán giờ còn trống cho bác sĩ vào ngày cụ thể
    getAvailableSlots(doctorId, date = getTodayString(0)) {
        this.init();
        const allAppointments = this.getAppointments();
        
        // Lấy danh sách các slot đã được đặt (trừ những ca đã hủy)
        const bookedSlots = allAppointments
            .filter(a => (doctorId === 'all' || a.doctorId === doctorId) && a.date === date && a.status !== 'cancelled')
            .map(a => a.timeSlot);

        return DEFAULT_TIME_SLOTS.map((slot, idx) => ({
            id: `slot-${idx + 1}`,
            slot: slot,
            time: slot,
            period: idx < 5 ? 'morning' : 'afternoon',
            available: !bookedSlots.includes(slot),
            isBooked: bookedSlots.includes(slot)
        }));
    },

    // Lấy danh sách Phiếu khám
    getAppointments() {
        this.init();
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.APPOINTMENTS)) || INITIAL_APPOINTMENTS;
        } catch {
            return INITIAL_APPOINTMENTS;
        }
    },

    // Lấy phiếu khám theo ID
    getAppointmentById(id) {
        const list = this.getAppointments();
        return list.find(a => a.id === id);
    },

    // Lấy phiếu khám theo số điện thoại
    getAppointmentsByPhone(phone) {
        const cleanPhone = phone.replace(/[\s\.\-]+/g, '');
        return this.getAppointments().filter(a => a.phone.replace(/[\s\.\-]+/g, '').includes(cleanPhone));
    },

    // Lọc phiếu khám cho Bác sĩ
    getAppointmentsForDoctor(doctorId = 'all', filterDate = null) {
        let list = this.getAppointments();
        if (doctorId && doctorId !== 'all') {
            list = list.filter(a => a.doctorId === doctorId);
        }
        if (filterDate) {
            list = list.filter(a => a.date === filterDate);
        }
        return list;
    },

    // Tạo phiếu khám mới
    createAppointment(formData) {
        this.init();
        const appointments = this.getAppointments();

        let doctor = null;
        let isRandom = false;

        // QUY TẮC: Khám Thường (standard) bác sĩ LUÔN LUÔN là ngẫu nhiên; Khám Ưu Tiên mới được chọn bác sĩ
        if (formData.type === 'standard' || !formData.doctorId || formData.doctorId === 'random' || formData.doctorId === '') {
            doctor = this.getRandomDoctorByDepartment(formData.departmentId);
            isRandom = true;
        } else {
            doctor = this.getDoctorById(formData.doctorId);
            if (!doctor) {
                doctor = this.getRandomDoctorByDepartment(formData.departmentId);
                isRandom = true;
            }
        }

        const department = this.getDepartmentById(formData.departmentId);

        // Sinh mã phiếu duy nhất dạng PK-XXXX
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        const newId = `PK-${randomNum}`;

        const newAppointment = {
            id: newId,
            patientName: formData.patientName.trim(),
            phone: formData.phone.trim(),
            dob: formData.dob || '',
            gender: formData.gender || 'Nam',
            departmentId: formData.departmentId,
            departmentName: department ? department.name : 'Khám Đa Khoa',
            doctorId: doctor ? doctor.id : 'doc-001',
            doctorName: doctor ? doctor.name : 'Bác sĩ Thường trực',
            room: doctor ? doctor.room : 'Phòng Tiếp Đón',
            isRandomDoctor: isRandom,
            type: formData.type || 'standard',
            date: formData.date || getTodayString(0),
            timeSlot: formData.timeSlot || '08:00 - 08:30',
            symptoms: formData.symptoms ? formData.symptoms.trim() : 'Khám sức khỏe tổng quát',
            status: 'waiting',
            diagnosis: '',
            createdAt: new Date().toISOString()
        };

        // Chèn vào đầu danh sách
        appointments.unshift(newAppointment);
        localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));

        return {
            success: true,
            appointment: newAppointment,
            assignedDoctor: doctor,
            isRandomDoctor: isRandom
        };
    },

    // Cập nhật trạng thái phiếu khám & chẩn đoán
    updateAppointmentStatus(id, newStatus, diagnosis = null) {
        const appointments = this.getAppointments();
        const index = appointments.findIndex(a => a.id === id);
        if (index === -1) return false;

        appointments[index].status = newStatus;
        if (diagnosis !== null) {
            appointments[index].diagnosis = diagnosis;
        }
        localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
        return appointments[index];
    },

    // Hủy phiếu khám
    cancelAppointment(id) {
        return this.updateAppointmentStatus(id, 'cancelled');
    },

    // Quản lý Bác sĩ đang xem trong phiên làm việc
    getCurrentDoctorSession() {
        return localStorage.getItem(STORAGE_KEYS.CURRENT_DOCTOR) || 'all';
    },

    setCurrentDoctorSession(doctorId) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_DOCTOR, doctorId);
    },

    // Reset về dữ liệu mẫu nếu cần
    resetToDefault() {
        localStorage.setItem(STORAGE_KEYS.DEPARTMENTS, JSON.stringify(INITIAL_DEPARTMENTS));
        localStorage.setItem(STORAGE_KEYS.DOCTORS, JSON.stringify(INITIAL_DOCTORS));
        localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(INITIAL_APPOINTMENTS));
        localStorage.setItem(STORAGE_KEYS.CURRENT_DOCTOR, 'all');
    }
};

// Đảm bảo chạy khởi tạo ngay khi nạp file
ClinicData.init();

// Export sang window để các file script khác gọi
if (typeof window !== 'undefined') {
    window.ClinicData = ClinicData;
    window.getTodayString = getTodayString;
    window.DEFAULT_TIME_SLOTS = DEFAULT_TIME_SLOTS;
}
