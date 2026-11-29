/**
 * MiniClinic - PHP Backend Connector & Client API SDK
 * Kết nối Frontend trực tiếp với PHP API (api/public.php)
 * Dùng chung database MySQL: miniclinic
 * Gọi hàm create_appointment() trong includes/booking.php
 *
 * YÊU CẦU NGHIÊM NGẶT:
 * 1. KHÔNG sử dụng dữ liệu giả (mock data).
 * 2. KHÔNG tự động tạo thành công giả khi mất kết nối máy chủ.
 * 3. Tra cứu và Hủy lịch BẮT BUỘC phải có đồng thời cả SĐT và Mã lịch hẹn (Code).
 * 4. Không bao giờ trả về toàn bộ lịch của bệnh nhân khi chỉ có SĐT.
 */

(function (window) {
    'use strict';

    /**
     * Tự động xác định đường dẫn API PHP linh hoạt theo môi trường:
     * - Cấu hình tùy chỉnh qua: window.MINICLINIC_API_URL
     * - Khi chạy trên cùng host PHP (VD: http://localhost/miniclinic/... hoặc live server):
     *   Tự động resolve về api/public.php
     */
    function getApiBaseUrl() {
        if (window.MINICLINIC_API_URL) {
            return window.MINICLINIC_API_URL;
        }

        const path = window.location.pathname;
        if (path.includes('/users_page/')) {
            // VD: /miniclinic/users_page/patient/index.html -> /miniclinic/api/public.php
            return path.replace(/\/users_page\/.*$/, '/api/public.php');
        }

        // Mặc định gọi /api/public.php (hỗ trợ cả server ảo php -S localhost:8000)
        return '/api/public.php';
    }

    const ClinicAPI = {
        /**
         * Lấy URL cơ sở của API
         */
        getEndpoint(action, queryParams = {}) {
            const baseUrl = getApiBaseUrl();
            const url = new URL(baseUrl, window.location.origin);
            url.searchParams.set('action', action);
            for (const [k, v] of Object.entries(queryParams)) {
                if (v !== undefined && v !== null && v !== '') {
                    url.searchParams.set(k, v);
                }
            }
            return url.toString();
        },

        /**
         * 1. Lấy danh sách chuyên khoa từ bảng `specialties`
         */
        async getDepartments() {
            const url = this.getEndpoint('specialties');
            const res = await fetch(url, { method: 'GET' });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.message || `Lỗi tải chuyên khoa (Mã lỗi ${res.status})`);
            }
            const data = await res.json();
            return data.data || [];
        },

        /**
         * 2. Lấy danh sách bác sĩ từ bảng `doctors` (có thể lọc theo chuyên khoa)
         */
        async getDoctors(specialtyId = null) {
            const params = {};
            if (specialtyId && specialtyId !== 'all') {
                params.specialty_id = specialtyId;
            }
            const url = this.getEndpoint('doctors', params);
            const res = await fetch(url, { method: 'GET' });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.message || `Lỗi tải danh sách bác sĩ (Mã lỗi ${res.status})`);
            }
            const data = await res.json();
            return data.data || [];
        },

        /**
         * 3. Lấy khung giờ khám còn trống thời gian thực
         * Gọi trực tiếp free_slots(doctorId, date) trong includes/booking.php
         */
        async getAvailableSlots(doctorId, date) {
            if (!doctorId || !date) {
                throw new Error('Vui lòng cung cấp Bác sĩ và Ngày khám hợp lệ!');
            }

            const url = this.getEndpoint('slots', { doctor_id: doctorId, date: date });
            const res = await fetch(url, { method: 'GET' });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.message || `Lỗi tải khung giờ trống (Mã lỗi ${res.status})`);
            }
            const data = await res.json();
            return data.data || { slots: [], available_count: 0, total_slots: 0 };
        },

        /**
         * 4. Đặt lịch khám bệnh mới
         * Gọi trực tiếp create_appointment(...) trong includes/booking.php
         * Tuyệt đối KHÔNG giả lập thành công khi mất kết nối!
         */
        async createAppointment(appointmentPayload) {
            const url = this.getEndpoint('book');
            const bodyData = {
                doctor_id: parseInt(appointmentPayload.doctorId || appointmentPayload.doctor_id, 10),
                patient_name: String(appointmentPayload.patientName || appointmentPayload.patient_name || '').trim(),
                patient_phone: String(appointmentPayload.phone || appointmentPayload.patient_phone || '').trim(),
                appt_date: String(appointmentPayload.date || appointmentPayload.appt_date || '').trim(),
                appt_time: String(appointmentPayload.timeSlot || appointmentPayload.appt_time || '').trim(),
                note: String(appointmentPayload.symptoms || appointmentPayload.note || '').trim()
            };

            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(bodyData)
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.success) {
                throw new Error(data.message || `Không thể tạo phiếu hẹn khám bệnh (Mã lỗi ${res.status})`);
            }

            return data;
        },

        /**
         * 5. Tra cứu lịch hẹn
         * BẮT BUỘC: Cung cấp cả Số điện thoại và Mã lịch hẹn (Code).
         * Tuyệt đối KHÔNG trả toàn bộ lịch. Chỉ trả duy nhất bản ghi khớp cả SĐT và Mã lịch!
         */
        async lookupAppointment(phone, code) {
            const cleanPhone = String(phone || '').trim();
            const cleanCode = String(code || '').trim().toUpperCase();

            if (!cleanPhone || !cleanCode) {
                throw new Error('Yêu cầu bảo mật: Vui lòng nhập đầy đủ cả Số điện thoại và Mã lịch hẹn!');
            }

            const url = this.getEndpoint('lookup', { phone: cleanPhone, code: cleanCode });
            const res = await fetch(url, { method: 'GET' });
            const data = await res.json().catch(() => ({}));

            if (!res.ok || !data.success) {
                throw new Error(data.message || `Không tìm thấy lịch hẹn khớp với SĐT và Mã lịch (Mã lỗi ${res.status})`);
            }

            return data.data;
        },

        /**
         * 6. Hủy lịch hẹn khám bệnh
         * BẮT BUỘC: Cung cấp cả Số điện thoại và Mã lịch hẹn (Code).
         */
        async cancelAppointment(phone, code) {
            const cleanPhone = String(phone || '').trim();
            const cleanCode = String(code || '').trim().toUpperCase();

            if (!cleanPhone || !cleanCode) {
                throw new Error('Vui lòng cung cấp cả Số điện thoại và Mã lịch hẹn để thực hiện hủy!');
            }

            const url = this.getEndpoint('cancel');
            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ phone: cleanPhone, code: cleanCode })
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.success) {
                throw new Error(data.message || `Không thể hủy lịch hẹn (Mã lỗi ${res.status})`);
            }

            return data;
        }
    };

    // Export toàn cục
    window.ClinicAPI = ClinicAPI;

})(window);
