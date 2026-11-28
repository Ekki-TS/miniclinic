/**
 * HEALTHCARE CLINIC - APPOINTMENTS DRAWER & DATA MODULE
 * Folder: /appointments/
 * Module quản lý danh sách lịch hẹn bên phải trang web, phân trang 5 lịch/trang,
 * kèm sẵn 10 dữ liệu lịch khám ảo (5 sắp tới + 5 đã khám).
 */

(function () {
    'use strict';

    // Helper tính ngày linh hoạt
    function getOffsetDate(offsetDays = 0) {
        const d = new Date();
        d.setDate(d.getDate() + offsetDays);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    // =========================================================================
    // 1. TẬP DỮ LIỆU LỊCH KHÁM ẢO (10 APPOINTMENTS MẪU CHUẨN)
    // =========================================================================
    const MOCK_APPOINTMENTS = [
        // 5 LỊCH KHÁM SẮP TỚI (WAITING / IN_PROGRESS)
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
            date: getOffsetDate(0),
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
            date: getOffsetDate(0),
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
            date: getOffsetDate(1),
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
            date: getOffsetDate(1),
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
            date: getOffsetDate(2),
            timeSlot: '10:00 - 10:30',
            symptoms: 'Khám thai định kỳ 22 tuần, siêu âm hình thái 4D.',
            status: 'waiting',
            diagnosis: '',
            createdAt: new Date(Date.now() - 3600000 * 15).toISOString()
        },

        // 5 LỊCH ĐÃ KHÁM TRONG QUÁ KHỨ CÓ CHẨN ĐOÁN CHI TIẾT (COMPLETED)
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
            date: getOffsetDate(-2),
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
            date: getOffsetDate(-4),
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
            date: getOffsetDate(-6),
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
            date: getOffsetDate(-9),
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
            date: getOffsetDate(-12),
            timeSlot: '15:30 - 16:00',
            symptoms: 'Bé chậm tăng cân, rụng tóc vành khăn, đổ mồ hôi trộm ban đêm.',
            status: 'completed',
            diagnosis: 'Thiếu vi chất và còi xương dinh dưỡng nhẹ. Đã tư vấn bổ sung Vitamin D3 K2.',
            createdAt: new Date(Date.now() - 86400000 * 12).toISOString()
        }
    ];

    const STORAGE_KEY = 'healthcare_appointments_v1';
    const ITEMS_PER_PAGE = 5;

    // Quản lý trạng thái nội bộ
    let currentPage = 1;
    let currentFilter = 'all'; // 'all', 'upcoming', 'completed'

    // =========================================================================
    // 2. KHỞI TẠO & ĐỒNG BỘ DỮ LIỆU
    // =========================================================================
    async function syncWithBackend() {
        try {
            const res = await fetch('/api/appointments');
            const result = await res.json();
            if (result && Array.isArray(result.data) && result.data.length > 0) {
                if (window.ClinicData && typeof window.ClinicData.setAppointments === 'function') {
                    window.ClinicData.setAppointments(result.data);
                } else {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(result.data));
                }
                renderDrawer();
            }
        } catch (e) {
            console.warn('[Appointments] Cannot sync from backend:', e);
        }
    }
    function getStoredAppointments() {
        try {
            if (window.ClinicData && typeof window.ClinicData.getAppointments === 'function') {
                return window.ClinicData.getAppointments();
            }
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const list = JSON.parse(raw);
                if (Array.isArray(list) && list.length >= 10) return list;
            }
        } catch (e) {
            console.warn('[Appointments] Reading localStorage error:', e);
        }
        // Nạp 10 lịch mặc định nếu chưa có hoặc ít hơn 10
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_APPOINTMENTS));
        } catch (e) {}
        return [...MOCK_APPOINTMENTS];
    }

    // Lấy chữ cái đầu của bác sĩ để hiển thị avatar
    function getDocInitial(name) {
        if (!name) return 'B';
        const cleanName = name.replace(/^(BS\.?\s*CK[I|II]*|ThS\.?\s*BS|PGS\.?\s*TS\.?\s*BS|TS\.?\s*BS|GS\.?\s*TS\.?\s*BS)\s*/i, '').trim();
        const parts = cleanName.split(/\s+/);
        const lastName = parts[parts.length - 1];
        return lastName ? lastName.charAt(0).toUpperCase() : 'B';
    }

    // Định dạng ngày hiển thị dd/mm/yyyy
    function formatDateStr(dateStr) {
        if (!dateStr) return '';
        const parts = dateStr.split('-');
        if (parts.length === 3) {
            return `${parts[2]}/${parts[1]}/${parts[0]}`;
        }
        return dateStr;
    }

    // =========================================================================
    // 3. TỰ ĐỘNG SINH KHUNG GIAO DIỆN NẾU TRANG CHƯA CÓ
    // =========================================================================
    function ensureDrawerDOMElements() {
        // 1. Floating launcher button
        if (!document.getElementById('openMyAppointmentsBtn')) {
            const btn = document.createElement('div');
            btn.className = 'floating-my-appts-btn';
            btn.id = 'openMyAppointmentsBtn';
            btn.setAttribute('role', 'button');
            btn.setAttribute('aria-label', 'Xem danh sách lịch hẹn của bạn');
            btn.innerHTML = `
                <div class="my-appts-badge-icon">
                    <i class="fa-solid fa-calendar-check"></i>
                    <span class="pulse-indicator"></span>
                </div>
                <div class="my-appts-label-box">
                    <span class="my-appts-title">Lịch Hẹn Của Bạn</span>
                    <span class="my-appts-sub" id="myApptsCountBadge">10 lịch hẹn</span>
                </div>
            `;
            document.body.appendChild(btn);
        }

        // 2. Backdrop
        if (!document.getElementById('myApptsDrawerBackdrop')) {
            const backdrop = document.createElement('div');
            backdrop.className = 'my-appts-drawer-backdrop';
            backdrop.id = 'myApptsDrawerBackdrop';
            document.body.appendChild(backdrop);
        }

        // 3. Right Drawer
        if (!document.getElementById('myApptsDrawer')) {
            const drawer = document.createElement('aside');
            drawer.className = 'my-appts-drawer';
            drawer.id = 'myApptsDrawer';
            drawer.setAttribute('aria-label', 'Các Lịch Hẹn Của Bạn');
            drawer.innerHTML = `
                <div class="drawer-header">
                    <div class="drawer-header-left">
                        <div class="drawer-icon-box">
                            <i class="fa-solid fa-calendar-days"></i>
                        </div>
                        <div>
                            <h3>Các Lịch Hẹn Của Bạn</h3>
                            <p class="drawer-sub">Lịch khám sắp tới &amp; lịch sử đã khám</p>
                        </div>
                    </div>
                    <button type="button" class="drawer-close-btn" id="closeMyApptsDrawerBtn" aria-label="Đóng bảng lịch hẹn">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>

                <div class="drawer-filter-tabs">
                    <button type="button" class="drawer-tab active" data-tab="all">
                        Tất Cả <span class="tab-count" id="countTabAll">0</span>
                    </button>
                    <button type="button" class="drawer-tab" data-tab="upcoming">
                        Sắp Tới <span class="tab-count" id="countTabUpcoming">0</span>
                    </button>
                    <button type="button" class="drawer-tab" data-tab="completed">
                        Đã Khám <span class="tab-count" id="countTabCompleted">0</span>
                    </button>
                </div>

                <div class="drawer-body" id="myApptsListContainer">
                    <!-- Render động bằng JS -->
                </div>

                <div class="drawer-footer">
                    <div class="drawer-pagination-info" id="drawerPaginationInfo">
                        Trang 1 / 1
                    </div>
                    <div class="drawer-pagination-btns">
                        <button type="button" class="pag-btn" id="drawerPrevPageBtn" title="Trang trước">
                            <i class="fa-solid fa-chevron-left"></i> Trước
                        </button>
                        <div class="pag-pages-list" id="drawerPageNumbers"></div>
                        <button type="button" class="pag-btn" id="drawerNextPageBtn" title="Trang kế">
                            Sau <i class="fa-solid fa-chevron-right"></i>
                        </button>
                    </div>
                </div>
            `;
            document.body.appendChild(drawer);
        }
    }

    // =========================================================================
    // 4. LOGIC MỞ/ĐÓNG DRAWER
    // =========================================================================
    function openDrawer() {
        ensureDrawerDOMElements();
        const drawer = document.getElementById('myApptsDrawer');
        const backdrop = document.getElementById('myApptsDrawerBackdrop');
        if (drawer) drawer.classList.add('open');
        if (backdrop) backdrop.classList.add('open');
        document.body.style.overflow = 'hidden';
        if (typeof window.setActiveNavLink === 'function') {
            window.setActiveNavLink('navMyAppointmentsBtn');
        }
        renderDrawer();
    }

    function closeDrawer() {
        const drawer = document.getElementById('myApptsDrawer');
        const backdrop = document.getElementById('myApptsDrawerBackdrop');
        if (drawer) drawer.classList.remove('open');
        if (backdrop) backdrop.classList.remove('open');
        document.body.style.overflow = '';
        if (typeof window.updateScrollSpy === 'function') {
            window.updateScrollSpy();
        }
    }

    // =========================================================================
    // 5. RENDER NỘI DUNG & PHÂN TRANG (5 LỊCH / TRANG)
    // =========================================================================
    function renderDrawer() {
        ensureDrawerDOMElements();

        const allAppts = getStoredAppointments();

        // Đếm theo nhóm
        const upcomingAppts = allAppts.filter(a => a.status === 'waiting' || a.status === 'in_progress');
        const completedAppts = allAppts.filter(a => a.status === 'completed');

        // Cập nhật tab badges & count badges
        const countAll = document.getElementById('countTabAll');
        const countUp = document.getElementById('countTabUpcoming');
        const countComp = document.getElementById('countTabCompleted');
        const launcherBadge = document.getElementById('myApptsCountBadge');
        const navApptBadge = document.getElementById('navApptBadge');

        if (countAll) countAll.textContent = allAppts.length;
        if (countUp) countUp.textContent = upcomingAppts.length;
        if (countComp) countComp.textContent = completedAppts.length;
        if (launcherBadge) launcherBadge.textContent = `${allAppts.length} lịch hẹn`;
        if (navApptBadge) navApptBadge.textContent = allAppts.length;

        // Lọc danh sách theo Tab
        let filtered = [];
        if (currentFilter === 'upcoming') {
            filtered = upcomingAppts;
        } else if (currentFilter === 'completed') {
            filtered = completedAppts;
        } else {
            filtered = allAppts;
        }

        // Sắp xếp: Mới nhất / Sắp tới lên đầu
        filtered = [...filtered].sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt));

        // Phân trang 5 lịch mỗi trang
        const totalItems = filtered.length;
        const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE) || 1;
        if (currentPage > totalPages) currentPage = totalPages;
        if (currentPage < 1) currentPage = 1;

        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const pageItems = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

        // Hiển thị thông tin phân trang
        const infoEl = document.getElementById('drawerPaginationInfo');
        if (infoEl) {
            infoEl.innerHTML = `Trang <strong>${currentPage}</strong> / <strong>${totalPages}</strong> (Hiển thị <strong>${pageItems.length}/${totalItems}</strong> lịch)`;
        }

        // Nút Prev / Next
        const prevBtn = document.getElementById('drawerPrevPageBtn');
        const nextBtn = document.getElementById('drawerNextPageBtn');
        if (prevBtn) prevBtn.disabled = (currentPage <= 1);
        if (nextBtn) nextBtn.disabled = (currentPage >= totalPages);

        // Nút số trang
        const numContainer = document.getElementById('drawerPageNumbers');
        if (numContainer) {
            let html = '';
            for (let i = 1; i <= totalPages; i++) {
                html += `<button type="button" class="pag-page-num ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
            }
            numContainer.innerHTML = html;
            numContainer.querySelectorAll('.pag-page-num').forEach(btn => {
                btn.addEventListener('click', () => {
                    currentPage = parseInt(btn.dataset.page);
                    renderDrawer();
                });
            });
        }

        // Render Cards
        const listContainer = document.getElementById('myApptsListContainer');
        if (!listContainer) return;

        if (pageItems.length === 0) {
            listContainer.innerHTML = `
                <div class="empty-state" style="padding: 40px 20px; text-align: center;">
                    <i class="fa-solid fa-calendar-xmark" style="font-size: 2.2rem; color: #a78bfa; margin-bottom: 12px; display: block;"></i>
                    <h4 style="font-size: 1rem; color: #1e293b; margin-bottom: 6px;">Không có lịch hẹn nào</h4>
                    <p style="font-size: 0.85rem; color: #64748b;">Chưa có lịch hẹn nào trong danh mục này.</p>
                </div>
            `;
            return;
        }

        let cardsHtml = '';
        pageItems.forEach(item => {
            const initial = getDocInitial(item.doctorName);
            let statusLabel = 'Chờ khám';
            let statusClass = 'status-upcoming';

            if (item.status === 'completed') {
                statusLabel = 'Đã khám';
                statusClass = 'status-completed';
            } else if (item.status === 'in_progress') {
                statusLabel = 'Đang khám';
                statusClass = 'status-inprogress';
            } else if (item.status === 'cancelled') {
                statusLabel = 'Đã hủy';
                statusClass = 'status-cancelled';
            }

            const isPriority = (item.type === 'priority');
            const typeBadge = isPriority
                ? '<span class="appt-type-badge"><i class="fa-solid fa-star"></i> Khám Ưu Tiên</span>'
                : '<span class="appt-type-badge" style="background: #e2e8f0; color: #475569;"><i class="fa-solid fa-user"></i> Khám Thường</span>';

            cardsHtml += `
                <div class="drawer-appt-card">
                    <div class="appt-card-top">
                        <span class="appt-card-id">${item.id}</span>
                        <span class="appt-status-tag ${statusClass}">
                            <i class="fa-solid ${item.status === 'completed' ? 'fa-check' : 'fa-clock'}"></i>
                            ${statusLabel}
                        </span>
                    </div>

                    <div class="appt-card-doc">
                        <div class="appt-doc-avatar">${initial}</div>
                        <div class="appt-doc-info">
                            <div class="appt-doc-name">${item.doctorName}</div>
                            <div class="appt-doc-dept">${item.departmentName}</div>
                        </div>
                    </div>

                    <div class="appt-card-meta">
                        <div class="appt-meta-row">
                            <i class="fa-solid fa-calendar-day"></i>
                            <span><strong>${formatDateStr(item.date)}</strong> (${item.timeSlot})</span>
                        </div>
                        <div class="appt-meta-row">
                            <i class="fa-solid fa-door-open"></i>
                            <span>${item.room || 'Phòng Tiếp Đón'}</span>
                        </div>
                        <div class="appt-meta-row">
                            <i class="fa-solid fa-user-injured"></i>
                            <span>Bệnh nhân: <strong>${item.patientName}</strong> (${item.phone})</span>
                        </div>
                        ${item.diagnosis ? `
                            <div class="appt-meta-row" style="color: #15803d; font-weight: 600;">
                                <i class="fa-solid fa-stethoscope"></i>
                                <span>Chẩn đoán: ${item.diagnosis}</span>
                            </div>
                        ` : ''}
                    </div>

                    <div class="appt-card-actions">
                        ${typeBadge}
                        <button type="button" class="appt-btn-ticket" onclick="if(window.viewTicketById){ window.viewTicketById('${item.id}'); } else { alert('Mã phiếu khám: ${item.id}'); }">
                            <i class="fa-solid fa-ticket"></i> Xem Phiếu
                        </button>
                    </div>
                </div>
            `;
        });

        listContainer.innerHTML = cardsHtml;
    }

    // =========================================================================
    // 6. GẮN SỰ KIỆN TOÀN CỤC
    // =========================================================================
    function bindEvents() {
        ensureDrawerDOMElements();

        // Launcher Button
        const openBtn = document.getElementById('openMyAppointmentsBtn');
        if (openBtn) {
            openBtn.onclick = openDrawer;
        }

        // Header Nav Button (nếu có)
        const navBtn = document.getElementById('navMyAppointmentsBtn');
        if (navBtn) {
            navBtn.onclick = openDrawer;
        }

        // Close Button
        const closeBtn = document.getElementById('closeMyApptsDrawerBtn');
        if (closeBtn) {
            closeBtn.onclick = closeDrawer;
        }

        // Backdrop Click
        const backdrop = document.getElementById('myApptsDrawerBackdrop');
        if (backdrop) {
            backdrop.onclick = closeDrawer;
        }

        // ESC Key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const drawer = document.getElementById('myApptsDrawer');
                if (drawer && drawer.classList.contains('open')) {
                    closeDrawer();
                }
            }
        });

        // Tabs switch
        const tabs = document.querySelectorAll('.drawer-tab');
        tabs.forEach(tab => {
            tab.onclick = () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                currentFilter = tab.dataset.tab;
                currentPage = 1;
                renderDrawer();
            };
        });

        // Prev / Next Buttons
        const prevBtn = document.getElementById('drawerPrevPageBtn');
        if (prevBtn) {
            prevBtn.onclick = () => {
                if (currentPage > 1) {
                    currentPage--;
                    renderDrawer();
                }
            };
        }

        const nextBtn = document.getElementById('drawerNextPageBtn');
        if (nextBtn) {
            nextBtn.onclick = () => {
                currentPage++;
                renderDrawer();
            };
        }
    }

    // =========================================================================
    // 7. PUBLIC API & TỰ KHỞI ĐỘNG
    // =========================================================================
    const AppointmentsDrawer = {
        mockData: MOCK_APPOINTMENTS,
        init() {
            ensureDrawerDOMElements();
            bindEvents();
            renderDrawer();
            syncWithBackend();
        },
        open: openDrawer,
        close: closeDrawer,
        render: renderDrawer,
        getAppointments: getStoredAppointments
    };

    // Export ra Window
    window.AppointmentsDrawer = AppointmentsDrawer;
    window.AppointmentsManager = AppointmentsDrawer;
    window.renderMyAppointmentsDrawer = renderDrawer;
    window.openMyApptsDrawer = openDrawer;

    // Khởi chạy khi DOM sẵn sàng
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => AppointmentsDrawer.init());
    } else {
        AppointmentsDrawer.init();
    }
})();
