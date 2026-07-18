<?php
declare(strict_types=1);
require __DIR__ . '/../includes/bootstrap.php';
require __DIR__ . '/../includes/layout.php';
$user = require_login();
$schoolId = (int) $user['school_id'];
if (!$schoolId) redirect(url('pages/dashboard.php'));

$teachers = $pdo->prepare('SELECT last_name, first_name, specialty, current_weekly_load, max_weekly_load FROM teachers WHERE school_id=? AND deleted_at IS NULL ORDER BY current_weekly_load DESC');
$teachers->execute([$schoolId]);
$teacherRows = $teachers->fetchAll();

$subjects = $pdo->prepare('SELECT subject_name, SUM(weekly_hours) total FROM curriculum_subjects WHERE school_id=? AND is_archived=0 GROUP BY subject_name ORDER BY total DESC');
$subjects->execute([$schoolId]);
$subjectRows = $subjects->fetchAll();

$classes = $pdo->prepare('SELECT name, grade_level, student_count, instruction_language FROM class_groups WHERE school_id=? AND deleted_at IS NULL');
$classes->execute([$schoolId]);
$classRows = $classes->fetchAll();

$conflicts = [];
foreach ($teacherRows as $t) {
    if ((float)$t['current_weekly_load'] > (float)$t['max_weekly_load']) {
        $conflicts[] = $t['last_name'].' '.$t['first_name'].' normadan artıq yüklənib.';
    }
}

render_header('Hesabatlar', $user, 'reports');
?>
<div class="grid grid-2">
  <div class="card">
    <h3>Müəllim üzrə həftəlik yük</h3>
    <table><thead><tr><th>Müəllim</th><th>Yük</th></tr></thead><tbody>
    <?php foreach ($teacherRows as $t): ?>
      <tr><td><?= e($t['last_name'].' '.$t['first_name']) ?><div class="muted"><?= e($t['specialty']) ?></div></td><td><?= e((string)$t['current_weekly_load']) ?> / <?= e((string)$t['max_weekly_load']) ?></td></tr>
    <?php endforeach; ?>
    </tbody></table>
  </div>
  <div class="card">
    <h3>Fənn üzrə saatlar</h3>
    <table><thead><tr><th>Fənn</th><th>Cəmi həftəlik</th></tr></thead><tbody>
    <?php foreach ($subjectRows as $s): ?>
      <tr><td><?= e($s['subject_name']) ?></td><td><?= e((string)$s['total']) ?></td></tr>
    <?php endforeach; ?>
    </tbody></table>
  </div>
  <div class="card">
    <h3>Siniflər</h3>
    <table><thead><tr><th>Sinif</th><th>Şagird</th><th>Dil</th></tr></thead><tbody>
    <?php foreach ($classRows as $c): ?>
      <tr><td><?= e($c['name']) ?></td><td><?= (int)$c['student_count'] ?></td><td><?= e($c['instruction_language']) ?></td></tr>
    <?php endforeach; ?>
    </tbody></table>
  </div>
  <div class="card">
    <h3>Konflikt / xəbərdarlıq hesabatı</h3>
    <?php if (!$conflicts): ?><p class="muted">Aktiv konflikt yoxdur.</p><?php endif; ?>
    <ul><?php foreach ($conflicts as $c): ?><li><?= e($c) ?></li><?php endforeach; ?></ul>
  </div>
</div>
<?php render_footer(); ?>
