/**
 * HealthCare Clinic - FastAPI Backend Connector & Client SDK
 * Kết nối Frontend trực tiếp với FastAPI Backend (http://127.0.0.1:8000)
 * Cơ sở dữ liệu: MySQL Database pre_order
 *
 * Endpoints:
 * 1. GET   /api/departments        - Danh mục chuyên khoa
 * 2. GET   /api/doctors            - Danh sách bác sĩ (lọc, tìm kiếm, sắp xếp)
 * 3. GET   /api/doctors/:id        - Chi tiết một bác sĩ
 * 4. GET   /api/available-slots    - Khung giờ khám còn trống thời gian thực
 * 5. POST  /api/appointments       - Đặt lịch khám mới (Lưu trực tiếp MySQL)
 * 6. GET   /api/appointments       - Tra cứu lịch hẹn (theo SĐT hoặc mã phiếu)
 * 7. PATCH /api/appointments/:id/cancel - Hủy lịch hẹn
 */

(function (window) {
    'use strict';

    // Địa chỉ Backend FastAPI
    const BACKEND_URL = window.HEALTHCARE_API_URL || 'http://127.0.0.1:8000';

    // Helper tạo Response chuẩn JSON khi fallback
    function createJsonResponse(data, status = 200, statusText = 'OK') {
        const body = JSON.stringify(data);
        return new Response(body, {
            status,
            statusText,
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'X-Powered-By': 'HealthCare Clinic Client SDK',
                'Access-Control-Allow-Origin': '*'
            }
        });
    }

    // =========================================================================
    // 1. CLIENT SDK METHODS
    // =========================================================================
    const ClinicAPI = {
        backendUrl: BACKEND_URL,

        /**
         * Kiểm tra trạng thái hoạt động của FastAPI backend
         */
        async checkHealth() {
            try {
                const res = await originalFetch(`${BACKEND_URL}/api/health`, { method: 'GET' });
                return await res.json();
            } catch (err) {
                return { status: 'offline', error: err.message };
            }
        },

        /**
         * Lấy danh sách chuyên khoa
         */
        async getDepartments() {
            try {
                const res = await originalFetch(`${BACKEND_URL}/api/departments`);
                const data = await res.json();
                return data.data || data;
            } catch (err) {
                console.warn('[ClinicAPI] Backend offline, fallback to local data:', err);
                return window.ClinicData ? window.ClinicData.getDepartments() : [];
            }
        },

        /**
         * Lấy danh sách bác sĩ
         */
        async getDoctors(params = {}) {
            const qs = new URLSearchParams();
            if (params.department && params.department !== 'all') qs.append('department', params.department);
            if (params.search) qs.append('search', params.search);
            if (params.sort && params.sort !== 'default') qs.append('sort', params.sort);
            if (params.limit) qs.append('limit', params.limit);

            const url = `${BACKEND_URL}/api/doctors${qs.toString() ? '?' + qs.toString() : ''}`;
            try {
                const res = await originalFetch(url);
                const data = await res.json();
                return data;
            } catch (err) {
                console.warn('[ClinicAPI] Backend offline, fallback to local doctors:', err);
                let doctors = window.ClinicData ? window.ClinicData.getDoctors(params.department, params.search) : [];
                if (params.sort === 'rating') doctors.sort((a, b) => b.rating - a.rating);
                else if (params.sort === 'exp') doctors.sort((a, b) => parseInt(b.experience) - parseInt(a.experience));
                return { status: 200, success: true, total: doctors.length, data: doctors };
            }
        },

        /**
         * Lấy chi tiết hồ sơ một bác sĩ
         */
        async getDoctorDetail(doctorId) {
            try {
                const res = await originalFetch(`${BACKEND_URL}/api/doctors/${doctorId}`);
                return await res.json();
            } catch (err) {
                const doc = window.ClinicData ? window.ClinicData.getDoctorById(doctorId) : null;
                return { status: doc ? 200 : 404, success: !!doc, data: doc };
            }
        },

        /**
         * Lấy khung giờ khám còn trống
         */
        async getAvailableSlots(doctorId, date, departmentId) {
            const qs = new URLSearchParams();
            if (doctorId) qs.append('doctorId', doctorId);
            if (date) qs.append('date', date);
            if (departmentId) qs.append('departmentId', departmentId);

            try {
                const res = await originalFetch(`${BACKEND_URL}/api/available-slots?${qs.toString()}`);
                return await res.json();
            } catch (err) {
                console.warn('[ClinicAPI] Backend offline, fallback to local slots calculation.');
                const slots = window.ClinicData ? window.ClinicData.getAvailableSlots(doctorId, date) : [];
                return {
                    status: 200,
                    success: true,
                    data: slots,
                    slots: slots,
                    summary: {
                        availableCount: slots.filter(s => s.available).length,
                        totalSlots: slots.length
                    }
                };
            }
        },

        /**
         * Tạo phiếu hẹn khám bệnh mới
         */
        async createAppointment(payload) {
            try {
                const res = await originalFetch(`${BACKEND_URL}/api/appointments`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (res.ok && data.data && window.ClinicData && typeof window.ClinicData.addAppointment === 'function') {
                    window.ClinicData.addAppointment(data.data);
                }
                return data;
            } catch (err) {
                console.warn('[ClinicAPI] Backend offline, saving appointment locally:', err);
                const localApt = window.ClinicData ? window.ClinicData.createAppointment(payload) : null;
                return { status: 201, success: true, data: localApt };
            }
        },

        /**
         * Tra cứu lịch hẹn
         */
        async getAppointments(params = {}) {
            const qs = new URLSearchParams();
            if (params.phone) qs.append('phone', params.phone);
            if (params.code) qs.append('code', params.code);
            if (params.id) qs.append('id', params.id);
            if (params.status) qs.append('status', params.status);

            try {
                const res = await originalFetch(`${BACKEND_URL}/api/appointments?${qs.toString()}`);
                return await res.json();
            } catch (err) {
                console.warn('[ClinicAPI] Backend offline, fallback to local search.');
                const results = window.ClinicData ? window.ClinicData.getAppointmentsByPhone(params.phone || params.code || '') : [];
                return { status: 200, success: true, total: results.length, data: results };
            }
        },

        /**
         * Hủy lịch hẹn
         */
        async cancelAppointment(appointmentId) {
            try {
                const res = await originalFetch(`${BACKEND_URL}/api/appointments/${appointmentId}/cancel`, {
                    method: 'PATCH'
                });
                const data = await res.json();
                if (window.ClinicData && typeof window.ClinicData.cancelAppointment === 'function') {
                    window.ClinicData.cancelAppointment(appointmentId);
                }
                return data;
            } catch (err) {
                console.warn('[ClinicAPI] Backend offline, cancel appointment locally:', err);
                const updated = window.ClinicData ? window.ClinicData.cancelAppointment(appointmentId) : null;
                return { status: 200, success: true, data: updated };
            }
        }
    };

    // =========================================================================
    // 2. TRANSPARENT BROWSER FETCH PROXY
    // Tự động định tuyến các cuộc gọi fetch('/api/...') tới FastAPI Backend!
    // =========================================================================
    const originalFetch = window.fetch;

    window.fetch = async function (input, init = {}) {
        let urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : '');

        // Nếu gọi tới endpoint bắt đầu bằng /api/
        if (urlStr.startsWith('/api/') || urlStr.includes('/api/')) {
            const fullBackendUrl = urlStr.startsWith('http') ? urlStr : `${BACKEND_URL}${urlStr}`;
            const method = (init.method || 'GET').toUpperCase();

            try {
                // Thử gửi trực tiếp tới FastAPI Server
                const response = await originalFetch(fullBackendUrl, init);
                console.log(`%c[FastAPI MySQL] %c${method} %c${urlStr}`,
                    'background: #0ea5e9; color: #fff; font-weight: bold; padding: 2px 6px; border-radius: 4px;',
                    'background: #8b5cf6; color: #fff; font-weight: bold; padding: 2px 6px; border-radius: 4px;',
                    'color: #0ea5e9; font-weight: 600;'
                );
                return response;
            } catch (netErr) {
                // Nếu backend chưa bật hoặc mất kết nối, fallback mượt mà cho local
                console.warn(`[FastAPI] Không thể kết nối tới backend tại ${BACKEND_URL}. Sử dụng fallback cục bộ:`, netErr.message);

                const urlObj = new URL(urlStr, window.location.origin);
                const pathname = urlObj.pathname;
                const searchParams = urlObj.searchParams;

                if (pathname === '/api/doctors' && method === 'GET') {
                    const result = await ClinicAPI.getDoctors({
                        department: searchParams.get('department'),
                        search: searchParams.get('search'),
                        limit: searchParams.get('limit'),
                        sort: searchParams.get('sort')
                    });
                    return createJsonResponse(result, 200);
                }

                if (pathname === '/api/available-slots' && method === 'GET') {
                    const result = await ClinicAPI.getAvailableSlots(
                        searchParams.get('doctorId'),
                        searchParams.get('date'),
                        searchParams.get('departmentId')
                    );
                    return createJsonResponse(result, 200);
                }

                if (pathname === '/api/appointments' && method === 'POST') {
                    let body = {};
                    try {
                        body = typeof init.body === 'string' ? JSON.parse(init.body) : init.body || {};
                    } catch {}
                    const result = await ClinicAPI.createAppointment(body);
                    return createJsonResponse(result, 201);
                }

                if (pathname === '/api/appointments' && method === 'GET') {
                    const result = await ClinicAPI.getAppointments({
                        phone: searchParams.get('phone'),
                        code: searchParams.get('code') || searchParams.get('id')
                    });
                    return createJsonResponse(result, 200);
                }

                const cancelMatch = pathname.match(/^\/api\/appointments\/([^\/]+)\/cancel$/);
                if (cancelMatch) {
                    const result = await ClinicAPI.cancelAppointment(cancelMatch[1]);
                    return createJsonResponse(result, 200);
                }

                if (pathname === '/api/departments' && method === 'GET') {
                    const deps = await ClinicAPI.getDepartments();
                    return createJsonResponse({ status: 200, success: true, data: deps }, 200);
                }

                return createJsonResponse({ status: 503, success: false, message: 'Backend service unavailable' }, 503);
            }
        }

        // Với các fetch tài nguyên tĩnh khác
        return originalFetch.apply(this, arguments);
    };

    // Export toàn cục
    window.ClinicAPI = ClinicAPI;

})(window);
