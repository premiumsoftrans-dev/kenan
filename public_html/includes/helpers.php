<?php
declare(strict_types=1);

function e(?string $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function redirect(string $path): never
{
    header('Location: ' . $path);
    exit;
}

function flash(string $type, string $message): void
{
    $_SESSION['flash'] = ['type' => $type, 'message' => $message];
}

function take_flash(): ?array
{
    if (!isset($_SESSION['flash'])) {
        return null;
    }
    $flash = $_SESSION['flash'];
    unset($_SESSION['flash']);
    return $flash;
}

function app_base_path(): string
{
    $script = $_SERVER['SCRIPT_NAME'] ?? '';
    $dir = str_replace('\\', '/', dirname($script));
    if (str_ends_with($dir, '/pages') || str_ends_with($dir, '/api')) {
        $dir = dirname($dir);
    }
    if ($dir === '/' || $dir === '\\' || $dir === '.') {
        return '';
    }
    return rtrim($dir, '/');
}

function url(string $path = ''): string
{
    $base = app_base_path();
    $path = ltrim($path, '/');
    return $base . ($path !== '' ? '/' . $path : '/');
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function csrf_field(): string
{
    return '<input type="hidden" name="csrf" value="' . e(csrf_token()) . '">';
}

function verify_csrf(): void
{
    $token = $_POST['csrf'] ?? '';
    if (!$token || !hash_equals($_SESSION['csrf'] ?? '', $token)) {
        http_response_code(419);
        exit('CSRF yoxlaması uğursuz oldu.');
    }
}

function post(string $key, $default = null)
{
    return $_POST[$key] ?? $default;
}

function getq(string $key, $default = null)
{
    return $_GET[$key] ?? $default;
}

function week_days(): array
{
    return [
        1 => 'Bazar ertəsi',
        2 => 'Çərşənbə axşamı',
        3 => 'Çərşənbə',
        4 => 'Cümə axşamı',
        5 => 'Cümə',
    ];
}

function role_label(string $role): string
{
    return match ($role) {
        'system_admin' => 'Sistem administratoru',
        'school_admin' => 'Məktəb administratoru',
        'editor' => 'Redaktor',
        'viewer' => 'Baxış istifadəçisi',
        default => $role,
    };
}

function json_response(array $data, int $code = 200): never
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function now(): string
{
    return date('Y-m-d H:i:s');
}

function audit(PDO $pdo, ?int $schoolId, int $userId, string $action, string $entity, ?int $entityId = null, ?array $before = null, ?array $after = null, ?string $reason = null): void
{
    $stmt = $pdo->prepare('INSERT INTO audit_logs (school_id, user_id, action, entity, entity_id, before_json, after_json, reason, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $stmt->execute([
        $schoolId,
        $userId,
        $action,
        $entity,
        $entityId,
        $before ? json_encode($before, JSON_UNESCAPED_UNICODE) : null,
        $after ? json_encode($after, JSON_UNESCAPED_UNICODE) : null,
        $reason,
        now(),
    ]);
}

function notify(PDO $pdo, int $schoolId, int $userId, string $title, string $body, string $type = 'info'): void
{
    $stmt = $pdo->prepare('INSERT INTO notifications (school_id, user_id, title, body, type, is_read, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)');
    $stmt->execute([$schoolId, $userId, $title, $body, $type, now()]);
}
