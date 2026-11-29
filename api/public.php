<?php
/**
 * MiniClinic - Public Patient API (Phần C: Người dùng / Bệnh nhân)
 * Sử dụng chung database 'miniclinic'
 * Gọi hàm create_appointment() trong includes/booking.php
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/../includes/helpers.php';
require_once __DIR__ . '/../includes/booking.php';

$action = $_GET['action'] ?? '';

// 1. LẤY DANH SÁCH CHUYÊN KHOA (TỪ DATABASE miniclinic)
if ($action === 'specialties') {
    require_method('GET');
    $st = db()->query('SELECT id, name, description FROM specialties ORDER BY id ASC');
    respond(true, $st->fetchAll());
}

// 2. LẤY DANH SÁCH BÁC SĨ (TỪ DATABASE miniclinic, CÓ THỂ LỌC THEO KHOA / TÌM KIẾM)
if ($action === 'doctors') {
    require_method('GET');
    $specialtyId = filter_var($_GET['specialty_id'] ?? null, FILTER_VALIDATE_INT);
    $search = trim((string)($_GET['search'] ?? ''));

    $where = ['d.is_active = 1'];
    $params = [];

    if ($specialtyId) {
        $where[] = 'd.specialty_id = ?';
        $params[] = $specialtyId;
    }

    if ($search !== '') {
        $where[] = '(d.full_name LIKE ? OR s.name LIKE ? OR d.description LIKE ?)';
        $searchTerm = '%' . $search . '%';
        $params[] = $searchTerm;
        $params[] = $searchTerm;
        $params[] = $searchTerm;
    }

    $sql = "SELECT d.id, d.specialty_id, s.name AS specialty_name, d.full_name, d.phone, d.photo, d.description
            FROM doctors d
            JOIN specialties s ON s.id = d.specialty_id
            WHERE " . implode(' AND ', $where) . "
            ORDER BY d.id ASC";
    $st = db()->prepare($sql);
    $st->execute($params);
    respond(true, $st->fetchAll());
}

// 3. XEM CHI TIẾT HỒ SƠ MỘT BÁC SĨ (TỪ DATABASE miniclinic THEO ID SỐ NGUYÊN)
if ($action === 'doctor_detail' || $action === 'doctor') {
    require_method('GET');
    $id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);
    if (!$id) {
        respond(false, null, 'Thiếu doctor_id hợp lệ (phải là số nguyên)', 422);
    }

    $st = db()->prepare(
        "SELECT d.id, d.specialty_id, s.name AS specialty_name, d.full_name, d.phone, d.photo, d.description, d.created_at
         FROM doctors d
         JOIN specialties s ON s.id = d.specialty_id
         WHERE d.id = ? AND d.is_active = 1"
    );
    $st->execute([$id]);
    $doc = $st->fetch();

    if (!$doc) {
        respond(false, null, 'Không tìm thấy bác sĩ yêu cầu', 404);
    }

    respond(true, $doc);
}

// 4. LẤY KHUNG GIỜ CÒN TRỐNG (GỌI free_slots TRONG includes/booking.php)
if ($action === 'slots') {
    require_method('GET');
    $doctorId = filter_var($_GET['doctor_id'] ?? null, FILTER_VALIDATE_INT);
    $date = trim((string)($_GET['date'] ?? ''));

    if (!$doctorId || !$date) {
        respond(false, null, 'Thiếu doctor_id hoặc date (Y-m-d)', 422);
    }

    $d = DateTime::createFromFormat('!Y-m-d', $date);
    if (!$d || $d->format('Y-m-d') !== $date) {
        respond(false, null, 'Định dạng ngày không hợp lệ (Y-m-d)', 422);
    }

    // Gọi trực tiếp free_slots() trong includes/booking.php
    $free = free_slots($doctorId, $date);
    $all = work_slots();

    $slotList = [];
    foreach ($all as $time) {
        $isFree = in_array($time, $free, true);
        $slotList[] = [
            'time' => $time,
            'slot' => $time,
            'available' => $isFree
        ];
    }

    respond(true, [
        'slots' => $slotList,
        'free_slots' => $free,
        'available_count' => count($free),
        'total_slots' => count($all)
    ]);
}

// 5. ĐẶT LỊCH KHÁM BỆNH (GỌI create_appointment TRONG includes/booking.php)
if ($action === 'book') {
    require_method('POST');
    $input = json_input();

    $doctorId = filter_var($input['doctor_id'] ?? null, FILTER_VALIDATE_INT);
    $name = (string)($input['patient_name'] ?? '');
    $phone = (string)($input['patient_phone'] ?? '');
    $date = (string)($input['appt_date'] ?? '');
    $time = (string)($input['appt_time'] ?? '');
    $note = (string)($input['note'] ?? '');

    if (!$doctorId) {
        respond(false, null, 'Vui lòng chọn bác sĩ khám bệnh', 422);
    }

    try {
        // Gọi trực tiếp hàm create_appointment() trong includes/booking.php
        $result = create_appointment($doctorId, $name, $phone, $date, $time, $note);
        respond(true, $result, 'Đặt lịch khám thành công! Mã phiếu của bạn là: ' . $result['code'], 201);
    } catch (BookingException $e) {
        respond(false, null, $e->getMessage(), $e->getCode() ?: 422);
    }
}

// 6. TRA CỨU LỊCH HẸN (BẮT BUỘC CẢ SĐT + MÃ LỊCH, KHÔNG TRẢ TOÀN BỘ LỊCH)
if ($action === 'lookup') {
    require_method('GET');
    $phone = trim((string)($_GET['phone'] ?? ''));
    $code = strtoupper(trim((string)($_GET['code'] ?? '')));

    if ($phone === '' || $code === '') {
        respond(false, null, 'Yêu cầu bảo mật: Vui lòng nhập cả Số điện thoại và Mã lịch hẹn!', 422);
    }

    if (!preg_match('/^0\d{9}$/', $phone)) {
        respond(false, null, 'Số điện thoại không hợp lệ (gồm 10 chữ số, bắt đầu bằng 0)!', 422);
    }

    $st = db()->prepare(
        "SELECT a.id, a.code, a.doctor_id, d.full_name AS doctor_name, s.name AS specialty_name,
                a.patient_name, a.patient_phone, a.appt_date,
                TIME_FORMAT(a.appt_time, '%H:%i') AS appt_time, a.note, a.status, a.created_at
         FROM appointments a
         JOIN doctors d ON d.id = a.doctor_id
         JOIN specialties s ON s.id = d.specialty_id
         WHERE a.patient_phone = ? AND a.code = ?
         LIMIT 1"
    );
    $st->execute([$phone, $code]);
    $appt = $st->fetch();

    if (!$appt) {
        respond(false, null, 'Không tìm thấy lịch hẹn khớp với Số điện thoại và Mã lịch hẹn đã cung cấp!', 404);
    }

    respond(true, $appt);
}

// 7. HỦY LỊCH HẸN (BẮT BUỘC CẢ SĐT + MÃ LỊCH)
if ($action === 'cancel') {
    require_method('POST');
    $input = json_input();
    $phone = trim((string)($input['phone'] ?? ''));
    $code = strtoupper(trim((string)($input['code'] ?? '')));

    if ($phone === '' || $code === '') {
        respond(false, null, 'Vui lòng cung cấp cả Số điện thoại và Mã lịch hẹn để hủy!', 422);
    }

    if (!preg_match('/^0\d{9}$/', $phone)) {
        respond(false, null, 'Số điện thoại không hợp lệ (gồm 10 số, bắt đầu bằng 0)!', 422);
    }

    // Điều kiện hủy an toàn: chỉ hủy lịch đang pending hoặc approved
    $st = db()->prepare(
        "UPDATE appointments 
         SET status = 'cancelled' 
         WHERE code = ? AND patient_phone = ? AND status IN ('pending', 'approved')"
    );
    $st->execute([$code, $phone]);

    if ($st->rowCount() === 0) {
        $check = db()->prepare('SELECT status FROM appointments WHERE code = ? AND patient_phone = ?');
        $check->execute([$code, $phone]);
        $current = $check->fetchColumn();
        if ($current === false) {
            respond(false, null, 'Không tìm thấy lịch hẹn khớp với SĐT và Mã lịch cung cấp!', 404);
        }
        respond(false, null, "Không thể hủy vì lịch hẹn đã ở trạng thái: $current", 409);
    }

    respond(true, ['code' => $code], 'Đã hủy lịch hẹn thành công!');
}

respond(false, null, 'Hành động không hợp lệ', 404);
