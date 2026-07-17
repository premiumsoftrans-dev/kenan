<?php
declare(strict_types=1);

function current_user(): ?array
{
    return $_SESSION['user'] ?? null;
}

function require_login(): array
{
    $user = current_user();
    if (!$user) {
        redirect(url('index.php'));
    }
    return $user;
}

function require_role(array $roles): array
{
    $user = require_login();
    if (!in_array($user['role'], $roles, true)) {
        http_response_code(403);
        exit('Bu əməliyyat üçün icazəniz yoxdur.');
    }
    return $user;
}

function can_edit(array $user): bool
{
    return in_array($user['role'], ['system_admin', 'school_admin', 'editor'], true);
}

function can_manage_school(array $user): bool
{
    return in_array($user['role'], ['system_admin', 'school_admin'], true);
}

function login_user(PDO $pdo, string $email, string $password): bool
{
    $stmt = $pdo->prepare('SELECT * FROM users WHERE email = ? AND deleted_at IS NULL LIMIT 1');
    $stmt->execute([mb_strtolower(trim($email))]);
    $user = $stmt->fetch();
    if (!$user || !password_verify($password, $user['password_hash'])) {
        return false;
    }
    if (!(int) $user['is_active']) {
        return false;
    }

    $_SESSION['user'] = [
        'id' => (int) $user['id'],
        'email' => $user['email'],
        'full_name' => $user['full_name'],
        'role' => $user['role'],
        'school_id' => $user['school_id'] !== null ? (int) $user['school_id'] : null,
    ];

    $pdo->prepare('UPDATE users SET last_login_at = ? WHERE id = ?')->execute([now(), $user['id']]);
    return true;
}

function logout_user(): void
{
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'], (bool) $p['secure'], (bool) $p['httponly']);
    }
    session_destroy();
}

function register_school_admin(PDO $pdo, array $data): array
{
    $email = mb_strtolower(trim($data['email']));
    $exists = $pdo->prepare('SELECT id FROM users WHERE email = ?');
    $exists->execute([$email]);
    if ($exists->fetch()) {
        throw new RuntimeException('Bu e-poçt artıq qeydiyyatdan keçib.');
    }

    $pdo->beginTransaction();
    try {
        $schoolStmt = $pdo->prepare('INSERT INTO schools (full_name, short_name, district, academic_year, school_type, location_type, shift_count, lesson_start, instruction_languages, mine_risk_area, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, 0, 1, ?, ?)');
        $schoolStmt->execute([
            $data['school_name'],
            $data['school_short'] ?: $data['school_name'],
            $data['district'] ?: null,
            $data['academic_year'] ?: '2025–2026',
            $data['school_type'] ?: 'ümumi təhsil',
            $data['location_type'] ?: 'şəhər',
            $data['lesson_start'] ?: '08:00',
            'az',
            now(),
            now(),
        ]);
        $schoolId = (int) $pdo->lastInsertId();

        $userStmt = $pdo->prepare('INSERT INTO users (school_id, email, password_hash, full_name, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?)');
        $userStmt->execute([
            $schoolId,
            $email,
            password_hash($data['password'], PASSWORD_DEFAULT),
            $data['full_name'],
            'school_admin',
            now(),
            now(),
        ]);
        $userId = (int) $pdo->lastInsertId();

        $pdo->prepare('UPDATE schools SET created_by = ?, updated_by = ? WHERE id = ?')->execute([$userId, $userId, $schoolId]);
        seed_school_defaults($pdo, $schoolId);
        $pdo->commit();

        return ['user_id' => $userId, 'school_id' => $schoolId];
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
}

function request_password_reset(PDO $pdo, string $email): ?string
{
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? AND deleted_at IS NULL');
    $stmt->execute([mb_strtolower(trim($email))]);
    $user = $stmt->fetch();
    if (!$user) {
        return null;
    }
    $token = bin2hex(random_bytes(24));
    $pdo->prepare('UPDATE users SET reset_token = ?, reset_expires_at = ? WHERE id = ?')->execute([
        $token,
        date('Y-m-d H:i:s', time() + 3600),
        $user['id'],
    ]);
    return $token;
}

function reset_password_with_token(PDO $pdo, string $token, string $password): bool
{
    $stmt = $pdo->prepare('SELECT id FROM users WHERE reset_token = ? AND reset_expires_at >= ? AND deleted_at IS NULL');
    $stmt->execute([$token, now()]);
    $user = $stmt->fetch();
    if (!$user) {
        return false;
    }
    $pdo->prepare('UPDATE users SET password_hash = ?, reset_token = NULL, reset_expires_at = NULL, updated_at = ? WHERE id = ?')->execute([
        password_hash($password, PASSWORD_DEFAULT),
        now(),
        $user['id'],
    ]);
    return true;
}
