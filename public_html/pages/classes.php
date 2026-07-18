<?php
declare(strict_types=1);
require __DIR__ . '/../includes/bootstrap.php';
require __DIR__ . '/../includes/layout.php';
require __DIR__ . '/../lib/rules.php';
$user = require_login();
$schoolId = (int) $user['school_id'];
if (!$schoolId) redirect(url('pages/dashboard.php'));

if ($_SERVER['REQUEST_METHOD'] === 'POST' && can_edit($user)) {
    verify_csrf();
    $action = post('action');
    if ($action === 'create') {
        $grade = (int) post('grade_level');
        $letter = strtoupper(trim((string) post('parallel_letter')));
        $isPreschool = post('is_preschool') ? 1 : 0;
        $name = $isPreschool ? (string) post('name') : ($grade . $letter);
        $pdo->prepare('INSERT INTO class_groups (school_id, name, grade_level, parallel_letter, student_count, instruction_language, class_teacher, shift_no, location_rule, is_minority_group, lezgi_enabled, is_preschool, special_status, is_active, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?,?)')
            ->execute([
                $schoolId, $name, $isPreschool ? 0 : $grade, $letter ?: null, (int) post('student_count'), post('instruction_language') ?: 'az',
                post('class_teacher'), (int) post('shift_no') ?: 1, post('location_rule'), post('is_minority_group')?1:0, post('lezgi_enabled')?1:0,
                $isPreschool, post('special_status'), now(), now(),
            ]);
        flash('success', 'Sinif əlavə olundu.');
    }
    if ($action === 'delete') {
        $pdo->prepare('UPDATE class_groups SET deleted_at=?, is_active=0 WHERE id=? AND school_id=?')->execute([now(), (int)post('id'), $schoolId]);
        flash('success', 'Sinif arxivləndi.');
    }
    if ($action === 'import_year') {
        // copy classes as new year draft names remain
        flash('success', 'Siniflər cari ildə saxlanılır. Əvvəlki ildən import üçün CSV/Excel dəstəyi Parametrlərdədir.');
    }
    redirect(url('pages/classes.php'));
}

$rows = $pdo->prepare('SELECT * FROM class_groups WHERE school_id=? AND deleted_at IS NULL ORDER BY is_preschool DESC, grade_level, name');
$rows->execute([$schoolId]);
$classes = $rows->fetchAll();
render_header('Siniflər', $user, 'classes');
?>
<div class="toolbar">
  <div><strong><?= count($classes) ?></strong> aktiv sinif / qrup</div>
</div>
<?php if (can_edit($user)): ?>
<div class="card" style="margin-bottom:14px">
  <h3>Yeni sinif / məktəbəhazırlıq qrupu</h3>
  <form method="post" class="form-grid">
    <?= csrf_field() ?><input type="hidden" name="action" value="create">
    <div><label>Sinif səviyyəsi (1-11)</label><input type="number" min="0" max="11" name="grade_level" value="5"></div>
    <div><label>Paralel hərf</label><input name="parallel_letter" value="A"></div>
    <div><label>Ad (məktəbəhazırlıq üçün)</label><input name="name" placeholder="MH-1"></div>
    <div><label>Şagird sayı</label><input type="number" name="student_count" value="26" min="1"></div>
    <div><label>Tədris dili</label><select name="instruction_language"><option value="az">az</option><option value="ru">ru</option><option value="en">en</option></select></div>
    <div><label>Sinif rəhbəri</label><input name="class_teacher"></div>
    <div><label>Növbə</label><input type="number" name="shift_no" value="1"></div>
    <div><label>Şəhər/kənd qaydası</label><input name="location_rule" value="şəhər"></div>
    <div><label>Xüsusi status</label><input name="special_status" placeholder="fərdi / xüsusi təhsil"></div>
    <div><label><input type="checkbox" name="is_preschool" value="1"> Məktəbəhazırlıq qrupu</label></div>
    <div><label><input type="checkbox" name="is_minority_group" value="1"> Azsaylı xalq qrupu</label></div>
    <div><label><input type="checkbox" name="lezgi_enabled" value="1"> Ləzgi dili</label></div>
    <div class="full"><button class="btn btn-primary" type="submit">Əlavə et</button></div>
  </form>
</div>
<?php endif; ?>

<div class="grid grid-3">
<?php foreach ($classes as $c):
  $splitHint = should_split_class($pdo, $schoolId, (int)$c['student_count'], 'foreign_language', (int)$c['grade_level'], $c['instruction_language']);
?>
  <div class="card">
    <h3><?= e($c['name']) ?></h3>
    <p class="muted"><?= (int)$c['student_count'] ?> şagird · <?= e($c['instruction_language']) ?> · növbə <?= (int)$c['shift_no'] ?></p>
    <p style="margin-top:8px"><?= e($c['class_teacher'] ?: 'Sinif rəhbəri təyin olunmayıb') ?></p>
    <div class="actions" style="margin-top:10px">
      <?php if ($splitHint): ?><span class="pill warn">Qrup bölünməsi ehtimalı</span><?php endif; ?>
      <?php if ((int)$c['is_preschool']): ?><span class="pill">Məktəbəhazırlıq</span><?php endif; ?>
      <?php if (can_edit($user)): ?>
      <form method="post" onsubmit="return confirmAction('Sinifi arxivləmək istəyirsiniz?')">
        <?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= (int)$c['id'] ?>">
        <button class="btn btn-danger" type="submit">Arxivlə</button>
      </form>
      <?php endif; ?>
    </div>
  </div>
<?php endforeach; ?>
</div>
<?php render_footer(); ?>
