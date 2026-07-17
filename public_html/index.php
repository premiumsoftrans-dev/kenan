<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';

if (current_user()) {
    redirect(url('pages/dashboard.php'));
}

$error = null;
$mode = getq('mode', 'login');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = post('action');
    try {
        if ($action === 'login') {
            if (!login_user($pdo, (string) post('email'), (string) post('password'))) {
                throw new RuntimeException('E-poçt və ya şifrə yanlışdır.');
            }
            redirect(url('pages/dashboard.php'));
        }
        if ($action === 'register') {
            $password = (string) post('password');
            if (strlen($password) < 8) {
                throw new RuntimeException('Şifrə ən azı 8 simvol olmalıdır.');
            }
            register_school_admin($pdo, [
                'email' => (string) post('email'),
                'password' => $password,
                'full_name' => (string) post('full_name'),
                'school_name' => (string) post('school_name'),
                'school_short' => (string) post('school_short'),
                'district' => (string) post('district'),
                'academic_year' => (string) post('academic_year'),
                'school_type' => (string) post('school_type'),
                'location_type' => (string) post('location_type'),
                'lesson_start' => (string) post('lesson_start'),
            ]);
            login_user($pdo, (string) post('email'), $password);
            flash('success', 'Məktəb hesabı yaradıldı.');
            redirect(url('pages/dashboard.php'));
        }
        if ($action === 'forgot') {
            $token = request_password_reset($pdo, (string) post('email'));
            if ($token) {
                flash('success', 'Bərpa linki hazırdır. Demo rejimində token: ' . $token);
                redirect(url('index.php?mode=reset&token=' . urlencode($token)));
            }
            flash('warning', 'Əgər e-poçt mövcuddursa, bərpa təlimatı göndəriləcək.');
            redirect(url('index.php?mode=forgot'));
        }
        if ($action === 'reset') {
            $ok = reset_password_with_token($pdo, (string) post('token'), (string) post('password'));
            if (!$ok) throw new RuntimeException('Token etibarsızdır və ya müddəti bitib.');
            flash('success', 'Şifrə yeniləndi. Daxil olun.');
            redirect(url('index.php'));
        }
    } catch (Throwable $e) {
        $error = $e->getMessage();
        $mode = $action === 'register' ? 'register' : ($action === 'forgot' ? 'forgot' : ($action === 'reset' ? 'reset' : 'login'));
    }
}
?>
<!DOCTYPE html>
<html lang="az">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>TədrisPlan — Giriş</title>
  <link rel="stylesheet" href="<?= e(url('assets/css/style.css')) ?>">
</head>
<body>
<div class="auth-wrap">
  <div class="auth-card">
    <h1>TədrisPlan</h1>
    <p class="muted">Ümumi təhsil müəssisələri üçün dərs cədvəli platforması</p>
    <?php if ($error): ?><div class="flash error"><?= e($error) ?></div><?php endif; ?>
    <?php $flash = take_flash(); if ($flash): ?><div class="flash <?= e($flash['type']) ?>"><?= e($flash['message']) ?></div><?php endif; ?>

    <?php if ($mode === 'register'): ?>
      <form method="post" class="stack">
        <?= csrf_field() ?><input type="hidden" name="action" value="register">
        <div><label>Ad, soyad</label><input name="full_name" required></div>
        <div><label>E-poçt</label><input type="email" name="email" required></div>
        <div><label>Şifrə</label><input type="password" name="password" minlength="8" required></div>
        <div><label>Məktəbin tam adı</label><input name="school_name" required></div>
        <div><label>Qısa ad</label><input name="school_short"></div>
        <div><label>Rayon / şəhər</label><input name="district"></div>
        <div><label>Tədris ili</label><input name="academic_year" value="2025–2026"></div>
        <div><label>Məktəb tipi</label><select name="school_type"><option>ümumi təhsil</option><option>lisey</option><option>gimnaziya</option></select></div>
        <div><label>Ərazi</label><select name="location_type"><option value="şəhər">şəhər</option><option value="kənd">kənd</option></select></div>
        <div><label>Dərslərin başlama vaxtı</label><input name="lesson_start" value="08:00"></div>
        <button class="btn btn-primary" type="submit">Qeydiyyatdan keç</button>
      </form>
      <div class="auth-links"><a href="?mode=login">Girişə qayıt</a></div>

    <?php elseif ($mode === 'forgot'): ?>
      <form method="post" class="stack">
        <?= csrf_field() ?><input type="hidden" name="action" value="forgot">
        <div><label>E-poçt</label><input type="email" name="email" required></div>
        <button class="btn btn-primary" type="submit">Bərpa linki al</button>
      </form>
      <div class="auth-links"><a href="?mode=login">Girişə qayıt</a></div>

    <?php elseif ($mode === 'reset'): ?>
      <form method="post" class="stack">
        <?= csrf_field() ?><input type="hidden" name="action" value="reset">
        <div><label>Token</label><input name="token" value="<?= e((string) getq('token')) ?>" required></div>
        <div><label>Yeni şifrə</label><input type="password" name="password" minlength="8" required></div>
        <button class="btn btn-primary" type="submit">Şifrəni yenilə</button>
      </form>

    <?php else: ?>
      <form method="post" class="stack">
        <?= csrf_field() ?><input type="hidden" name="action" value="login">
        <div><label>E-poçt</label><input type="email" name="email" value="admin@tedrisplan.az" required></div>
        <div><label>Şifrə</label><input type="password" name="password" value="Admin123!" required></div>
        <button class="btn btn-primary" type="submit">Daxil ol</button>
      </form>
      <div class="auth-links">
        <a href="?mode=register">Məktəb qeydiyyatı</a>
        <a href="?mode=forgot">Şifrəni unutdum</a>
      </div>
      <p class="muted" style="margin-top:16px;font-size:12px">Demo sistem admin: <b>admin@tedrisplan.az</b> / <b>Admin123!</b></p>
    <?php endif; ?>
  </div>
</div>
</body>
</html>
