<?php
require_once __DIR__ . '/../includes/helpers.php';

$action = $_GET['action'] ?? '';

if ($action === 'login') {
    require_method('POST');
    $in = json_input();
    $username = trim((string) ($in['username'] ?? ''));
    $password = (string) ($in['password'] ?? '');

    $st = db()->prepare('SELECT * FROM users WHERE username = ?');
    $st->execute([$username]);
    $user = $st->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        respond(false, null, 'Sai tên đăng nhập hoặc mật khẩu', 401);
    }
    session_regenerate_id(true);
    $_SESSION['user'] = [
        'id' => $user['id'],
        'username' => $user['username'],
        'full_name' => $user['full_name'],
        'role' => $user['role'],
    ];
    respond(true, $_SESSION['user'], 'Đăng nhập thành công');
}

if ($action === 'me') {
    require_method('GET');
    require_admin();
    respond(true, $_SESSION['user']);
}

if ($action === 'logout') {
    require_method('POST');
    json_input();
    $_SESSION = [];
    session_destroy();
    respond(true, null, 'Đã đăng xuất');
}

respond(false, null, 'Không có chức năng này', 404);
