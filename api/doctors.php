<?php
require_once __DIR__ . '/../includes/helpers.php';
require_admin();

const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2MB
const ALLOWED_MIME_EXT = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
];

/**
 * Đọc dữ liệu đầu vào từ JSON hoặc form-data (POST/multipart).
 */
function read_doctor_input(): array
{
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($contentType, 'application/json') === 0) {
        return json_input();
    }
    if (!empty($_POST)) {
        return $_POST;
    }
    $raw = file_get_contents('php://input');
    if ($raw !== '' && $raw !== false) {
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) {
            return $decoded;
        }
    }
    return [];
}

/**
 * Kiểm tra và lưu ảnh bác sĩ vào thư mục uploads/doctors.
 * Trả về đường dẫn tương đối để lưu vào database, hoặc null nếu không có file upload.
 */
function handle_photo_upload(): ?string
{
    if (!isset($_FILES['photo']) || $_FILES['photo']['error'] === UPLOAD_ERR_NO_FILE) {
        return null;
    }

    $file = $_FILES['photo'];
    if ($file['error'] !== UPLOAD_ERR_OK) {
        if ($file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE) {
            respond(false, null, 'Dung lượng ảnh vượt quá giới hạn cho phép (tối đa 2MB)', 422);
        }
        respond(false, null, 'Tải ảnh lên thất bại', 400);
    }

    if ($file['size'] <= 0 || $file['size'] > MAX_PHOTO_SIZE) {
        respond(false, null, 'Dung lượng ảnh phải nhỏ hơn hoặc bằng 2MB', 422);
    }

    // Kiểm tra MIME type thực tế của file, không tin vào tên file hoặc header client gửi
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);
    if (!isset(ALLOWED_MIME_EXT[$mime])) {
        respond(false, null, 'Chỉ chấp nhận file ảnh JPG, JPEG, PNG hoặc WEBP', 422);
    }

    // Kiểm tra thêm bằng getimagesize để chắc chắn là ảnh hợp lệ
    if (@getimagesize($file['tmp_name']) === false) {
        respond(false, null, 'File tải lên không phải là ảnh hợp lệ', 422);
    }

    $uploadDir = __DIR__ . '/../uploads/doctors';
    if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true)) {
        respond(false, null, 'Không thể tạo thư mục lưu ảnh', 500);
    }

    $ext = ALLOWED_MIME_EXT[$mime];
    $filename = 'doc_' . bin2hex(random_bytes(8)) . '.' . $ext;
    $destPath = $uploadDir . '/' . $filename;

    if (!move_uploaded_file($file['tmp_name'], $destPath)) {
        respond(false, null, 'Không thể lưu file ảnh', 500);
    }

    return 'uploads/doctors/' . $filename;
}

/**
 * Xóa file ảnh cũ một cách an toàn nếu không còn bác sĩ nào khác sử dụng.
 */
function delete_unused_photo(?string $photoPath, int $excludeDoctorId = 0): void
{
    if (!$photoPath) {
        return;
    }
    // Chỉ cho phép xóa file nằm trong uploads/doctors/
    if (strpos($photoPath, 'uploads/doctors/') !== 0 || str_contains($photoPath, '..')) {
        return;
    }

    $st = db()->prepare('SELECT COUNT(*) FROM doctors WHERE photo = ? AND id <> ?');
    $st->execute([$photoPath, $excludeDoctorId]);
    if ((int) $st->fetchColumn() > 0) {
        return;
    }

    $fullPath = __DIR__ . '/../' . $photoPath;
    if (is_file($fullPath)) {
        @unlink($fullPath);
    }
}

/**
 * Kiểm tra dữ liệu đầu vào khi thêm/sửa bác sĩ.
 */
function validate_doctor_data(array $in, bool $isUpdate = false): array
{
    $fullName = trim((string) ($in['full_name'] ?? ''));
    $specialtyId = filter_var($in['specialty_id'] ?? null, FILTER_VALIDATE_INT);
    $phone = trim((string) ($in['phone'] ?? ''));
    $description = trim((string) ($in['description'] ?? ''));
    $isActive = isset($in['is_active']) ? (int) (bool) filter_var($in['is_active'], FILTER_VALIDATE_INT, ['options' => ['default' => 0]]) : 1;

    if ($fullName === '' || mb_strlen($fullName) > 100) {
        respond(false, null, 'Họ tên bác sĩ không hợp lệ (1-100 ký tự)', 422);
    }
    if (!$specialtyId || $specialtyId <= 0) {
        respond(false, null, 'Vui lòng chọn chuyên khoa hợp lệ', 422);
    }
    if ($phone !== '' && !preg_match('/^0\d{9,10}$/', $phone)) {
        respond(false, null, 'Số điện thoại phải bắt đầu bằng 0 và gồm 10-11 chữ số', 422);
    }

    // Kiểm tra chuyên khoa có tồn tại trong DB
    $st = db()->prepare('SELECT 1 FROM specialties WHERE id = ?');
    $st->execute([$specialtyId]);
    if (!$st->fetchColumn()) {
        respond(false, null, 'Chuyên khoa không tồn tại', 422);
    }

    // Nếu client gửi is_active dạng string '0' hoặc 'false'
    if (isset($in['is_active']) && ($in['is_active'] === '0' || $in['is_active'] === 0 || $in['is_active'] === false || $in['is_active'] === 'false')) {
        $isActive = 0;
    }

    return [
        'full_name' => $fullName,
        'specialty_id' => $specialtyId,
        'phone' => $phone !== '' ? $phone : null,
        'description' => $description !== '' ? $description : null,
        'is_active' => $isActive,
    ];
}

$method = $_SERVER['REQUEST_METHOD'];
// Hỗ trợ giả lập PUT qua POST (_method=PUT) khi gửi FormData có file ảnh
if ($method === 'POST' && strtoupper((string) ($_POST['_method'] ?? $_GET['action'] ?? '')) === 'PUT') {
    $method = 'PUT';
} elseif ($method === 'POST' && ($_GET['action'] ?? '') === 'update') {
    $method = 'PUT';
}

// 1. LẤY DANH SÁCH HOẶC CHI TIẾT BÁC SĨ
if ($method === 'GET') {
    $id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);
    if ($id) {
        $st = db()->prepare(
            'SELECT d.id, d.specialty_id, s.name AS specialty_name, d.full_name,
                    d.phone, d.photo, d.description, d.is_active, d.created_at
             FROM doctors d
             JOIN specialties s ON s.id = d.specialty_id
             WHERE d.id = ?'
        );
        $st->execute([$id]);
        $doctor = $st->fetch();
        if (!$doctor) {
            respond(false, null, 'Không tìm thấy bác sĩ', 404);
        }
        respond(true, $doctor);
    }

    $where = [];
    $params = [];

    $specialtyId = filter_var($_GET['specialty_id'] ?? null, FILTER_VALIDATE_INT);
    if ($specialtyId) {
        $where[] = 'd.specialty_id = ?';
        $params[] = $specialtyId;
    }

    if (isset($_GET['is_active']) && $_GET['is_active'] !== '') {
        $where[] = 'd.is_active = ?';
        $params[] = (int) $_GET['is_active'] ? 1 : 0;
    }

    $q = trim((string) ($_GET['q'] ?? ''));
    if ($q !== '') {
        $where[] = '(d.full_name LIKE ? OR d.phone LIKE ?)';
        $params[] = '%' . $q . '%';
        $params[] = '%' . $q . '%';
    }

    $sql = 'SELECT d.id, d.specialty_id, s.name AS specialty_name, d.full_name,
                   d.phone, d.photo, d.description, d.is_active, d.created_at
            FROM doctors d
            JOIN specialties s ON s.id = d.specialty_id'
         . ($where ? ' WHERE ' . implode(' AND ', $where) : '')
         . ' ORDER BY d.id DESC';

    $st = db()->prepare($sql);
    $st->execute($params);
    respond(true, $st->fetchAll());
}

// 2. THÊM BÁC SĨ MỚI
if ($method === 'POST') {
    $in = read_doctor_input();
    $data = validate_doctor_data($in);
    $photoPath = handle_photo_upload();

    $st = db()->prepare(
        'INSERT INTO doctors (specialty_id, full_name, phone, photo, description, is_active)
         VALUES (?, ?, ?, ?, ?, ?)'
    );
    $st->execute([
        $data['specialty_id'],
        $data['full_name'],
        $data['phone'],
        $photoPath,
        $data['description'],
        $data['is_active'],
    ]);

    $newId = (int) db()->lastInsertId();
    $st = db()->prepare(
        'SELECT d.id, d.specialty_id, s.name AS specialty_name, d.full_name,
                d.phone, d.photo, d.description, d.is_active, d.created_at
         FROM doctors d
         JOIN specialties s ON s.id = d.specialty_id
         WHERE d.id = ?'
    );
    $st->execute([$newId]);
    respond(true, $st->fetch(), 'Thêm bác sĩ thành công', 201);
}

// 3. CẬP NHẬT BÁC SĨ
if ($method === 'PUT') {
    $in = read_doctor_input();
    $id = filter_var($_GET['id'] ?? $in['id'] ?? null, FILTER_VALIDATE_INT);
    if (!$id) {
        respond(false, null, 'Thiếu id bác sĩ', 422);
    }

    $st = db()->prepare('SELECT id, photo FROM doctors WHERE id = ?');
    $st->execute([$id]);
    $existing = $st->fetch();
    if (!$existing) {
        respond(false, null, 'Không tìm thấy bác sĩ', 404);
    }

    $data = validate_doctor_data($in, true);
    $newPhoto = handle_photo_upload();
    $photoToSave = $newPhoto ?? $existing['photo'];

    $st = db()->prepare(
        'UPDATE doctors
         SET specialty_id = ?, full_name = ?, phone = ?, photo = ?, description = ?, is_active = ?
         WHERE id = ?'
    );
    $st->execute([
        $data['specialty_id'],
        $data['full_name'],
        $data['phone'],
        $photoToSave,
        $data['description'],
        $data['is_active'],
        $id,
    ]);

    // Nếu có ảnh mới thì xóa ảnh cũ (nếu không còn bác sĩ khác dùng)
    if ($newPhoto !== null && $existing['photo'] && $existing['photo'] !== $newPhoto) {
        delete_unused_photo($existing['photo'], $id);
    }

    $st = db()->prepare(
        'SELECT d.id, d.specialty_id, s.name AS specialty_name, d.full_name,
                d.phone, d.photo, d.description, d.is_active, d.created_at
         FROM doctors d
         JOIN specialties s ON s.id = d.specialty_id
         WHERE d.id = ?'
    );
    $st->execute([$id]);
    respond(true, $st->fetch(), 'Cập nhật bác sĩ thành công');
}

// 4. XÓA BÁC SĨ
if ($method === 'DELETE') {
    $in = read_doctor_input();
    $id = filter_var($_GET['id'] ?? $in['id'] ?? null, FILTER_VALIDATE_INT);
    if (!$id) {
        respond(false, null, 'Thiếu id bác sĩ', 422);
    }

    $st = db()->prepare('SELECT id, photo FROM doctors WHERE id = ?');
    $st->execute([$id]);
    $existing = $st->fetch();
    if (!$existing) {
        respond(false, null, 'Không tìm thấy bác sĩ', 404);
    }

    // Kiểm tra ràng buộc khóa ngoại với bảng appointments
    $check = db()->prepare('SELECT COUNT(*) FROM appointments WHERE doctor_id = ?');
    $check->execute([$id]);
    if ((int) $check->fetchColumn() > 0) {
        respond(false, null, 'Không thể xóa bác sĩ đang có lịch hẹn. Hãy chuyển sang trạng thái ngưng hoạt động.', 409);
    }

    $del = db()->prepare('DELETE FROM doctors WHERE id = ?');
    $del->execute([$id]);

    delete_unused_photo($existing['photo'], $id);
    respond(true, ['id' => $id], 'Xóa bác sĩ thành công');
}

respond(false, null, 'Sai phương thức', 405);
