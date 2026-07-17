<?php
declare(strict_types=1);
require __DIR__ . '/../includes/bootstrap.php';
require __DIR__ . '/../includes/layout.php';
$user = require_login();
$schoolId = (int) $user['school_id'];
if (!$schoolId) redirect(url('pages/dashboard.php'));

$min = (int) (get_setting($pdo, $schoolId, 'extracurricular_min_students', '8') ?: 8);

if ($_SERVER['REQUEST_METHOD'] === 'POST' && can_edit($user)) {
    verify_csrf();
    if (post('action') === 'create') {
        $count = (int) post('participant_count');
        if ($count < $min) {
            flash('warning', "Qrupda ən azı $min nəfər olmalıdır. Məşğələ xəbərdarlıqla saxlanıldı.");
        }
        $pdo->prepare('INSERT INTO extracurricular_activities (school_id, title, leader_teacher_id, weekly_hours, participant_class_ids, participant_count, classroom_id, day_of_week, period_no, notes, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)')
            ->execute([
                $schoolId, post('title'), (int)post('leader_teacher_id') ?: null, (float)post('weekly_hours') ?: 1,
                post('participant_class_ids'), $count, (int)post('classroom_id') ?: null, (int)post('day_of_week') ?: null,
                (int)post('period_no') ?: null, post('notes'), now(), now(),
            ]);
        flash('success', 'Dərsdənkənar məşğələ əlavə olundu.');
    }
    if (post('action') === 'delete') {
        $pdo->prepare('DELETE FROM extracurricular_activities WHERE id=? AND school_id=?')->execute([(int)post('id'), $schoolId]);
        flash('success', 'Məşğələ silindi.');
    }
    redirect(url('pages/extracurricular.php'));
}

$teachers = $pdo->prepare('SELECT id, first_name, last_name FROM teachers WHERE school_id=? AND deleted_at IS NULL');
$teachers->execute([$schoolId]);
$teacherRows = $teachers->fetchAll();
$rooms = $pdo->prepare('SELECT id, name FROM classrooms WHERE school_id=? AND deleted_at IS NULL');
$rooms->execute([$schoolId]);
$roomRows = $rooms->fetchAll();
$rows = $pdo->prepare('SELECT e.*, t.first_name, t.last_name, c.name room_name FROM extracurricular_activities e LEFT JOIN teachers t ON t.id=e.leader_teacher_id LEFT JOIN classrooms c ON c.id=e.classroom_id WHERE e.school_id=? ORDER BY id DESC');
$rows->execute([$schoolId]);
$activities = $rows->fetchAll();
render_header('Dərsdənkənar məşğələlər', $user, 'extra');
?>
<?php if (can_edit($user)): ?>
<div class="card" style="margin-bottom:14px">
  <form method="post" class="form-grid">
    <?= csrf_field() ?><input type="hidden" name="action" value="create">
    <div class="full"><label>Məşğələ adı</label><input name="title" required></div>
    <div><label>Rəhbər müəllim</label><select name="leader_teacher_id"><option value="">—</option><?php foreach ($teacherRows as $t): ?><option value="<?= (int)$t['id'] ?>"><?= e($t['last_name'].' '.$t['first_name']) ?></option><?php endforeach; ?></select></div>
    <div><label>Həftəlik saat</label><input type="number" step="0.5" name="weekly_hours" value="1"></div>
    <div><label>İştirakçı siniflər (məs: 5A,6A)</label><input name="participant_class_ids" placeholder="5A,5B,6A"></div>
    <div><label>İştirakçı sayı</label><input type="number" name="participant_count" value="12"></div>
    <div><label>Kabinet</label><select name="classroom_id"><option value="">—</option><?php foreach ($roomRows as $r): ?><option value="<?= (int)$r['id'] ?>"><?= e($r['name']) ?></option><?php endforeach; ?></select></div>
    <div><label>Gün (1-5)</label><input type="number" min="1" max="5" name="day_of_week" value="3"></div>
    <div><label>Dərs №</label><input type="number" min="1" max="7" name="period_no" value="6"></div>
    <div class="full"><label>Qeyd</label><textarea name="notes" rows="2"></textarea></div>
    <div class="full"><button class="btn btn-primary">Əlavə et</button></div>
  </form>
</div>
<?php endif; ?>
<div class="card">
  <table>
    <thead><tr><th>Məşğələ</th><th>Rəhbər</th><th>Siniflər</th><th>Say</th><th>Vaxt</th><th></th></tr></thead>
    <tbody>
    <?php foreach ($activities as $a): ?>
      <tr>
        <td><strong><?= e($a['title']) ?></strong><?= (int)$a['participant_count'] < $min ? ' <span class="pill warn">Min. saydan az</span>' : '' ?></td>
        <td><?= e(trim(($a['last_name']??'').' '.($a['first_name']??''))) ?></td>
        <td><?= e($a['participant_class_ids']) ?></td>
        <td><?= (int)$a['participant_count'] ?></td>
        <td><?= e(($a['day_of_week']?:'-').' / '.( $a['period_no']?:'-')) ?> · <?= e($a['room_name'] ?? '') ?></td>
        <td><?php if (can_edit($user)): ?><form method="post"><?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= (int)$a['id'] ?>"><button class="btn btn-danger">Sil</button></form><?php endif; ?></td>
      </tr>
    <?php endforeach; ?>
    </tbody>
  </table>
  <p class="muted" style="margin-top:10px"><a class="btn btn-light" target="_blank" href="<?= e(url('pages/extracurricular.php?print=1')) ?>">Çap / PDF</a></p>
</div>
<?php
if (getq('print')) {
    echo '<script>window.print()</script>';
}
render_footer();
?>
