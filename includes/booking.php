<?php
// Hàm đặt lịch dùng chung: API công khai (C) gọi lại, không viết lại
require_once __DIR__ . '/../config/db.php';

class BookingException extends RuntimeException {}

function work_slots(): array
{
    return ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
            '13:30', '14:00', '14:30', '15:00', '15:30', '16:00'];
}

function free_slots(int $doctorId, string $date): array
{
    $st = db()->prepare(
        "SELECT TIME_FORMAT(appt_time, '%H:%i') FROM appointments
         WHERE doctor_id = ? AND appt_date = ? AND status <> 'cancelled'"
    );
    $st->execute([$doctorId, $date]);
    $free = array_diff(work_slots(), $st->fetchAll(PDO::FETCH_COLUMN));

    $now = date('Y-m-d H:i');
    return array_values(array_filter($free, fn($t) => "$date $t" > $now));
}

function create_appointment(int $doctorId, string $name, string $phone, string $date, string $time, string $note = ''): array
{
    $name = trim($name);
    $note = trim($note);
    $d = DateTime::createFromFormat('!Y-m-d', $date);

    if ($name === '' || mb_strlen($name) > 100) throw new BookingException('Họ tên không hợp lệ', 422);
    if (!preg_match('/^0\d{9}$/', $phone))      throw new BookingException('Số điện thoại gồm 10 số, bắt đầu bằng 0', 422);
    if (!$d || $d->format('Y-m-d') !== $date)   throw new BookingException('Ngày không hợp lệ', 422);
    if (!in_array($time, work_slots(), true))   throw new BookingException('Giờ khám không hợp lệ', 422);
    if ("$date $time" <= date('Y-m-d H:i'))     throw new BookingException('Thời gian đã qua', 422);
    if (mb_strlen($note) > 500)                 throw new BookingException('Ghi chú quá dài', 422);

    $st = db()->prepare('SELECT 1 FROM doctors WHERE id = ? AND is_active = 1');
    $st->execute([$doctorId]);
    if (!$st->fetchColumn()) throw new BookingException('Không tìm thấy bác sĩ', 404);

    $code = strtoupper(bin2hex(random_bytes(4)));
    try {
        // Không SELECT rồi mới INSERT: khóa uq_slot tự chặn trùng, kể cả khi 2 người bấm cùng lúc
        $st = db()->prepare(
            'INSERT INTO appointments (code, doctor_id, patient_name, patient_phone, appt_date, appt_time, note)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $st->execute([$code, $doctorId, $name, $phone, $date, $time, $note ?: null]);
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? 0) === 1062 && str_contains($e->getMessage(), 'uq_slot')) {
            throw new BookingException('Khung giờ này đã có người đặt', 409);
        }
        throw $e;
    }
    return ['id' => (int) db()->lastInsertId(), 'code' => $code];
}
