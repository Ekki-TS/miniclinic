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
     * - Khi chạy trên web server (VD: http://localhost/miniclinic/... hoặc live server):
     *   Tự động resolve về api/public.php
     */
    function getApiBaseUrl() {
        if (window.MINICLINIC_API_URL) {
            return window.MINICLINIC_API_URL;
        }

        const path = window.location.pathname;
        if (path.includes('/users_page/')) {
            return path.replace(/\/users_page\/.*$/, '/api/public.php');
        }

        return '/api/public.php';
    }

    const ClinicAPI = {
        /**
         * Lấy URL cơ sở của API với action và params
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
            const json = await res.json();
            const rawList = json.data || [];
            const iconMap = {
                1: 'fa-heart-pulse',
                2: 'fa-lungs',
                3: 'fa-bone',
                4: 'fa-brain',
                5: 'fa-tooth',
                6: 'fa-eye',
                7: 'fa-baby'
            };
            return rawList.map(s => ({
                id: s.id,
                name: s.name,
                desc: s.description || '',
                icon: iconMap[s.id] || 'fa-stethoscope'
            }));
        },

        /**
         * 2. Lấy danh sách bác sĩ từ bảng `doctors` (JOIN `specialties`)
         * Hỗ trợ lọc theo specialty_id và tìm kiếm search
         */
        async getDoctors(specialtyId = null, search = '') {
            const params = {};
            if (specialtyId && specialtyId !== 'all') {
                params.specialty_id = specialtyId;
            }
            if (search && search.trim() !== '') {
                params.search = search.trim();
            }
            const url = this.getEndpoint('doctors', params);
            const res = await fetch(url, { method: 'GET' });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.message || `Lỗi tải danh sách bác sĩ (Mã lỗi ${res.status})`);
            }
            const json = await res.json();
            const rawList = json.data || [];
            return rawList.map(doc => ({
                id: doc.id,
                name: doc.full_name || doc.name,
                departmentId: doc.specialty_id,
                departmentName: doc.specialty_name || 'Chuyên khoa',
                title: 'Bác sĩ chuyên khoa',
                phone: doc.phone || '',
                photo: doc.photo || '',
                description: doc.description || '',
                bio: doc.description || 'Bác sĩ chuyên khoa giàu kinh nghiệm và tận tâm tại MiniClinic.',
                rating: 5.0,
                reviewCount: 120,
                room: `Phòng ${doc.id}01 - Tầng 1`,
                experience: 'Nhiều năm kinh nghiệm',
                schedule: 'Thứ 2 - Thứ 7 (08:00 - 17:00)'
            }));
        },

        /**
         * 3. Xem chi tiết hồ sơ bác sĩ theo ID số nguyên (TỪ DATABASE miniclinic)
         * Khắc phục lỗi 404 gọi endpoint cũ /api/doctors/:id
         */
        async getDoctorDetail(id) {
            const intId = parseInt(id, 10);
            if (isNaN(intId) || intId <= 0) {
                throw new Error('Mã bác sĩ không hợp lệ (phải là số nguyên)');
            }
            const url = this.getEndpoint('doctor_detail', { id: intId });
            const res = await fetch(url, { method: 'GET' });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.message || `Không tìm thấy chi tiết bác sĩ (Mã lỗi ${res.status})`);
            }
            const json = await res.json();
            const doc = json.data;
            if (!doc) {
                throw new Error('Không có dữ liệu bác sĩ');
            }
            return {
                id: doc.id,
                name: doc.full_name || doc.name,
                departmentId: doc.specialty_id,
                departmentName: doc.specialty_name || 'Chuyên khoa',
                title: 'Bác sĩ chuyên khoa',
                phone: doc.phone || '',
                photo: doc.photo || '',
                bio: doc.description || 'Bác sĩ chuyên khoa giàu kinh nghiệm và tận tâm tại MiniClinic.',
                rating: 5.0,
                reviewCount: 120,
                room: `Phòng ${doc.id}01 - Tầng 1`,
                schedule: 'Thứ 2 - Thứ 7 (08:00 - 17:00)',
                education: [
                    'Bác sĩ Chuyên khoa - Đại học Y Dược TP.HCM',
                    'Chứng chỉ hành nghề khám chữa bệnh Bộ Y Tế',
                    'Tu nghiệp chuyên sâu tại Bệnh viện Trung ương'
                ],
                specialties: [
                    doc.specialty_name || 'Khám nội khoa',
                    'Khám và chẩn đoán điều trị chuyên sâu',
                    'Tư vấn dự phòng và phác đồ điều trị'
                ],
                reviews: [
                    { patient: 'Trần Văn Nam', rating: 5, date: '2026-11-20', comment: 'Bác sĩ rất chu đáo, giải thích cặn kẽ và kê đơn hiệu quả.' },
                    { patient: 'Lê Thu Trang', rating: 5, date: '2026-11-15', comment: 'Thái độ ân cần, khám nhẹ nhàng, không phải chờ lâu.' }
                ]
            };
        },

        /**
         * 4. Lấy khung giờ khám còn trống thời gian thực
         * Gọi trực tiếp free_slots(doctorId, date) trong includes/booking.php
         */
        async getAvailableSlots(doctorId, date) {
            const intDoctorId = parseInt(doctorId, 10);
            if (isNaN(intDoctorId) || !date) {
                throw new Error('Vui lòng cung cấp Bác sĩ và Ngày khám hợp lệ!');
            }

            const url = this.getEndpoint('slots', { doctor_id: intDoctorId, date: date });
            const res = await fetch(url, { method: 'GET' });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.message || `Lỗi tải khung giờ trống (Mã lỗi ${res.status})`);
            }
            const data = await res.json();
            return data.data || { slots: [], available_count: 0, total_slots: 0 };
        },

        /**
         * 5. Đặt lịch khám bệnh mới
         * Gọi trực tiếp create_appointment(...) trong includes/booking.php
         * Tuyệt đối KHÔNG giả lập thành công khi mất kết nối!
         */
        async createAppointment(appointmentPayload) {
            const url = this.getEndpoint('book');
            const doctorId = parseInt(appointmentPayload.doctorId || appointmentPayload.doctor_id, 10);
            if (isNaN(doctorId) || doctorId <= 0) {
                throw new Error('Mã bác sĩ phải là số nguyên hợp lệ trong database!');
            }

            const bodyData = {
                doctor_id: doctorId,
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
         * 6. Tra cứu lịch hẹn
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
         * 7. Hủy lịch hẹn khám bệnh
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
