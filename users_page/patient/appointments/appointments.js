/**
 * HEALTHCARE CLINIC - APPOINTMENTS DRAWER MODULE
 * Quản lý danh sách lịch hẹn bên phải trang web, phân trang 5 lịch/trang.
 * 
 * NGUYÊN TẮC:
 * 1. KHÔNG dùng mock data / dữ liệu giả.
 * 2. KHÔNG gọi /api/appointments cũ (FastAPI cũ) để tránh lỗi 404.
 * 3. Lưu trữ các lịch hẹn do chính bệnh nhân đã đặt thành công trong trình duyệt.
 */

(function () {
    'use strict';

    const STORAGE_KEY = 'miniclinic_patient_appointments_v1';
    const ITEMS_PER_PAGE = 5;

    // Quản lý trạng thái nội bộ
    let currentPage = 1;
    let currentFilter = 'all'; // 'all', 'upcoming', 'completed'

    // =========================================================================
    // 1. TRUY XUẤT DỮ LIỆU TỪ LOCAL STORAGE (LỊCH THỰC TẾ)
    // =========================================================================
    function getStoredAppointments() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const list = JSON.parse(raw);
                if (Array.isArray(list)) return list;
            }
        } catch (e) {
            console.warn('[Appointments] Reading localStorage error:', e);
        }
        return [];
    }

    function addAppointment(apt) {
        if (!apt) return;
        const list = getStoredAppointments();
        const code = apt.code || apt.id;
        const existingIdx = list.findIndex(a => (a.code === code || a.id === code));
        if (existingIdx >= 0) {
            list[existingIdx] = { ...list[existingIdx], ...apt };
        } else {
            list.unshift(apt);
        }
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } catch (e) {}
        renderDrawer();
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
    // 2. TỰ ĐỘNG SINH KHUNG GIAO DIỆN NẾU TRANG CHƯA CÓ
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
                    <span class="my-appts-sub" id="myApptsCountBadge">0 lịch hẹn</span>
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
    // 3. LOGIC MỞ/ĐÓNG DRAWER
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
    // 4. RENDER NỘI DUNG & PHÂN TRANG (5 LỊCH / TRANG)
    // =========================================================================
    function renderDrawer() {
        ensureDrawerDOMElements();

        const allAppts = getStoredAppointments();

        // Đếm theo nhóm
        const upcomingAppts = allAppts.filter(a => a.status === 'waiting' || a.status === 'in_progress' || a.status === 'pending' || a.status === 'approved');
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
                    <p style="font-size: 0.85rem; color: #64748b;">Các lịch bạn đặt khám thành công sẽ xuất hiện tại đây để tiện theo dõi.</p>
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
            } else if (item.status === 'approved') {
                statusLabel = 'Đã xác nhận';
                statusClass = 'status-upcoming';
            }

            const isPriority = (item.type === 'priority');
            const typeBadge = isPriority
                ? '<span class="appt-type-badge"><i class="fa-solid fa-star"></i> Khám Ưu Tiên</span>'
                : '<span class="appt-type-badge" style="background: #e2e8f0; color: #475569;"><i class="fa-solid fa-user"></i> Khám Thường</span>';

            const apptCode = item.code || item.id;

            cardsHtml += `
                <div class="drawer-appt-card">
                    <div class="appt-card-top">
                        <span class="appt-card-id">${apptCode}</span>
                        <span class="appt-status-tag ${statusClass}">
                            <i class="fa-solid ${item.status === 'completed' ? 'fa-check' : 'fa-clock'}"></i>
                            ${statusLabel}
                        </span>
                    </div>

                    <div class="appt-card-doc">
                        <div class="appt-doc-avatar">${initial}</div>
                        <div class="appt-doc-info">
                            <div class="appt-doc-name">${item.doctorName || 'Bác sĩ chuyên khoa'}</div>
                            <div class="appt-doc-dept">${item.departmentName || 'Chuyên khoa'}</div>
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
                        <button type="button" class="appt-btn-ticket" onclick="if(window.viewTicketById){ window.viewTicketById('${apptCode}'); } else { alert('Mã phiếu khám: ${apptCode}'); }">
                            <i class="fa-solid fa-ticket"></i> Xem Phiếu
                        </button>
                    </div>
                </div>
            `;
        });

        listContainer.innerHTML = cardsHtml;
    }

    // =========================================================================
    // 5. GẮN SỰ KIỆN TOÀN CỤC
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

        // Backdrop click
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
    // 6. PUBLIC API & TỰ KHỞI ĐỘNG
    // =========================================================================
    const AppointmentsDrawer = {
        init() {
            ensureDrawerDOMElements();
            bindEvents();
            renderDrawer();
        },
        open: openDrawer,
        close: closeDrawer,
        render: renderDrawer,
        addAppointment: addAppointment,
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
