<?php
declare(strict_types=1);

$config = require __DIR__ . '/../config.php';
date_default_timezone_set($config['timezone'] ?? 'Asia/Baku');

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_name($config['session_name'] ?? 'tedrisplan_sess');
    session_start();
}

require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/schema.php';

try {
    $pdo = db_connect($config);
    ensure_schema($pdo, $config);
} catch (Throwable $e) {
    http_response_code(500);
    echo '<!DOCTYPE html><html lang="az"><head><meta charset="utf-8"><title>Xəta</title></head><body style="font-family:sans-serif;padding:40px">';
    echo '<h1>Verilənlər bazası xətası</h1>';
    echo '<p>' . e($e->getMessage()) . '</p>';
    echo '<p><code>public_html/data</code> qovluğunun yazıla bilən olduğundan əmin olun (chmod 755 və ya 775).</p>';
    echo '</body></html>';
    exit;
}
