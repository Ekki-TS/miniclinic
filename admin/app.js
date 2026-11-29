const API_BASE = '../api';

const state = {
    specialties: [],
    doctors: [],
    appointments: [],
};

// ===== TIỆN ÍCH CHUNG =====
function escapeHtml(value) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3500);
}

async function apiRequest(endpoint, options = {}) {
    let response;
    try {
        response = await fetch(`${API_BASE}/${endpoint}`, {
            credentials: 'same-origin',
            ...options,
        });
    } catch (err) {
        throw new Error('Không thể kết nối tới máy chủ API');
    }

    const payload = await response.json().catch(() => null);
    if (!payload) {
        throw new Error(`Phản hồi không hợp lệ từ máy chủ (HTTP ${response.status})`);
    }
    if (!response.ok || !payload.success) {
        if (response.status === 401 && !endpoint.startsWith('auth.php?action=login')) {
            showLoginView();
        }
        throw new Error(payload.message || `Thao tác thất bại (HTTP ${response.status})`);
    }
    return payload;
}

function showLoginView() {
    document.getElementById('loginView').classList.remove('hidden');
    document.getElementById('appView').classList.add('hidden');
}

function showAppView(user) {
    document.getElementById('loginView').classList.add('hidden');
    document.getElementById('appView').classList.remove('hidden');
    document.getElementById('adminName').textContent = user.full_name || 'Quản trị viên';
    document.getElementById('adminUsername').textContent = `@${user.username}`;
}

// ===== ĐĂNG NHẬP / ĐĂNG XUẤT =====
async function checkSession() {
    try {
        const res = await apiRequest('auth.php?action=me');
        showAppView(res.data);
        await loadAllData();
    } catch {
        showLoginView();
    }
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById('loginError');
    errorEl.classList.add('hidden');

    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;

    try {
        const res = await apiRequest('auth.php?action=login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });
        showToast('Đăng nhập thành công');
        showAppView(res.data);
        await loadAllData();
    } catch (err) {
        errorEl.textContent = err.message;
        errorEl.classList.remove('hidden');
    }
});

document.getElementById('logoutBtn').addEventListener('click', async () => {
    try {
        await apiRequest('auth.php?action=logout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
        });
        showToast('Đã đăng xuất');
    } catch (err) {
        showToast(err.message, 'error');
    }
    showLoginView();
});

// ===== CHUYỂN TAB =====
document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.nav-item').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const tabName = btn.dataset.tab;
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.add('hidden'));
        document.getElementById(`tab-${tabName}`).classList.remove('hidden');
    });
});

// ===== ĐÓNG MODAL =====
document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.closeModal).classList.add('hidden');
    });
});

// ===== TẢI DỮ LIỆU CHUNG =====
async function loadAllData() {
    await Promise.all([loadStats(), loadSpecialties(), loadDoctors(), loadAppointments()]);
}

async function loadStats() {
    try {
        const res = await apiRequest('stats.php');
        const d = res.data;
        document.getElementById('statDoctors').textContent = d.doctors ?? 0;
        document.getElementById('statSpecialties').textContent = d.specialties ?? 0;
        document.getElementById('statToday').textContent = d.today ?? 0;
        document.getElementById('statAppointments').textContent = d.appointments ?? 0;
    } catch (err) {
        showToast(err.message, 'error');
    }
}

// ===== QUẢN LÝ CHUYÊN KHOA =====
async function loadSpecialties() {
    try {
        const res = await apiRequest('specialties.php');
        state.specialties = res.data || [];
        renderSpecialtiesTable();
        populateSpecialtySelects();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function populateSpecialtySelects() {
    const filterSel = document.getElementById('doctorFilterSpecialty');
    const formSel = document.getElementById('doctorSpecialtyId');
    const prevFilter = filterSel.value;

    filterSel.innerHTML = '<option value="">Tất cả chuyên khoa</option>' +
        state.specialties.map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('');
    filterSel.value = prevFilter;

    formSel.innerHTML = state.specialties.length
        ? state.specialties.map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('')
        : '<option value="">Chưa có chuyên khoa</option>';
}

function renderSpecialtiesTable() {
    const tbody = document.getElementById('specialtiesTableBody');
    if (!state.specialties.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-cell">Chưa có chuyên khoa nào</td></tr>';
        return;
    }

    tbody.innerHTML = state.specialties.map((s) => `
        <tr>
            <td>#${s.id}</td>
            <td><strong>${escapeHtml(s.name)}</strong></td>
            <td>${escapeHtml(s.description || '—')}</td>
            <td><span class="badge badge-muted">${s.doctor_count ?? 0} bác sĩ</span></td>
            <td>
                <div class="actions-cell">
                    <button type="button" class="btn btn-outline btn-sm" onclick="openEditSpecialty(${s.id})">Sửa</button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="deleteSpecialty(${s.id})">Xóa</button>
                </div>
            </td>
        </tr>
    `).join('');
}

document.getElementById('btnAddSpecialty').addEventListener('click', () => {
    document.getElementById('specialtyModalTitle').textContent = 'Thêm chuyên khoa';
    document.getElementById('specialtyId').value = '';
    document.getElementById('specialtyName').value = '';
    document.getElementById('specialtyDescription').value = '';
    document.getElementById('specialtyModal').classList.remove('hidden');
});

window.openEditSpecialty = (id) => {
    const item = state.specialties.find((s) => Number(s.id) === Number(id));
    if (!item) return;
    document.getElementById('specialtyModalTitle').textContent = 'Cập nhật chuyên khoa';
    document.getElementById('specialtyId').value = item.id;
    document.getElementById('specialtyName').value = item.name;
    document.getElementById('specialtyDescription').value = item.description || '';
    document.getElementById('specialtyModal').classList.remove('hidden');
};

document.getElementById('specialtyForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('specialtyId').value;
    const payload = {
        name: document.getElementById('specialtyName').value.trim(),
        description: document.getElementById('specialtyDescription').value.trim(),
    };

    try {
        if (id) {
            await apiRequest(`specialties.php?id=${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            showToast('Cập nhật chuyên khoa thành công');
        } else {
            await apiRequest('specialties.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            showToast('Thêm chuyên khoa thành công');
        }
        document.getElementById('specialtyModal').classList.add('hidden');
        await Promise.all([loadSpecialties(), loadDoctors(), loadStats()]);
    } catch (err) {
        showToast(err.message, 'error');
    }
});

window.deleteSpecialty = async (id) => {
    if (!confirm('Bạn có chắc muốn xóa chuyên khoa này?')) return;
    try {
        await apiRequest(`specialties.php?id=${id}`, { method: 'DELETE' });
        showToast('Xóa chuyên khoa thành công');
        await Promise.all([loadSpecialties(), loadStats()]);
    } catch (err) {
        showToast(err.message, 'error');
    }
};

// ===== QUẢN LÝ BÁC SĨ =====
async function loadDoctors() {
    const params = new URLSearchParams();
    const q = document.getElementById('doctorSearch').value.trim();
    const specialtyId = document.getElementById('doctorFilterSpecialty').value;
    const isActive = document.getElementById('doctorFilterActive').value;

    if (q) params.set('q', q);
    if (specialtyId) params.set('specialty_id', specialtyId);
    if (isActive !== '') params.set('is_active', isActive);

    const query = params.toString();
    try {
        const res = await apiRequest(`doctors.php${query ? `?${query}` : ''}`);
        state.doctors = res.data || [];
        renderDoctorsTable();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function renderDoctorsTable() {
    const tbody = document.getElementById('doctorsTableBody');
    if (!state.doctors.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">Không có bác sĩ nào</td></tr>';
        return;
    }

    tbody.innerHTML = state.doctors.map((d) => {
        const avatarHtml = d.photo
            ? `<img class="avatar-thumb" src="../${escapeHtml(d.photo)}" alt="${escapeHtml(d.full_name)}">`
            : `<span class="avatar-fallback">${escapeHtml((d.full_name || 'B').charAt(0).toUpperCase())}</span>`;

        const statusBadge = Number(d.is_active) === 1
            ? '<span class="badge badge-success">Hoạt động</span>'
            : '<span class="badge badge-muted">Ngưng</span>';

        return `
            <tr>
                <td>#${d.id}</td>
                <td>${avatarHtml}</td>
                <td>
                    <strong>${escapeHtml(d.full_name)}</strong>
                    ${d.description ? `<br><small style="color:#64748b">${escapeHtml(d.description)}</small>` : ''}
                </td>
                <td>${escapeHtml(d.specialty_name)}</td>
                <td>${escapeHtml(d.phone || '—')}</td>
                <td>${statusBadge}</td>
                <td>
                    <div class="actions-cell">
                        <button type="button" class="btn btn-outline btn-sm" onclick="openEditDoctor(${d.id})">Sửa</button>
                        <button type="button" class="btn btn-danger btn-sm" onclick="deleteDoctor(${d.id})">Xóa</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

document.getElementById('doctorSearch').addEventListener('input', loadDoctors);
document.getElementById('doctorFilterSpecialty').addEventListener('change', loadDoctors);
document.getElementById('doctorFilterActive').addEventListener('change', loadDoctors);

document.getElementById('doctorPhoto').addEventListener('change', (e) => {
    const file = e.target.files[0];
    const wrap = document.getElementById('doctorPhotoPreviewWrap');
    const img = document.getElementById('doctorPhotoPreview');
    if (file) {
        img.src = URL.createObjectURL(file);
        wrap.classList.remove('hidden');
    } else {
        wrap.classList.add('hidden');
    }
});

document.getElementById('btnAddDoctor').addEventListener('click', () => {
    document.getElementById('doctorModalTitle').textContent = 'Thêm bác sĩ';
    document.getElementById('doctorId').value = '';
    document.getElementById('doctorFullName').value = '';
    document.getElementById('doctorPhone').value = '';
    document.getElementById('doctorDescription').value = '';
    document.getElementById('doctorIsActive').value = '1';
    document.getElementById('doctorPhoto').value = '';
    document.getElementById('doctorPhotoPreviewWrap').classList.add('hidden');
    document.getElementById('doctorModal').classList.remove('hidden');
});

window.openEditDoctor = (id) => {
    const doc = state.doctors.find((d) => Number(d.id) === Number(id));
    if (!doc) return;

    document.getElementById('doctorModalTitle').textContent = 'Cập nhật bác sĩ';
    document.getElementById('doctorId').value = doc.id;
    document.getElementById('doctorFullName').value = doc.full_name;
    document.getElementById('doctorSpecialtyId').value = doc.specialty_id;
    document.getElementById('doctorPhone').value = doc.phone || '';
    document.getElementById('doctorDescription').value = doc.description || '';
    document.getElementById('doctorIsActive').value = String(doc.is_active);
    document.getElementById('doctorPhoto').value = '';

    const wrap = document.getElementById('doctorPhotoPreviewWrap');
    const img = document.getElementById('doctorPhotoPreview');
    if (doc.photo) {
        img.src = `../${doc.photo}`;
        wrap.classList.remove('hidden');
    } else {
        wrap.classList.add('hidden');
    }

    document.getElementById('doctorModal').classList.remove('hidden');
};

document.getElementById('doctorForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('doctorId').value;
    const formData = new FormData();
    formData.append('full_name', document.getElementById('doctorFullName').value.trim());
    formData.append('specialty_id', document.getElementById('doctorSpecialtyId').value);
    formData.append('phone', document.getElementById('doctorPhone').value.trim());
    formData.append('description', document.getElementById('doctorDescription').value.trim());
    formData.append('is_active', document.getElementById('doctorIsActive').value);

    const fileInput = document.getElementById('doctorPhoto');
    if (fileInput.files[0]) {
        formData.append('photo', fileInput.files[0]);
    }

    try {
        if (id) {
            // PHP chỉ đọc $_FILES ở request POST, nên gửi _method=PUT để cập nhật kèm ảnh
            formData.append('_method', 'PUT');
            await apiRequest(`doctors.php?id=${id}`, {
                method: 'POST',
                body: formData,
            });
            showToast('Cập nhật bác sĩ thành công');
        } else {
            await apiRequest('doctors.php', {
                method: 'POST',
                body: formData,
            });
            showToast('Thêm bác sĩ thành công');
        }
        document.getElementById('doctorModal').classList.add('hidden');
        await Promise.all([loadDoctors(), loadSpecialties(), loadStats()]);
    } catch (err) {
        showToast(err.message, 'error');
    }
});

window.deleteDoctor = async (id) => {
    if (!confirm('Bạn có chắc muốn xóa bác sĩ này?')) return;
    try {
        await apiRequest(`doctors.php?id=${id}`, { method: 'DELETE' });
        showToast('Xóa bác sĩ thành công');
        await Promise.all([loadDoctors(), loadSpecialties(), loadStats()]);
    } catch (err) {
        showToast(err.message, 'error');
    }
};

// ===== LỊCH HẸN KHÁM =====
async function loadAppointments() {
    const status = document.getElementById('apptFilterStatus').value;
    const query = status ? `&status=${encodeURIComponent(status)}` : '';
    try {
        const res = await apiRequest(`appointments.php?action=list${query}`);
        state.appointments = res.data || [];
        renderAppointmentsTable();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function renderAppointmentsTable() {
    const tbody = document.getElementById('appointmentsTableBody');
    if (!state.appointments.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">Không có lịch hẹn nào</td></tr>';
        return;
    }

    const statusMap = {
        pending: '<span class="badge badge-warning">Chờ duyệt</span>',
        approved: '<span class="badge badge-success">Đã duyệt</span>',
        cancelled: '<span class="badge badge-danger">Đã hủy</span>',
    };

    tbody.innerHTML = state.appointments.map((a) => `
        <tr>
            <td><strong>${escapeHtml(a.code)}</strong></td>
            <td>${escapeHtml(a.patient_name)}</td>
            <td>${escapeHtml(a.patient_phone)}</td>
            <td>${escapeHtml(a.doctor_name)}<br><small style="color:#64748b">${escapeHtml(a.specialty_name)}</small></td>
            <td>${escapeHtml(a.appt_date)} ${escapeHtml(a.appt_time)}</td>
            <td>${statusMap[a.status] || escapeHtml(a.status)}</td>
            <td>
                <div class="actions-cell">
                    ${a.status === 'pending' ? `<button type="button" class="btn btn-primary btn-sm" onclick="updateAppointment(${a.id}, 'approve')">Duyệt</button>` : ''}
                    ${a.status !== 'cancelled' ? `<button type="button" class="btn btn-danger btn-sm" onclick="updateAppointment(${a.id}, 'cancel')">Hủy</button>` : '—'}
                </div>
            </td>
        </tr>
    `).join('');
}

document.getElementById('apptFilterStatus').addEventListener('change', loadAppointments);

window.updateAppointment = async (id, action) => {
    try {
        await apiRequest(`appointments.php?action=${action}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id }),
        });
        showToast(action === 'approve' ? 'Đã duyệt lịch hẹn' : 'Đã hủy lịch hẹn');
        await Promise.all([loadAppointments(), loadStats()]);
    } catch (err) {
        showToast(err.message, 'error');
    }
};

checkSession();
