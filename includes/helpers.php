<?php
require_once __DIR__ . '/../config/db.php';

ini_set('display_errors', '0');
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();

function respond(bool $ok, $data = null, string $message = '', int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['success' => $ok, 'data' => $data, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

// Lỗi không lường trước: ghi log, không lộ chi tiết ra ngoài
set_exception_handler(function (Throwable $e) {
    error_log((string) $e);
    respond(false, null, 'Lỗi máy chủ', 500);
});

function require_method(string $method): void
{
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        respond(false, null, 'Sai phương thức', 405);
    }
}

// Chỉ nhận JSON: form từ trang web khác không gửi được kiểu này (giảm rủi ro CSRF)
function json_input(): array
{
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) {
        respond(false, null, 'Yêu cầu Content-Type: application/json', 415);
    }
    $data = json_decode(file_get_contents('php://input'), true);
    if (!is_array($data)) {
        respond(false, null, 'JSON không hợp lệ', 400);
    }
    return $data;
}

function require_admin(): void
{
    if (($_SESSION['user']['role'] ?? '') !== 'admin') {
        respond(false, null, 'Bạn chưa đăng nhập', 401);
    }
}
