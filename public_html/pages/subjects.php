<?php
declare(strict_types=1);
require __DIR__ . '/../includes/bootstrap.php';
require __DIR__ . '/../includes/layout.php';
$user = require_login();
$schoolId = (int) $user['school_id'];
if (!$schoolId) redirect(url('pages/dashboard.php'));

if ($_SERVER['REQUEST_METHOD'] === 'POST' && can_edit($user)) {
    verify_csrf();
    if (post('action') === 'add_curriculum') {
        $pdo->prepare('INSERT INTO curriculum_subjects (school_id, academic_year, grade_level, instruction_language, school_type, subject_code, subject_name, weekly_hours, yearly_hours, is_required, is_extracurricular, semester, special_condition, normative_ref, version_no, is_archived, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,0,?)')
            ->execute([
                $schoolId, post('academic_year') ?: '2025–2026', (int)post('grade_level'), post('instruction_language') ?: 'az', post('school_type') ?: 'ümumi təhsil',
                post('subject_code'), post('subject_name'), (float)post('weekly_hours'), (float)post('yearly_hours') ?: ((float)post('weekly_hours')*36),
                post('is_required')?1:1, post('is_extracurricular')?1:0, (int)post('semester'), post('special_condition'), post('normative_ref') ?: '3-29/3-2-522F/2025', now(),
            ]);
        flash('success', 'Tədris planına fənn əlavə olundu.');
    }
    if (post('action') === 'archive') {
        $pdo->prepare('UPDATE curriculum_subjects SET is_archived=1 WHERE id=? AND school_id=?')->execute([(int)post('id'), $schoolId]);
        flash('success', 'Köhnə plan arxivləndi (silinmədi).');
    }
    redirect(url('pages/subjects.php'));
}

$cur = $pdo->prepare('SELECT * FROM curriculum_subjects WHERE school_id=? ORDER BY is_archived, grade_level, subject_name');
$cur->execute([$schoolId]);
$rows = $cur->fetchAll();
$splits = $pdo->query('SELECT * FROM split_rules WHERE is_active=1 ORDER BY subject_code')->fetchAll();
render_header('Fənlər və tədris planı', $user, 'subjects');
?>
<?php if (can_edit($user)): ?>
<div class="card" style="margin-bottom:14px">
  <h3>Tədris planına fənn əlavə et</h3>
  <form method="post" class="form-grid">
    <?= csrf_field() ?><input type="hidden" name="action" value="add_curriculum">
    <div><label>Sinif</label><input type="number" name="grade_level" min="1" max="11" value="5"></div>
    <div><label>Dil</label><input name="instruction_language" value="az"></div>
    <div><label>Fənn kodu</label><input name="subject_code" required placeholder="mathematics"></div>
    <div><label>Fənn adı</label><input name="subject_name" required></div>
    <div><label>Həftəlik saat</label><input type="number" step="0.5" name="weekly_hours" value="2"></div>
    <div><label>İllik saat</label><input type="number" step="0.5" name="yearly_hours"></div>
    <div><label>Yarımil (0=ilboyu)</label><input type="number" name="semester" value="0"></div>
    <div><label>Normativ</label><input name="normative_ref" value="3-29/3-2-522F/2025 / 21.08.2025"></div>
    <div><label><input type="checkbox" name="is_extracurricular" value="1"> Dərsdənkənar</label></div>
    <div class="full"><button class="btn btn-primary">Əlavə et</button></div>
  </form>
</div>
<?php endif; ?>

<div class="grid grid-2">
  <div class="card">
    <h3>Tədris planı (versiyalı)</h3>
    <table>
      <thead><tr><th>Sinif</th><th>Fənn</th><th>Saat</th><th>Status</th><th></th></tr></thead>
      <tbody>
      <?php foreach ($rows as $r): ?>
        <tr>
          <td><?= (int)$r['grade_level'] ?> / <?= e($r['instruction_language']) ?></td>
          <td><strong><?= e($r['subject_name']) ?></strong><div class="muted"><?= e($r['subject_code']) ?> · v<?= (int)$r['version_no'] ?></div></td>
          <td><?= e((string)$r['weekly_hours']) ?></td>
          <td><?= (int)$r['is_archived'] ? '<span class="pill">Arxiv</span>' : ((int)$r['is_extracurricular']?'<span class="pill warn">Dərsdənkənar</span>':'<span class="pill ok">Aktiv</span>') ?></td>
          <td><?php if (can_edit($user) && !(int)$r['is_archived']): ?><form method="post"><?= csrf_field() ?><input type="hidden" name="action" value="archive"><input type="hidden" name="id" value="<?= (int)$r['id'] ?>"><button class="btn btn-light">Arxivlə</button></form><?php endif; ?></td>
        </tr>
      <?php endforeach; ?>
      </tbody>
    </table>
  </div>
  <div class="card">
    <h3>Qrup bölünməsi qaydaları</h3>
    <p class="muted">Qaydalar konfiqurasiya cədvəlində saxlanır, yalnız kodda deyil.</p>
    <table>
      <thead><tr><th>Fənn kodu</th><th>Min şagird</th><th>Sinif</th></tr></thead>
      <tbody>
      <?php foreach ($splits as $s): ?>
        <tr>
          <td><?= e($s['subject_code']) ?></td>
          <td><?= (int)$s['minimum_students'] ?></td>
          <td><?= e(($s['minimum_grade'] ?? '-') . ' – ' . ($s['maximum_grade'] ?? '-')) ?></td>
        </tr>
      <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
<?php render_footer(); ?>
