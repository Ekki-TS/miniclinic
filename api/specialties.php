<?php
require_once __DIR__ . '/../includes/helpers.php';
require_admin();

$method = $_SERVER['REQUEST_METHOD'];

/**
 * Đọc dữ liệu đầu vào JSON (hoặc body raw JSON cho PUT/DELETE).
 */
function read_specialty_input(): array
{
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') === 0) {
        return json_input();
    }
    $raw = file_get_contents('php://input');
    if ($raw !== '' && $raw !== false) {
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) {
            return $decoded;
        }
    }
    return $_POST;
}

// 1. LẤY DANH SÁCH HOẶC CHI TIẾT CHUYÊN KHOA
if ($method === 'GET') {
    $id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);
    if ($id) {
        $st = db()->prepare(
            'SELECT s.id, s.name, s.description, COUNT(d.id) AS doctor_count
             FROM specialties s
             LEFT JOIN doctors d ON d.specialty_id = s.id
             WHERE s.id = ?
             GROUP BY s.id, s.name, s.description'
        );
        $st->execute([$id]);
        $row = $st->fetch();
        if (!$row) {
            respond(false, null, 'Không tìm thấy chuyên khoa', 404);
        }
        $row['doctor_count'] = (int) $row['doctor_count'];
        respond(true, $row);
    }

    $st = db()->query(
        'SELECT s.id, s.name, s.description, COUNT(d.id) AS doctor_count
         FROM specialties s
         LEFT JOIN doctors d ON d.specialty_id = s.id
         GROUP BY s.id, s.name, s.description
         ORDER BY s.id ASC'
    );
    $rows = $st->fetchAll();
    foreach ($rows as &$r) {
        $r['doctor_count'] = (int) $r['doctor_count'];
    }
    respond(true, $rows);
}

// 2. THÊM CHUYÊN KHOA
if ($method === 'POST') {
    $in = json_input();
    $name = trim((string) ($in['name'] ?? ''));
    $description = trim((string) ($in['description'] ?? ''));

    if ($name === '' || mb_strlen($name) > 100) {
        respond(false, null, 'Tên chuyên khoa không hợp lệ (1-100 ký tự)', 422);
    }

    $dup = db()->prepare('SELECT 1 FROM specialties WHERE name = ?');
    $dup->execute([$name]);
    if ($dup->fetchColumn()) {
        respond(false, null, 'Tên chuyên khoa đã tồn tại', 409);
    }

    $st = db()->prepare('INSERT INTO specialties (name, description) VALUES (?, ?)');
    $st->execute([$name, $description !== '' ? $description : null]);
    $newId = (int) db()->lastInsertId();

    respond(true, [
        'id' => $newId,
        'name' => $name,
        'description' => $description !== '' ? $description : null,
        'doctor_count' => 0,
    ], 'Thêm chuyên khoa thành công', 201);
}

// 3. CẬP NHẬT CHUYÊN KHOA
if ($method === 'PUT') {
    $in = read_specialty_input();
    $id = filter_var($_GET['id'] ?? $in['id'] ?? null, FILTER_VALIDATE_INT);
    if (!$id) {
        respond(false, null, 'Thiếu id chuyên khoa', 422);
    }

    $check = db()->prepare('SELECT id FROM specialties WHERE id = ?');
    $check->execute([$id]);
    if (!$check->fetchColumn()) {
        respond(false, null, 'Không tìm thấy chuyên khoa', 404);
    }

    $name = trim((string) ($in['name'] ?? ''));
    $description = trim((string) ($in['description'] ?? ''));
    if ($name === '' || mb_strlen($name) > 100) {
        respond(false, null, 'Tên chuyên khoa không hợp lệ (1-100 ký tự)', 422);
    }

    $dup = db()->prepare('SELECT 1 FROM specialties WHERE name = ? AND id <> ?');
    $dup->execute([$name, $id]);
    if ($dup->fetchColumn()) {
        respond(false, null, 'Tên chuyên khoa đã tồn tại', 409);
    }

    $st = db()->prepare('UPDATE specialties SET name = ?, description = ? WHERE id = ?');
    $st->execute([$name, $description !== '' ? $description : null, $id]);

    $get = db()->prepare(
        'SELECT s.id, s.name, s.description, COUNT(d.id) AS doctor_count
         FROM specialties s
         LEFT JOIN doctors d ON d.specialty_id = s.id
         WHERE s.id = ?
         GROUP BY s.id, s.name, s.description'
    );
    $get->execute([$id]);
    $row = $get->fetch();
    $row['doctor_count'] = (int) $row['doctor_count'];

    respond(true, $row, 'Cập nhật chuyên khoa thành công');
}

// 4. XÓA CHUYÊN KHOA
if ($method === 'DELETE') {
    $in = read_specialty_input();
    $id = filter_var($_GET['id'] ?? $in['id'] ?? null, FILTER_VALIDATE_INT);
    if (!$id) {
        respond(false, null, 'Thiếu id chuyên khoa', 422);
    }

    $check = db()->prepare('SELECT id FROM specialties WHERE id = ?');
    $check->execute([$id]);
    if (!$check->fetchColumn()) {
        respond(false, null, 'Không tìm thấy chuyên khoa', 404);
    }

    // Kiểm tra ràng buộc khóa ngoại với bảng doctors
    $inUse = db()->prepare('SELECT COUNT(*) FROM doctors WHERE specialty_id = ?');
    $inUse->execute([$id]);
    $doctorCount = (int) $inUse->fetchColumn();
    if ($doctorCount > 0) {
        respond(false, null, "Không thể xóa chuyên khoa đang có $doctorCount bác sĩ trực thuộc", 409);
    }

    $del = db()->prepare('DELETE FROM specialties WHERE id = ?');
    $del->execute([$id]);

    respond(true, ['id' => $id], 'Xóa chuyên khoa thành công');
}

respond(false, null, 'Sai phương thức', 405);
