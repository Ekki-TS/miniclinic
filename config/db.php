<?php
// Mỗi máy có thể ghi đè cấu hình bằng config/db.local.php (không đưa lên Git) hoặc biến môi trường
$cfg = [
    'host' => getenv('DB_HOST') ?: '127.0.0.1',
    'name' => getenv('DB_NAME') ?: 'miniclinic',
    'user' => getenv('DB_USER') ?: 'root',
    'pass' => getenv('DB_PASS') !== false ? getenv('DB_PASS') : ''
];
if (is_file(__DIR__ . '/db.local.php')) {
    $cfg = array_merge($cfg, require __DIR__ . '/db.local.php');
}

date_default_timezone_set('Asia/Ho_Chi_Minh');

function db(): PDO
{
    global $cfg;
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO(
            "mysql:host={$cfg['host']};dbname={$cfg['name']};charset=utf8mb4",
            $cfg['user'],
            $cfg['pass'],
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
        $pdo->exec("SET time_zone = '+07:00'");
    }
    return $pdo;
}
