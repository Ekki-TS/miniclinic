/**
 * OceanCare Clinic - Patient Portal JavaScript
 * Xử lý: Lưới bác sĩ, tìm kiếm, lọc khoa, chi tiết bác sĩ, form đặt lịch với validation JS,
 * kiểm tra giờ trống realtime qua API, tra cứu lịch theo SĐT, và Interactive API Playground.
 */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    // =========================================================================
    // 1. KHỞI TẠO DOM ELEMENTS
    // =========================================================================
    // Header & Navigation
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');

    // Hero Section
    const statDocCount = document.getElementById('statDocCount');

    // Doctor Grid & Filter
    const docSearchInput = document.getElementById('docSearchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const deptFilterContainer = document.getElementById('deptFilterContainer');
    const doctorSortSelect = document.getElementById('doctorSortSelect');
    const doctorsGrid = document.getElementById('doctorsGrid');
    const filterResultCount = document.getElementById('filterResultCount');

    // Booking Form
    const appointmentForm = document.getElementById('appointmentForm');
    const departmentSelect = document.getElementById('departmentSelect');
    const doctorSelect = document.getElementById('doctorSelect');
    const doctorStandardLine = document.getElementById('doctorStandardLine');
    const doctorSelectWrapper = document.getElementById('doctorSelectWrapper');
    const appointmentDate = document.getElementById('appointmentDate');
    const timeSlotsContainer = document.getElementById('timeSlotsContainer');
    const selectedTimeSlotInput = document.getElementById('selectedTimeSlot');
    const slotSummaryPill = document.getElementById('slotSummaryPill');
    const submitBookingBtn = document.getElementById('submitBookingBtn');
    const bookingSpinner = document.getElementById('bookingSpinner');

    // Input Validation Fields
    const patientName = document.getElementById('patientName');
    const patientPhone = document.getElementById('patientPhone');
    const patientDob = document.getElementById('patientDob');
    const patientSymptoms = document.getElementById('patientSymptoms');

    // Error Message Elements
    const nameError = document.getElementById('nameError');
    const phoneError = document.getElementById('phoneError');
    const dobError = document.getElementById('dobError');
    const deptError = document.getElementById('deptError');
    const dateError = document.getElementById('dateError');
    const timeSlotError = document.getElementById('timeSlotError');

    // Modals
    const doctorDetailModal = document.getElementById('doctorDetailModal');
    const doctorDetailContainer = document.getElementById('doctorDetailContainer');
    const closeDoctorModal = document.getElementById('closeDoctorModal');

    const ticketModal = document.getElementById('ticketModal');
    const ticketContainer = document.getElementById('ticketContainer');
    const closeTicketModal = document.getElementById('closeTicketModal');
    const doneTicketBtn = document.getElementById('doneTicketBtn');
    const printTicketBtn = document.getElementById('printTicketBtn');
    const downloadTicketBtn = document.getElementById('downloadTicketBtn');

    // Lookup Section
    const searchPhoneInput = document.getElementById('searchPhoneInput');
    const searchCodeInput = document.getElementById('searchCodeInput');
    const searchBtn = document.getElementById('searchBtn');
    const appointmentResults = document.getElementById('appointmentResults');

    // State
    let currentDeptFilter = 'all';
    let currentSearchTerm = '';
    let currentSort = 'default';
    let currentActiveTicket = null;
    let activeApiEndpoint = 'doctors';
    let activeCodeTab = 'curl';

    // =========================================================================
    // 2. MOBILE MENU & NAVIGATION (CLICK + SCROLL-SPY TỰ ĐỘNG ĐỔI MÀU NÚT ACTIVE)
    // =========================================================================
    const navLinks = navMenu ? navMenu.querySelectorAll('.nav-link') : [];
    const mainHeader = document.getElementById('mainHeader');

    // Hàm cập nhật nút active
    function setActiveNavLink(targetIdentifier) {
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            let isMatch = false;

            if (targetIdentifier === 'navMyAppointmentsBtn' || targetIdentifier === '#myApptsDrawer') {
                isMatch = (link.id === 'navMyAppointmentsBtn');
            } else if (href && targetIdentifier) {
                isMatch = (href === targetIdentifier || href === '#' + targetIdentifier);
            }

            if (isMatch) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }
    window.setActiveNavLink = setActiveNavLink;

    // Scroll-Spy: Theo dõi vị trí các phần trên trang để tự động đổi màu nút tương ứng
    const navSections = [
        { id: 'doctorsSection', href: '#doctorsSection' },
        { id: 'bookingSection', href: '#bookingSection' },
        { id: 'lookupSection', href: '#lookupSection' }
    ];

    function updateScrollSpy() {
        const myDrawer = document.getElementById('myApptsDrawer');
        if (myDrawer && myDrawer.classList.contains('open')) {
            setActiveNavLink('navMyAppointmentsBtn');
            return;
        }

        const scrollPos = window.pageYOffset || document.documentElement.scrollTop;
        const headerOffset = (mainHeader ? mainHeader.offsetHeight : 70) + 120;

        let activeHref = '#doctorsSection';

        for (let i = 0; i < navSections.length; i++) {
            const sec = document.getElementById(navSections[i].id);
            if (sec) {
                const top = sec.offsetTop;
                const bottom = top + sec.offsetHeight;
                if (scrollPos + headerOffset >= top && scrollPos + headerOffset < bottom) {
                    activeHref = navSections[i].href;
                    break;
                }
                if (scrollPos + headerOffset >= top) {
                    activeHref = navSections[i].href;
                }
            }
        }

        setActiveNavLink(activeHref);
    }
    window.updateScrollSpy = updateScrollSpy;

    // Gắn sự kiện click cho các link trong nav
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            if (navMenu) navMenu.classList.remove('open');

            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const targetSec = document.querySelector(href);
                if (targetSec) {
                    const headerHeight = mainHeader ? mainHeader.offsetHeight : 70;
                    const targetTop = targetSec.getBoundingClientRect().top + window.pageYOffset - headerHeight - 10;
                    window.scrollTo({ top: targetTop, behavior: 'smooth' });
                    setActiveNavLink(href);
                }
            } else if (link.id === 'navMyAppointmentsBtn') {
                setActiveNavLink('navMyAppointmentsBtn');
            }
        });
    });

    // Nút "Đặt Lịch Ngay" trên Header
    const bookingCtaBtn = navMenu ? navMenu.querySelector('.booking-cta-btn') : null;
    if (bookingCtaBtn) {
        bookingCtaBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const bookingSec = document.getElementById('bookingSection');
            if (bookingSec) {
                const headerHeight = mainHeader ? mainHeader.offsetHeight : 70;
                const targetTop = bookingSec.getBoundingClientRect().top + window.pageYOffset - headerHeight - 10;
                window.scrollTo({ top: targetTop, behavior: 'smooth' });
                setActiveNavLink('#bookingSection');
            }
        });
    }

    // Toggle menu mobile
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('open');
        });
    }

    // Lắng nghe sự kiện scroll (có requestAnimationFrame để mượt mà)
    let scrollTicker = false;
    window.addEventListener('scroll', () => {
        if (!scrollTicker) {
            window.requestAnimationFrame(() => {
                updateScrollSpy();
                scrollTicker = false;
            });
            scrollTicker = true;
        }
    }, { passive: true });

    // =========================================================================
    // 3. KHỞI TẠO DỮ LIỆU BAN ĐẦU
    // =========================================================================
    const todayStr = window.getTodayString ? window.getTodayString(0) : new Date().toISOString().split('T')[0];
    const maxDateStr = window.getTodayString ? window.getTodayString(30) : '';

    if (appointmentDate) {
        appointmentDate.min = todayStr;
        if (maxDateStr) appointmentDate.max = maxDateStr;
        appointmentDate.value = todayStr;
    }

    // Set max cho ngày sinh là hôm nay
    if (patientDob) {
        patientDob.max = todayStr;
    }

    // Nạp số lượng bác sĩ vào thống kê Hero
    async function updateHeroStats() {
        try {
            const allDoctors = await ClinicAPI.getDoctors();
            if (statDocCount) {
                statDocCount.textContent = `${allDoctors.length}+`;
            }
        } catch (e) {}
    }

    // =========================================================================
    // 4. CHUYÊN KHOA & LƯỚI BÁC SĨ (DOCTOR GRID, SEARCH, FILTER, SORT)
    // Đọc trực tiếp từ database miniclinic qua PHP API (api/public.php)
    // =========================================================================
    async function populateDepartments() {
        try {
            const departments = await ClinicAPI.getDepartments();
            
            // 1. Nạp filter pills cho lưới bác sĩ
            let pillsHtml = `
                <button class="filter-pill ${currentDeptFilter === 'all' ? 'active' : ''}" data-filter="all">
                    <i class="fa-solid fa-border-all"></i> Tất Cả Chuyên Khoa
                </button>
            `;
            departments.forEach(dept => {
                pillsHtml += `
                    <button class="filter-pill ${String(currentDeptFilter) === String(dept.id) ? 'active' : ''}" data-filter="${dept.id}">
                        <i class="fa-solid ${dept.icon || 'fa-stethoscope'}"></i> ${dept.name}
                    </button>
                `;
            });
            deptFilterContainer.innerHTML = pillsHtml;

            // Bắt sự kiện click các pills lọc
            deptFilterContainer.querySelectorAll('.filter-pill').forEach(btn => {
                btn.addEventListener('click', () => {
                    deptFilterContainer.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    currentDeptFilter = btn.dataset.filter;
                    renderDoctors();
                });
            });

            // Cho phép cuộn ngang mượt mà bằng con lăn chuột (mouse wheel) khi thanh scrollbar đã được ẩn
            const deptFiltersScroll = document.querySelector('.dept-filters-scroll');
            if (deptFiltersScroll && !deptFiltersScroll.dataset.wheelBound) {
                deptFiltersScroll.dataset.wheelBound = 'true';
                deptFiltersScroll.addEventListener('wheel', (e) => {
                    if (e.deltaY !== 0) {
                        e.preventDefault();
                        deptFiltersScroll.scrollLeft += e.deltaY;
                    }
                }, { passive: false });
            }

            // 2. Nạp select chuyên khoa trong Form Đặt lịch
            departmentSelect.innerHTML = '<option value="">-- Vui lòng chọn chuyên khoa --</option>';
            departments.forEach(dept => {
                const opt = document.createElement('option');
                opt.value = dept.id;
                opt.textContent = dept.name;
                departmentSelect.appendChild(opt);
            });

            // Mặc định chọn khoa đầu tiên
            if (departments.length > 0) {
                departmentSelect.value = departments[0].id;
                await updateDoctorOptions(departments[0].id);
            }
        } catch (err) {
            console.error('Lỗi nạp danh sách chuyên khoa:', err);
        }
    }

    // =========================================================================
    // QUY TẮC PHÂN BỔ BÁC SĨ THEO LOẠI HÌNH KHÁM:
    // - Khám Thường (standard): Bác sĩ LUÔN LUÔN là ngẫu nhiên, hiển thị dòng
    //   "hệ thống sẽ sắp xếp bác sĩ phù hợp với bạn", ẩn ô chọn bác sĩ
    // - Khám Ưu Tiên (priority): Hiển thị danh sách bác sĩ cho phép bệnh nhân tự chọn
    // =========================================================================
    function syncExamTypeWithDoctorSelect() {
        const checkedType = document.querySelector('input[name="examType"]:checked');
        const isPriority = checkedType ? (checkedType.value === 'priority') : false;
        const doctorStandardLine = document.getElementById('doctorStandardLine');
        const doctorSelectWrapper = document.getElementById('doctorSelectWrapper');

        if (!isPriority) {
            // KHÁM THƯỜNG:
            // Ẩn dropdown chọn bác sĩ, hiển thị dòng "hệ thống sẽ sắp xếp bác sĩ phù hợp với bạn"
            doctorSelect.value = 'random';
            if (doctorStandardLine) doctorStandardLine.style.display = 'flex';
            if (doctorSelectWrapper) doctorSelectWrapper.style.display = 'none';
        } else {
            // KHÁM ƯU TIÊN:
            // Ẩn dòng thông báo, hiển thị dropdown chọn bác sĩ tự do
            if (doctorStandardLine) doctorStandardLine.style.display = 'none';
            if (doctorSelectWrapper) doctorSelectWrapper.style.display = 'block';
            doctorSelect.disabled = false;
        }

        loadTimeSlots();
    }

    // Cập nhật danh sách Bác sĩ trong Form khi đổi chuyên khoa (từ database miniclinic)
    async function updateDoctorOptions(deptId) {
        if (!deptId) {
            doctorSelect.innerHTML = '<option value="random">-- Để phòng khám sắp xếp NGẪU NHIÊN bác sĩ trong khoa --</option>';
            syncExamTypeWithDoctorSelect();
            return;
        }

        try {
            const doctorsInDept = await ClinicAPI.getDoctors(deptId);
            let optionsHtml = '<option value="random" selected>-- Để phòng khám sắp xếp NGẪU NHIÊN bác sĩ trong khoa --</option>';
            
            doctorsInDept.forEach(doc => {
                optionsHtml += `<option value="${doc.id}">[${doc.room}] ${doc.name} - ${doc.experience}</option>`;
            });

            doctorSelect.innerHTML = optionsHtml;
            syncExamTypeWithDoctorSelect();
        } catch (err) {
            console.error('Lỗi nạp danh sách bác sĩ trong khoa:', err);
            doctorSelect.innerHTML = '<option value="random">-- Để phòng khám sắp xếp NGẪU NHIÊN bác sĩ trong khoa --</option>';
            syncExamTypeWithDoctorSelect();
        }
    }

    // Sự kiện đổi chuyên khoa
    departmentSelect.addEventListener('change', async (e) => {
        deptError.textContent = '';
        departmentSelect.classList.remove('input-error');
        await updateDoctorOptions(e.target.value);
    });

    // Sự kiện đổi bác sĩ trong dropdown
    doctorSelect.addEventListener('change', () => {
        loadTimeSlots();
    });

    // Lắng nghe sự kiện chuyển đổi giữa Khám Thường và Khám Ưu Tiên
    document.querySelectorAll('input[name="examType"]').forEach(radio => {
        radio.addEventListener('change', () => {
            syncExamTypeWithDoctorSelect();
            if (radio.value === 'standard') {
                showToast('Đã chọn Khám Thường (Bác sĩ được ghép ngẫu nhiên).', 'info');
            } else {
                showToast('Đã chọn Khám Ưu Tiên! Quý khách có thể chọn Bác sĩ mong muốn.', 'success');
            }
        });
    });

    // Lấy chữ cái bắt đầu tên của bác sĩ để làm avatar mặc định
    function getDoctorInitial(name) {
        if (!name) return 'B';
        const cleanName = name.replace(/^(BS\.?|ThS\.?|TS\.?|PGS\.?|CK[I|II]+\.?|\s)+/gi, '').trim();
        const parts = cleanName.split(/\s+/);
        const givenName = parts[parts.length - 1];
        return givenName ? givenName.charAt(0).toUpperCase() : 'B';
    }

    // Render danh sách bác sĩ lên Grid (đọc trực tiếp từ database miniclinic)
    async function renderDoctors() {
        try {
            let doctors = await ClinicAPI.getDoctors(currentDeptFilter, currentSearchTerm);

            // Xử lý sắp xếp
            if (currentSort === 'rating') {
                doctors = [...doctors].sort((a, b) => b.rating - a.rating);
            } else if (currentSort === 'exp') {
                doctors = [...doctors].sort((a, b) => parseInt(b.experience) - parseInt(a.experience));
            }

            // Cập nhật nhãn đếm kết quả (nếu có)
            if (filterResultCount) {
                filterResultCount.innerHTML = `Hiển thị <strong>${doctors.length}</strong> bác sĩ phù hợp`;
            }

            if (doctors.length === 0) {
                doctorsGrid.innerHTML = `
                    <div class="empty-state" style="grid-column: 1 / -1;">
                        <i class="fa-solid fa-user-doctor"></i>
                        <h4>Không tìm thấy bác sĩ nào</h4>
                        <p>Không có bác sĩ nào khớp với từ khóa "${currentSearchTerm}". Vui lòng thử tìm kiếm với từ khóa khác hoặc đổi chuyên khoa.</p>
                    </div>
                `;
                return;
            }

            let html = '';
            doctors.forEach(doc => {
                const initial = getDoctorInitial(doc.name);
                html += `
                    <div class="doctor-card" data-doc-id="${doc.id}">
                        <div class="doc-card-header">
                            <span class="doc-dept-pill"><i class="fa-solid fa-stethoscope"></i> ${doc.departmentName}</span>
                            <span class="doc-rating-badge"><i class="fa-solid fa-star"></i> ${doc.rating.toFixed(1)} (${doc.reviewCount || 100}+)</span>
                        </div>

                        <div class="doc-profile-row">
                            <div class="doc-avatar-box">
                                <div class="doc-letter-avatar" title="${doc.name}">${initial}</div>
                                <span class="doc-online-badge" title="Đang trực ca khám"></span>
                            </div>
                            <div class="doc-profile-info">
                                <h3 class="doc-name">${doc.name}</h3>
                                <p class="doc-title">${doc.title}</p>
                            </div>
                        </div>

                        <div class="doc-info-grid">
                            <div class="doc-info-item">
                                <i class="fa-solid fa-briefcase"></i>
                                <span>Kinh nghiệm: <strong>${doc.experience}</strong></span>
                            </div>
                            <div class="doc-info-item">
                                <i class="fa-solid fa-door-open"></i>
                                <span>${doc.room}</span>
                            </div>
                            <div class="doc-info-item">
                                <i class="fa-regular fa-clock"></i>
                                <span>${doc.schedule.split('(')[0].trim()}</span>
                            </div>
                        </div>

                        <div class="doc-card-actions">
                            <button type="button" class="btn btn-outline view-detail-btn" onclick="openDoctorDetailModal(${doc.id})">
                                <i class="fa-solid fa-circle-info"></i> Xem Chi Tiết
                            </button>
                            <button type="button" class="btn btn-primary book-doctor-btn" onclick="selectDoctorAndBook(${doc.departmentId}, ${doc.id})">
                                <i class="fa-regular fa-calendar-check"></i> Đặt Lịch
                            </button>
                        </div>
                    </div>
                `;
            });

            doctorsGrid.innerHTML = html;
        } catch (err) {
            console.error('Lỗi nạp danh sách bác sĩ từ database:', err);
            doctorsGrid.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <i class="fa-solid fa-circle-exclamation"></i>
                    <h4>Lỗi kết nối máy chủ</h4>
                    <p>Không thể tải danh sách bác sĩ. Vui lòng kiểm tra lại kết nối MySQL/PHP.</p>
                </div>
            `;
        }
    }

    // Tìm kiếm bác sĩ từ thanh tìm kiếm chính ở Doctors Panel
    if (docSearchInput) {
        docSearchInput.addEventListener('input', (e) => {
            currentSearchTerm = e.target.value.trim();
            if (currentSearchTerm.length > 0) {
                clearSearchBtn.style.display = 'block';
            } else {
                clearSearchBtn.style.display = 'none';
            }
            renderDoctors();
        });
    }

    if (clearSearchBtn) {
        clearSearchBtn.addEventListener('click', () => {
            docSearchInput.value = '';
            currentSearchTerm = '';
            clearSearchBtn.style.display = 'none';
            renderDoctors();
            docSearchInput.focus();
        });
    }

    if (doctorSortSelect) {
        doctorSortSelect.addEventListener('change', (e) => {
            currentSort = e.target.value;
            renderDoctors();
        });
    }

    // =========================================================================
    // 5. MODAL CHI TIẾT HỒ SƠ BÁC SĨ (DOCTOR DETAIL - TỪ DATABASE miniclinic)
    // Sửa dứt điểm lỗi 404 cũ (/api/doctors/:id) bằng ClinicAPI.getDoctorDetail()
    // =========================================================================
    window.openDoctorDetailModal = async function (doctorId) {
        try {
            const doc = await ClinicAPI.getDoctorDetail(doctorId);
            
            if (!doc) {
                showToast('Không tìm thấy thông tin chi tiết bác sĩ!', 'error');
                return;
            }

            const educationHtml = doc.education && doc.education.length > 0
                ? `<ul class="detail-list">${doc.education.map(e => `<li>${e}</li>`).join('')}</ul>`
                : '<p>Đang cập nhật quá trình đào tạo.</p>';

            const specialtiesHtml = doc.specialties && doc.specialties.length > 0
                ? `<ul class="detail-list">${doc.specialties.map(s => `<li>${s}</li>`).join('')}</ul>`
                : '<p>Đang cập nhật chuyên môn sâu.</p>';

            const reviewsHtml = doc.reviews && doc.reviews.length > 0
                ? `<div class="reviews-grid">
                    ${doc.reviews.map(r => `
                        <div class="review-item">
                            <div class="review-top">
                                <span class="review-author"><i class="fa-solid fa-circle-user"></i> ${r.patient}</span>
                                <span style="color: #f59e0b;"><i class="fa-solid fa-star"></i> ${r.rating}.0 • ${r.date}</span>
                            </div>
                            <p class="review-text">"${r.comment}"</p>
                        </div>
                    `).join('')}
                   </div>`
                : '<p>Chưa có đánh giá nào.</p>';

            const initial = getDoctorInitial(doc.name);
            doctorDetailContainer.innerHTML = `
                <div class="doc-detail-hero">
                    <div class="doc-detail-avatar">
                        <div class="doc-letter-avatar detail-avatar" title="${doc.name}">${initial}</div>
                    </div>
                    <div class="doc-detail-meta">
                        <h2>${doc.name}</h2>
                        <div class="doc-detail-title">${doc.title}</div>
                        <div class="doc-detail-badges">
                            <span class="pill pill-dept"><i class="fa-solid fa-hospital"></i> ${doc.departmentName}</span>
                            <span class="pill pill-rating"><i class="fa-solid fa-star"></i> ${doc.rating.toFixed(1)} (${doc.reviewCount || 100}+ đánh giá)</span>
                            <span class="pill" style="background: rgba(255,255,255,0.15); color: #fff;"><i class="fa-solid fa-door-open"></i> ${doc.room}</span>
                        </div>
                    </div>
                </div>

                <div class="doc-detail-body">
                    <div class="detail-section-block">
                        <h4><i class="fa-solid fa-user-doctor"></i> Giới Thiệu & Quá Trình Công Tác</h4>
                        <p>${doc.bio || 'Bác sĩ chuyên khoa giàu kinh nghiệm và tận tâm tại MiniClinic.'}</p>
                    </div>

                    <div class="detail-section-block">
                        <h4><i class="fa-solid fa-graduation-cap"></i> Học Vấn & Bằng Cấp Chuyên Môn</h4>
                        ${educationHtml}
                    </div>

                    <div class="detail-section-block">
                        <h4><i class="fa-solid fa-award"></i> Dịch Vụ Mũi Nhọn & Chuyên Môn Khám Chữa</h4>
                        ${specialtiesHtml}
                    </div>

                    <div class="detail-section-block">
                        <h4><i class="fa-solid fa-calendar-days"></i> Lịch Khám & Làm Việc Trong Tuần</h4>
                        <p><strong>Thời gian:</strong> ${doc.schedule}</p>
                        <p style="margin-top: 4px; font-size: 0.85rem; color: #64748b;">
                            * Giá khám tiêu chuẩn: <strong>150.000đ</strong> | Giá khám ưu tiên: <strong>350.000đ</strong>
                        </p>
                    </div>

                    <div class="detail-section-block">
                        <h4><i class="fa-solid fa-comments"></i> Phản Hồi Từ Người Bệnh</h4>
                        ${reviewsHtml}
                    </div>
                </div>

                <div class="doc-modal-actions">
                    <button type="button" class="btn btn-outline" onclick="closeDoctorModalFunc()">Đóng Cửa Sổ</button>
                    <button type="button" class="btn btn-primary" onclick="selectDoctorAndBook(${doc.departmentId}, ${doc.id})">
                        <i class="fa-solid fa-check"></i> Đặt Lịch Khám Với Bác Sĩ Này
                    </button>
                </div>
            `;

            doctorDetailModal.classList.add('open');
        } catch (err) {
            console.error('Lỗi nạp chi tiết bác sĩ:', err);
            showToast(err.message || 'Không thể kết nối đến máy chủ lấy thông tin bác sĩ!', 'error');
        }
    };

    function closeDoctorModalFunc() {
        doctorDetailModal.classList.remove('open');
    }

    if (closeDoctorModal) closeDoctorModal.addEventListener('click', closeDoctorModalFunc);
    doctorDetailModal.addEventListener('click', (e) => {
        if (e.target === doctorDetailModal) closeDoctorModalFunc();
    });

    // Khi click "Đặt Lịch" từ thẻ bác sĩ hoặc từ modal chi tiết
    window.selectDoctorAndBook = async function (departmentId, doctorId) {
        closeDoctorModalFunc();

        // 1. Tự động kích hoạt hình thức "Khám Ưu Tiên" (vì chỉ Khám Ưu Tiên mới cho phép chọn đích danh bác sĩ)
        const typePriority = document.getElementById('typePriority');
        if (typePriority) {
            typePriority.checked = true;
        }

        // 2. Chọn khoa và nạp danh sách bác sĩ tương ứng từ database
        departmentSelect.value = departmentId;
        await updateDoctorOptions(departmentId);

        // 3. Mở khóa và chọn bác sĩ đã chỉ định
        syncExamTypeWithDoctorSelect();
        if (doctorId) {
            doctorSelect.value = String(doctorId);
        }
        syncExamTypeWithDoctorSelect();

        // 4. Cuộn mượt đến Form Đặt Lịch
        const bookingSection = document.getElementById('bookingSection');
        if (bookingSection) {
            bookingSection.scrollIntoView({ behavior: 'smooth' });
        }
        
        const docName = doctorSelect.options[doctorSelect.selectedIndex]?.text || 'Bác sĩ chuyên khoa';
        showToast(`Đã tự động chuyển sang Khám Ưu Tiên để đặt lịch với ${docName}!`, 'success');
    };

    // =========================================================================
    // 6. GỌI API LẤY KHUNG GIỜ CÒN TRỐNG (REALTIME AVAILABLE SLOTS)
    // Thiết kế lại toàn diện các nút slot: rõ text giờ, phân ca sáng/chiều
    // =========================================================================
    async function loadTimeSlots() {
        let doctorId = doctorSelect.value;
        if (!doctorId || doctorId === 'random') {
            const validOpt = Array.from(doctorSelect.options).find(o => o.value && o.value !== 'random');
            doctorId = validOpt ? validOpt.value : '1';
        }
        const date = appointmentDate.value || todayStr;

        slotSummaryPill.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Đang tải giờ trống...';

        try {
            // Gọi API PHP free_slots() trong includes/booking.php
            const data = await ClinicAPI.getAvailableSlots(doctorId, date);
            const slots = data.slots || [];
            if (slots.length === 0) {
                timeSlotsContainer.innerHTML = '<p style="color: #ef4444; font-size: 0.9rem; padding: 12px; background: #fee2e2; border-radius: 8px;">Không tìm thấy khung giờ khám nào cho ngày đã chọn.</p>';
                slotSummaryPill.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> 0 khung giờ';
                selectedTimeSlotInput.value = '';
                return;
            }

            const totalSlots = data.total_slots || slots.length;
            const availableCount = (data.available_count !== undefined) 
                ? data.available_count 
                : slots.filter(s => s.available).length;

            slotSummaryPill.innerHTML = `<i class="fa-solid fa-clock"></i> Còn <strong>${availableCount}/${totalSlots}</strong> khung giờ trống`;

            timeSlotsContainer.innerHTML = '';
            let hasSelected = false;

            // Phân chia theo thời gian: Ca Sáng (<12:00) & Ca Chiều (>=12:00)
            const morningSlots = slots.filter(s => (s.time || s.slot || '') < '12:00');
            const afternoonSlots = slots.filter(s => (s.time || s.slot || '') >= '12:00');

            function createSessionBlock(title, iconClass, iconColor, rangeStr, sessionSlots) {
                const section = document.createElement('div');
                section.className = 'timeslot-session-section';

                const header = document.createElement('div');
                header.className = 'session-header-line';
                header.innerHTML = `
                    <span class="session-title-badge">
                        <i class="${iconClass}" style="color: ${iconColor};"></i> ${title}
                    </span>
                    <span class="session-range">${rangeStr}</span>
                `;
                section.appendChild(header);

                const grid = document.createElement('div');
                grid.className = 'session-slots-grid';

                sessionSlots.forEach(item => {
                    const rawTime = item.time || item.slot || '';
                    const slotText = rawTime;
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'timeslot-btn';
                    btn.dataset.slot = slotText;

                    if (!item.available) {
                        btn.disabled = true;
                        btn.classList.add('is-booked');
                        btn.title = 'Khung giờ này đã kín lịch';
                        btn.innerHTML = `<i class="fa-solid fa-lock btn-slot-icon"></i> <span class="slot-text">${slotText}</span>`;
                    } else {
                        // Mặc định chọn slot khả dụng đầu tiên nếu chưa có slot nào được chọn
                        if (!hasSelected) {
                            btn.classList.add('active');
                            btn.innerHTML = `<i class="fa-solid fa-circle-check btn-slot-icon"></i> <span class="slot-text">${slotText}</span>`;
                            selectedTimeSlotInput.value = slotText;
                            hasSelected = true;
                        } else {
                            btn.innerHTML = `<i class="fa-regular fa-clock btn-slot-icon"></i> <span class="slot-text">${slotText}</span>`;
                        }

                        btn.addEventListener('click', () => {
                            timeSlotsContainer.querySelectorAll('.timeslot-btn').forEach(b => {
                                b.classList.remove('active');
                                if (!b.disabled) {
                                    b.innerHTML = `<i class="fa-regular fa-clock btn-slot-icon"></i> <span class="slot-text">${b.dataset.slot}</span>`;
                                }
                            });
                            btn.classList.add('active');
                            btn.innerHTML = `<i class="fa-solid fa-circle-check btn-slot-icon"></i> <span class="slot-text">${slotText}</span>`;
                            selectedTimeSlotInput.value = slotText;
                            timeSlotError.textContent = '';
                        });
                    }

                    grid.appendChild(btn);
                });

                section.appendChild(grid);
                return section;
            }

            if (morningSlots.length > 0) {
                timeSlotsContainer.appendChild(createSessionBlock('Ca Sáng', 'fa-solid fa-sun', '#f59e0b', '08:00 - 11:00', morningSlots));
            }
            if (afternoonSlots.length > 0) {
                timeSlotsContainer.appendChild(createSessionBlock('Ca Chiều', 'fa-solid fa-cloud-sun', '#8b5cf6', '13:30 - 16:30', afternoonSlots));
            }

            if (!hasSelected) {
                selectedTimeSlotInput.value = '';
                timeSlotError.textContent = 'Ngày này đã kín tất cả khung giờ, vui lòng chọn ngày khác!';
            } else {
                timeSlotError.textContent = '';
            }

        } catch (err) {
            console.error('Lỗi tải khung giờ trống:', err);
            slotSummaryPill.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> Lỗi kết nối API';
            timeSlotsContainer.innerHTML = '<p style="color: #ef4444; font-size: 0.9rem; padding: 12px; background: #fee2e2; border-radius: 8px;">Không thể nạp danh sách khung giờ từ máy chủ.</p>';
        }
    }

    if (appointmentDate) {
        appointmentDate.addEventListener('change', () => {
            dateError.textContent = '';
            appointmentDate.classList.remove('input-error');
            loadTimeSlots();
        });
    }

    // Quick symptom chips
    document.querySelectorAll('.symptom-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            const text = chip.dataset.text;
            if (patientSymptoms.value.trim()) {
                patientSymptoms.value += `, ${text}`;
            } else {
                patientSymptoms.value = text;
            }
            patientSymptoms.focus();
        });
    });

    // =========================================================================
    // 7. KIỂM TRA DỮ LIỆU BẰNG JAVASCRIPT (FORM VALIDATION)
    // =========================================================================
    function validatePatientName() {
        const val = patientName.value.trim();
        if (!val) {
            nameError.textContent = 'Họ và tên bệnh nhân không được để trống!';
            patientName.classList.add('input-error');
            return false;
        }
        if (val.length < 2) {
            nameError.textContent = 'Họ và tên quá ngắn (tối thiểu 2 ký tự)!';
            patientName.classList.add('input-error');
            return false;
        }
        // Kiểm tra không chứa số
        if (/\d/.test(val)) {
            nameError.textContent = 'Họ và tên không được chứa chữ số!';
            patientName.classList.add('input-error');
            return false;
        }
        nameError.textContent = '';
        patientName.classList.remove('input-error');
        return true;
    }

    function validatePhone() {
        const val = patientPhone.value.trim().replace(/[\s\.\-]+/g, '');
        const phoneRegex = /(84|0[3|5|7|8|9])+([0-9]{8})\b/;

        if (!val) {
            phoneError.textContent = 'Số điện thoại không được để trống!';
            patientPhone.classList.add('input-error');
            return false;
        }
        if (!phoneRegex.test(val) || val.length !== 10) {
            phoneError.textContent = 'Số điện thoại không hợp lệ (cần đúng 10 số, bắt đầu bằng 03, 05, 07, 08, 09)!';
            patientPhone.classList.add('input-error');
            return false;
        }
        phoneError.textContent = '';
        patientPhone.classList.remove('input-error');
        return true;
    }

    function validateDate() {
        const val = appointmentDate.value;
        if (!val) {
            dateError.textContent = 'Vui lòng chọn ngày khám bệnh!';
            appointmentDate.classList.add('input-error');
            return false;
        }
        if (val < todayStr) {
            dateError.textContent = 'Ngày khám không thể ở trong quá khứ!';
            appointmentDate.classList.add('input-error');
            return false;
        }
        dateError.textContent = '';
        appointmentDate.classList.remove('input-error');
        return true;
    }

    function validateDepartment() {
        if (!departmentSelect.value) {
            deptError.textContent = 'Vui lòng chọn chuyên khoa khám!';
            departmentSelect.classList.add('input-error');
            return false;
        }
        deptError.textContent = '';
        departmentSelect.classList.remove('input-error');
        return true;
    }

    function validateTimeSlot() {
        if (!selectedTimeSlotInput.value) {
            timeSlotError.textContent = 'Vui lòng chọn một khung giờ khám còn trống!';
            return false;
        }
        timeSlotError.textContent = '';
        return true;
    }

    // Gắn sự kiện blur / input realtime
    if (patientName) patientName.addEventListener('blur', validatePatientName);
    if (patientPhone) patientPhone.addEventListener('blur', validatePhone);
    if (patientName) patientName.addEventListener('input', () => { if (nameError.textContent) validatePatientName(); });
    if (patientPhone) patientPhone.addEventListener('input', () => { if (phoneError.textContent) validatePhone(); });

    // =========================================================================
    // 8. XỬ LÝ SUBMIT TẠO LỊCH HẸN QUA API (POST /api/appointments)
    // =========================================================================
    appointmentForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // 1. Chạy tất cả các hàm kiểm tra dữ liệu bằng JS
        const isNameValid = validatePatientName();
        const isPhoneValid = validatePhone();
        const isDeptValid = validateDepartment();
        const isDateValid = validateDate();
        const isTimeSlotValid = validateTimeSlot();

        if (!isNameValid || !isPhoneValid || !isDeptValid || !isDateValid || !isTimeSlotValid) {
            showToast('Vui lòng kiểm tra lại các trường thông tin bị lỗi!', 'error');
            // Cuộn đến lỗi đầu tiên
            const firstErrorField = document.querySelector('.input-error');
            if (firstErrorField) {
                firstErrorField.focus();
                firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }

        // 2. Thu thập payload dữ liệu
        const examType = document.querySelector('input[name="examType"]:checked').value;
        const gender = document.querySelector('input[name="gender"]:checked').value;

        // BẢO ĐẢM NGUYÊN TẮC: Khám Thường xếp bác sĩ khoa đó, Khám Ưu Tiên theo bác sĩ đã chọn
        let finalDoctorId = parseInt(doctorSelect.value, 10);
        if (isNaN(finalDoctorId) || examType === 'standard' || doctorSelect.value === 'random') {
            const validOpt = Array.from(doctorSelect.options).find(o => o.value && o.value !== 'random' && !isNaN(parseInt(o.value, 10)));
            finalDoctorId = validOpt ? parseInt(validOpt.value, 10) : 1;
        }

        const rawSlot = selectedTimeSlotInput.value || '';
        const apptTime = rawSlot.includes('-') ? rawSlot.split('-')[0].trim() : rawSlot.trim();

        const payload = {
            doctorId: finalDoctorId,
            patientName: patientName.value.trim(),
            phone: patientPhone.value.trim().replace(/[\s\.\-]+/g, ''),
            date: appointmentDate.value,
            timeSlot: apptTime,
            symptoms: patientSymptoms.value.trim()
        };

        // 3. Hiển thị loading spinner
        submitBookingBtn.disabled = true;
        bookingSpinner.style.display = 'inline-block';

        try {
            // GỌI TRỰC TIẾP PHP API create_appointment() trong includes/booking.php
            const result = await ClinicAPI.createAppointment(payload);

            if (result.success && result.data && result.data.code) {
                const assignedDocName = doctorSelect.options[doctorSelect.selectedIndex]?.text || 'Bác sĩ chuyên khoa';
                const deptName = departmentSelect.options[departmentSelect.selectedIndex]?.text || 'Chuyên khoa';

                currentActiveTicket = {
                    id: result.data.code,
                    code: result.data.code,
                    patientName: payload.patientName,
                    phone: payload.phone,
                    gender: gender,
                    departmentName: deptName,
                    doctorName: assignedDocName,
                    room: `Phòng khám số ${finalDoctorId}`,
                    date: payload.date,
                    timeSlot: apptTime,
                    symptoms: payload.symptoms,
                    type: examType,
                    status: 'pending'
                };

                // Thông báo thành công với Mã lịch hẹn
                showToast(`Đặt lịch thành công! Mã lịch hẹn của bạn là: ${result.data.code}`, 'success');

                // Mở Modal Phiếu khám điện tử
                openTicketModal(currentActiveTicket, { name: assignedDocName, room: currentActiveTicket.room }, false);

                // Nạp kết quả vào ô tra cứu (cả SĐT và Mã lịch) để người dùng thấy ngay
                if (searchPhoneInput) searchPhoneInput.value = payload.phone;
                if (searchCodeInput) searchCodeInput.value = result.data.code;
                renderSearchResults(payload.phone, result.data.code);

                // Thêm vào danh sách Lịch Hẹn Của Bạn (Right Drawer)
                if (window.AppointmentsDrawer && typeof window.AppointmentsDrawer.addAppointment === 'function') {
                    window.AppointmentsDrawer.addAppointment(currentActiveTicket);
                } else if (typeof renderMyAppointmentsDrawer === 'function') {
                    renderMyAppointmentsDrawer();
                }

                // Cập nhật lại các khung giờ trống sau khi đặt
                loadTimeSlots();

                // Reset form các trường thông tin bệnh nhân
                patientName.value = '';
                patientPhone.value = '';
                patientSymptoms.value = '';
                if (patientDob) patientDob.value = '';
            } else {
                showToast(result.message || 'Không thể tạo lịch hẹn!', 'error');
            }
        } catch (err) {
            console.error('Lỗi gửi API đặt lịch PHP:', err);
            // HIỂN THỊ LỖI THỰC TẾ, TUYỆT ĐỐI KHÔNG TỰ TẠO DỮ LIỆU GIẢ!
            showToast(`Lỗi đặt lịch: ${err.message}`, 'error');
        } finally {
            submitBookingBtn.disabled = false;
            bookingSpinner.style.display = 'none';
        }
    });

    // =========================================================================
    // 9. MODAL PHIẾU KHÁM ĐIỆN TỬ (E-TICKET)
    // =========================================================================
    function openTicketModal(apt, doctor, isRandom) {
        currentActiveTicket = apt;
        const isPriority = apt.type === 'priority';
        const typeBadge = isPriority 
            ? '<span class="status-pill status-in_progress"><i class="fa-solid fa-star"></i> KHÁM ƯU TIÊN</span>' 
            : '<span class="status-pill status-waiting"><i class="fa-regular fa-circle-check"></i> KHÁM TIÊU CHUẨN</span>';

        const randomTag = isRandom 
            ? '<div class="random-badge" style="margin-top: 4px;"><i class="fa-solid fa-shuffle"></i> Bác sĩ được ghép ngẫu nhiên theo khoa</div>' 
            : '';

        ticketContainer.innerHTML = `
            <div class="ticket-paper">
                <div class="ticket-paper-header">
                    <div class="ticket-clinic-info">
                        <h3>PHÒNG KHÁM ĐA KHOA QUỐC TẾ HEALTHCARE</h3>
                        <p>Số 126 Đại Dương, P. Bến Nghé, Quận 1, TP.HCM</p>
                        <p>Hotline hỗ trợ: 1900 6868 | Website: healthcareclinic.vn</p>
                    </div>
                    <div class="ticket-barcode">
                        <div class="ticket-barcode-code">${apt.id}</div>
                        <span style="font-size: 0.72rem; color: #64748b; font-weight: 600;">MÃ PHIẾU ĐIỆN TỬ</span>
                    </div>
                </div>

                <div class="ticket-paper-badge">
                    ${typeBadge}
                </div>

                <div class="ticket-grid-details">
                    <div class="ticket-grid-item">
                        <span class="ticket-label">Bệnh Nhân</span>
                        <span class="ticket-value">${apt.patientName} (${apt.gender})</span>
                    </div>
                    <div class="ticket-grid-item">
                        <span class="ticket-label">Số Điện Thoại</span>
                        <span class="ticket-value">${apt.phone}</span>
                    </div>
                    <div class="ticket-grid-item">
                        <span class="ticket-label">Chuyên Khoa Khám</span>
                        <span class="ticket-value highlight">${apt.departmentName}</span>
                    </div>
                    <div class="ticket-grid-item">
                        <span class="ticket-label">Bác Sĩ Phụ Trách</span>
                        <span class="ticket-value">${apt.doctorName}</span>
                        ${randomTag}
                    </div>
                    <div class="ticket-grid-item">
                        <span class="ticket-label">Phòng Khám Chỉ Định</span>
                        <span class="ticket-value highlight">${apt.room}</span>
                    </div>
                    <div class="ticket-grid-item">
                        <span class="ticket-label">Ngày & Khung Giờ Khám</span>
                        <span class="ticket-value">${formatDateVN(apt.date)} (${apt.timeSlot})</span>
                    </div>
                </div>

                <div class="ticket-note-box">
                    <strong>Ghi chú / Triệu chứng:</strong> ${apt.symptoms || 'Khám sức khỏe tổng quát'}<br>
                    <small style="color: #64748b; display: block; margin-top: 6px;">
                        * Vui lòng có mặt trước giờ hẹn 10-15 phút tại Quầy Tiếp Đón tầng 1 để làm thủ tục nhanh nhất.
                    </small>
                </div>
            </div>
        `;

        ticketModal.classList.add('open');
    }

    function closeTicket() {
        ticketModal.classList.remove('open');
    }

    if (closeTicketModal) closeTicketModal.addEventListener('click', closeTicket);
    if (doneTicketBtn) doneTicketBtn.addEventListener('click', closeTicket);
    ticketModal.addEventListener('click', (e) => {
        if (e.target === ticketModal) closeTicket();
    });

    if (printTicketBtn) {
        printTicketBtn.addEventListener('click', () => {
            window.print();
        });
    }

    if (downloadTicketBtn) {
        downloadTicketBtn.addEventListener('click', () => {
            if (!currentActiveTicket) return;
            const textContent = `
=============================================
   PHÒNG KHÁM ĐA KHOA QUỐC TẾ HEALTHCARE
   PHIẾU KHÁM BỆNH ĐIỆN TỬ (E-TICKET)
=============================================
Mã phiếu:       ${currentActiveTicket.id}
Loại hình:      ${currentActiveTicket.type === 'priority' ? 'KHÁM ƯU TIÊN' : 'KHÁM TIÊU CHUẨN'}
Bệnh nhân:      ${currentActiveTicket.patientName} (${currentActiveTicket.gender})
Số điện thoại:  ${currentActiveTicket.phone}
Chuyên khoa:    ${currentActiveTicket.departmentName}
Bác sĩ:         ${currentActiveTicket.doctorName}
Phòng khám:     ${currentActiveTicket.room}
Ngày khám:      ${currentActiveTicket.date}
Khung giờ:      ${currentActiveTicket.timeSlot}
Triệu chứng:    ${currentActiveTicket.symptoms || 'Không ghi'}
=============================================
Quý khách vui lòng có mặt trước giờ khám 10-15 phút.
Hotline hỗ trợ 24/7: 1900 6868
`;
            const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `PhieuKham_${currentActiveTicket.id}.txt`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('Đã lưu file phiếu khám thành công!', 'success');
        });
    }

    // =========================================================================
    // 10. TRA CỨU LỊCH HẸN BẮT BUỘC CẢ SĐT + MÃ LỊCH (CODE), KHÔNG TRẢ TOÀN BỘ
    // =========================================================================
    async function renderSearchResults(phone, code) {
        phone = (phone || '').trim();
        code = (code || '').trim().toUpperCase();

        if (!phone || !code) {
            appointmentResults.innerHTML = '';
            return;
        }

        try {
            const item = await ClinicAPI.lookupAppointment(phone, code);
            if (!item) {
                appointmentResults.innerHTML = `
                    <div class="empty-state">
                        <i class="fa-regular fa-face-frown"></i>
                        <h4>Không tìm thấy lịch hẹn</h4>
                        <p>Không có phiếu khám nào khớp với SĐT "${phone}" và Mã "${code}". Vui lòng kiểm tra lại!</p>
                    </div>
                `;
                return;
            }

            const statusConfig = getStatusBadge(item.status);
            const timeStr = (item.appt_time || '').substring(0, 5);
            const dateStr = formatDateVN(item.appt_date);

            appointmentResults.innerHTML = `
                <div class="ticket-card">
                    <div class="ticket-badge-box">
                        <div class="ticket-code">${item.code}</div>
                        <div class="ticket-type-tag standard">
                            MÃ HẸN KHÁM
                        </div>
                    </div>

                    <div class="ticket-main-info">
                        <h4>${item.patient_name} (${item.patient_phone})</h4>
                        <div class="ticket-meta">
                            <span><i class="fa-solid fa-hospital"></i> ${item.specialty_name || 'Chuyên khoa'}</span>
                            <span><i class="fa-solid fa-user-doctor"></i> ${item.doctor_name || 'Bác sĩ'}</span>
                            <span><i class="fa-regular fa-clock"></i> ${dateStr} (${timeStr})</span>
                        </div>
                        <p style="font-size: 0.85rem; color: #475569; margin-top: 6px;">
                            <strong>Ghi chú / Triệu chứng:</strong> ${item.note || 'Khám bệnh theo lịch'}
                        </p>
                    </div>

                    <div class="ticket-status-col">
                        <span class="status-pill ${statusConfig.class}">
                            <i class="${statusConfig.icon}"></i> ${statusConfig.label}
                        </span>

                        <div style="display: flex; gap: 8px;">
                            ${(item.status === 'pending' || item.status === 'approved') ? `
                                <button type="button" class="btn btn-danger" style="padding: 6px 14px; font-size: 0.85rem;" onclick="cancelAppointmentItem('${item.code}', '${item.patient_phone}')">
                                    <i class="fa-solid fa-ban"></i> Hủy Lịch Hẹn
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        } catch (err) {
            console.error('Lỗi tra cứu lịch hẹn:', err);
            appointmentResults.innerHTML = `
                <div class="empty-state">
                    <i class="fa-regular fa-face-frown"></i>
                    <h4>Không tìm thấy lịch hẹn</h4>
                    <p>${err.message || 'Không tìm thấy phiếu khám khớp với thông tin cung cấp.'}</p>
                </div>
            `;
        }
    }

    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            const phone = (searchPhoneInput ? searchPhoneInput.value : '').trim();
            const code = (searchCodeInput ? searchCodeInput.value : '').trim();
            if (!phone && !code) {
                appointmentResults.innerHTML = '';
                return;
            }
            if (!phone || !code) {
                showToast('Yêu cầu bảo mật: Vui lòng nhập cả Số điện thoại và Mã lịch hẹn!', 'warning');
                return;
            }
            renderSearchResults(phone, code);
        });
    }

    if (searchPhoneInput) {
        searchPhoneInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const phone = searchPhoneInput.value.trim();
                const code = searchCodeInput ? searchCodeInput.value.trim() : '';
                if (phone && code) renderSearchResults(phone, code);
                else if (searchCodeInput) searchCodeInput.focus();
            }
        });

        searchPhoneInput.addEventListener('input', () => {
            const phone = searchPhoneInput.value.trim();
            const code = searchCodeInput ? searchCodeInput.value.trim() : '';
            if (!phone || !code) {
                appointmentResults.innerHTML = '';
            }
        });
    }

    if (searchCodeInput) {
        searchCodeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const phone = searchPhoneInput ? searchPhoneInput.value.trim() : '';
                const code = searchCodeInput.value.trim();
                if (phone && code) renderSearchResults(phone, code);
                else if (searchPhoneInput && !phone) searchPhoneInput.focus();
            }
        });

        searchCodeInput.addEventListener('input', () => {
            const phone = searchPhoneInput ? searchPhoneInput.value.trim() : '';
            const code = searchCodeInput.value.trim();
            if (!phone || !code) {
                appointmentResults.innerHTML = '';
            }
        });
    }

    window.cancelAppointmentItem = async function (code, phone) {
        if (!confirm(`Bạn có chắc chắn muốn hủy lịch hẹn khám bệnh có mã '${code}' không?`)) {
            return;
        }

        try {
            const res = await ClinicAPI.cancelAppointment(phone, code);
            showToast(res.message || 'Đã hủy lịch hẹn thành công!', 'success');
            renderSearchResults(phone, code);
            loadTimeSlots();
        } catch (err) {
            showToast(err.message || 'Không thể hủy lịch hẹn!', 'error');
        }
    };

    // =========================================================================
    // 12. UTILITY HELPERS
    // =========================================================================
    function getStatusBadge(status) {
        switch (status) {
            case 'pending':
                return { class: 'status-waiting', label: 'Chờ Duyệt', icon: 'fa-regular fa-clock' };
            case 'approved':
                return { class: 'status-completed', label: 'Đã Duyệt (Sẵn Sàng)', icon: 'fa-solid fa-circle-check' };
            case 'cancelled':
                return { class: 'status-cancelled', label: 'Đã Hủy Lịch', icon: 'fa-solid fa-ban' };
            case 'in_progress':
                return { class: 'status-in_progress', label: 'Đang Khám', icon: 'fa-solid fa-spinner fa-spin' };
            case 'completed':
                return { class: 'status-completed', label: 'Đã Khám Xong', icon: 'fa-solid fa-check' };
            default:
                return { class: 'status-waiting', label: 'Chờ Tiếp Nhận', icon: 'fa-regular fa-clock' };
        }
    }

    function formatDateVN(dateStr) {
        if (!dateStr) return '';
        const parts = dateStr.split('-');
        if (parts.length === 3) {
            return `${parts[2]}/${parts[1]}/${parts[0]}`;
        }
        return dateStr;
    }

    function showToast(message, type = 'success') {
        const toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icon = type === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-exclamation';
        toast.innerHTML = `
            <div class="toast-icon"><i class="${icon}"></i></div>
            <div class="toast-content">
                <h5>${type === 'success' ? 'Thông Báo Thành Công' : 'Thông Báo'}</h5>
                <p>${message}</p>
            </div>
        `;

        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }

    // =========================================================================
    // 14. QUẢN LÝ CÁC LỊCH HẸN CỦA BẠN (TÁCH THÀNH MODULE RIÊNG /appointments/)
    // =========================================================================
    window.renderMyAppointmentsDrawer = function () {
        if (window.AppointmentsDrawer && typeof window.AppointmentsDrawer.render === 'function') {
            window.AppointmentsDrawer.render();
        }
    };

    window.openMyApptsDrawer = function () {
        if (window.AppointmentsDrawer && typeof window.AppointmentsDrawer.open === 'function') {
            window.AppointmentsDrawer.open();
        }
    };

    // =========================================================================
    // 13. KHỞI TẠO TRANG
    // =========================================================================
    async function initApp() {
        await updateHeroStats();
        await populateDepartments();
        syncExamTypeWithDoctorSelect();
        await renderDoctors();
        await loadTimeSlots();
        // Khởi tạo trạng thái ban đầu: không tự động tìm kiếm, ẩn thông báo kết quả
        if (appointmentResults) appointmentResults.innerHTML = '';
        renderMyAppointmentsDrawer();
    }

    initApp();
});
