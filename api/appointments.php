<?php
require_once __DIR__ . '/../includes/helpers.php';
require_admin();

$action = $_GET['action'] ?? 'list';

if ($action === 'list') {
    require_method('GET');
    $where = [];
    $params = [];
    // Tên cột cố định trong code, giá trị người dùng luôn đi qua tham số ?
    foreach (['status' => 'a.status', 'date' => 'a.appt_date', 'doctor_id' => 'a.doctor_id'] as $key => $column) {
        if (is_string($_GET[$key] ?? null) && $_GET[$key] !== '') {
            $where[] = "$column = ?";
            $params[] = $_GET[$key];
        }
    }
    $sql = "SELECT a.id, a.code, a.doctor_id, d.full_name AS doctor_name, s.name AS specialty_name,
                   a.patient_name, a.patient_phone, a.appt_date,
                   TIME_FORMAT(a.appt_time, '%H:%i') AS appt_time, a.note, a.status, a.created_at
            FROM appointments a
            JOIN doctors d ON d.id = a.doctor_id
            JOIN specialties s ON s.id = d.specialty_id"
         . ($where ? ' WHERE ' . implode(' AND ', $where) : '')
         . ' ORDER BY a.appt_date DESC, a.appt_time';
    $st = db()->prepare($sql);
    $st->execute($params);
    respond(true, $st->fetchAll());
}

if ($action === 'approve' || $action === 'cancel') {
    require_method('POST');
    $id = filter_var(json_input()['id'] ?? null, FILTER_VALIDATE_INT);
    if (!$id) respond(false, null, 'Thiếu id', 422);

    // Điều kiện trạng thái nằm ngay trong UPDATE để không duyệt nhầm lịch vừa bị hủy
    $sql = $action === 'approve'
        ? "UPDATE appointments SET status = 'approved' WHERE id = ? AND status = 'pending'"
        : "UPDATE appointments SET status = 'cancelled' WHERE id = ? AND status IN ('pending','approved')";
    $st = db()->prepare($sql);
    $st->execute([$id]);

    if ($st->rowCount() === 0) {
        $check = db()->prepare('SELECT status FROM appointments WHERE id = ?');
        $check->execute([$id]);
        $current = $check->fetchColumn();
        if ($current === false) respond(false, null, 'Không tìm thấy lịch hẹn', 404);
        respond(false, null, "Không thể thực hiện với lịch đang ở trạng thái $current", 409);
    }
    respond(true, ['id' => $id], $action === 'approve' ? 'Đã duyệt lịch' : 'Đã hủy lịch');
}

respond(false, null, 'Không có chức năng này', 404);
