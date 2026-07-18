<?php
declare(strict_types=1);
require __DIR__ . '/../includes/bootstrap.php';
require __DIR__ . '/../includes/layout.php';
$user = require_login();
$schoolId = (int) ($user['school_id'] ?? 0);

if ($user['role'] === 'system_admin' && !$schoolId) {
    $schools = $pdo->query('SELECT * FROM schools WHERE deleted_at IS NULL ORDER BY id DESC')->fetchAll();
    render_header('Sistem paneli', $user, 'dashboard');
    echo '<div class="card"><h2>Bütün məktəblər</h2><table><thead><tr><th>ID</th><th>Ad</th><th>Rayon</th><th>İl</th><th>Status</th></tr></thead><tbody>';
    foreach ($schools as $s) {
        echo '<tr><td>' . (int) $s['id'] . '</td><td>' . e($s['full_name']) . '</td><td>' . e($s['district']) . '</td><td>' . e($s['academic_year']) . '</td><td>' . ((int)$s['is_active'] ? 'Aktiv' : 'Deaktiv') . '</td></tr>';
    }
    echo '</tbody></table><p class="muted" style="margin-top:12px">Sistem admin məktəb əməliyyatları üçün məktəb admin kimi qeydiyyatdan keçə bilər.</p></div>';
    render_footer();
    exit;
}

if (!$schoolId) {
    flash('error', 'Məktəb təyin olunmayıb.');
    redirect(url('index.php'));
}

$school = $pdo->prepare('SELECT * FROM schools WHERE id = ?');
$school->execute([$schoolId]);
$school = $school->fetch();

$st = $pdo->prepare('SELECT COUNT(*) FROM class_groups WHERE school_id=? AND deleted_at IS NULL'); $st->execute([$schoolId]); $classCount = (int)$st->fetchColumn();
$st = $pdo->prepare('SELECT COUNT(*) FROM teachers WHERE school_id=? AND deleted_at IS NULL'); $st->execute([$schoolId]); $teacherCount = (int)$st->fetchColumn();
$st = $pdo->prepare('SELECT COALESCE(SUM(current_weekly_load),0) FROM teachers WHERE school_id=? AND deleted_at IS NULL'); $st->execute([$schoolId]); $weeklyHours = (float)$st->fetchColumn();
$st = $pdo->prepare('SELECT COUNT(*) FROM teachers WHERE school_id=? AND current_weekly_load > max_weekly_load AND deleted_at IS NULL'); $st->execute([$schoolId]); $overloaded = (int)$st->fetchColumn();
$st = $pdo->prepare('SELECT COUNT(*) FROM notifications WHERE school_id=? AND user_id=? AND is_read=0'); $st->execute([$schoolId, $user['id']]); $unread = (int)$st->fetchColumn();
$avg = $teacherCount ? round($weeklyHours / $teacherCount, 1) : 0;

$classes = $pdo->prepare('SELECT * FROM class_groups WHERE school_id=? AND deleted_at IS NULL ORDER BY grade_level, name LIMIT 6');
$classes->execute([$schoolId]);
$classRows = $classes->fetchAll();

$notes = $pdo->prepare('SELECT * FROM notifications WHERE school_id=? AND user_id=? ORDER BY id DESC LIMIT 5');
$notes->execute([$schoolId, $user['id']]);
$noteRows = $notes->fetchAll();

$logs = $pdo->prepare('SELECT * FROM audit_logs WHERE school_id=? ORDER BY id DESC LIMIT 5');
$logs->execute([$schoolId]);
$logRows = $logs->fetchAll();

render_header('İdarə paneli', $user, 'dashboard');
?>
<div class="card" style="margin-bottom:14px;background:linear-gradient(120deg,#255bd1,#3d7cf0);color:#fff;border:0">
  <h2 style="color:#fff;margin:0 0 6px">Sabahınız xeyir, <?= e($user['full_name']) ?>!</h2>
  <p style="color:#e7eeff"><?= e($school['full_name'] ?? '') ?> · <?= e($school['academic_year'] ?? '') ?> tədris ili</p>
  <div class="actions" style="margin-top:14px">
    <a class="btn btn-light" href="<?= e(url('pages/schedule.php')) ?>">Dərs cədvəlinə keç</a>
    <a class="btn btn-light" href="<?= e(url('pages/teachers.php')) ?>">Müəllim əlavə et</a>
  </div>
</div>

<div class="grid grid-4" style="margin-bottom:14px">
  <div class="card stat"><span>Ümumi sinif</span><strong><?= $classCount ?></strong><span>I–XI və məktəbəhazırlıq</span></div>
  <div class="card stat"><span>Müəllimlər</span><strong><?= $teacherCount ?></strong><span>Orta yük: <?= e((string)$avg) ?> saat</span></div>
  <div class="card stat"><span>Həftəlik dərs saatı</span><strong><?= e((string)$weeklyHours) ?></strong><span>Təyin olunmuş yük</span></div>
  <div class="card stat"><span>Xəbərdarlıq</span><strong><?= $overloaded + $unread ?></strong><span>Artıq yük / oxunmamış</span></div>
</div>

<div class="grid grid-2">
  <div class="card">
    <h3>Siniflər</h3>
    <?php if (!$classRows): ?><p class="muted">Hələ sinif yoxdur. Əvvəlcə sinif və müəllim əlavə edin.</p><?php endif; ?>
    <?php foreach ($classRows as $c): ?>
      <div class="list-item">
        <div><strong><?= e($c['name']) ?></strong><div class="muted"><?= (int)$c['student_count'] ?> şagird · <?= e($c['instruction_language']) ?></div></div>
        <span class="pill"><?= (int)$c['is_preschool'] ? 'Məktəbəhazırlıq' : ((int)$c['grade_level'] . ' sinif') ?></span>
      </div>
    <?php endforeach; ?>
  </div>
  <div class="card">
    <h3>Bildirişlər və son dəyişikliklər</h3>
    <?php foreach ($noteRows as $n): ?>
      <div class="list-item"><div><strong><?= e($n['title']) ?></strong><div class="muted"><?= e($n['body']) ?></div></div><span class="pill <?= e($n['type']) ?>"><?= e($n['type']) ?></span></div>
    <?php endforeach; ?>
    <?php foreach ($logRows as $l): ?>
      <div class="list-item"><div><strong><?= e($l['action']) ?> / <?= e($l['entity']) ?></strong><div class="muted"><?= e($l['created_at']) ?></div></div></div>
    <?php endforeach; ?>
    <?php if (!$noteRows && !$logRows): ?><p class="muted">Hələ bildiriş yoxdur.</p><?php endif; ?>
  </div>
</div>
<?php render_footer(); ?>
