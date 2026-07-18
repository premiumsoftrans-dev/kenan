<?php
declare(strict_types=1);
require __DIR__ . '/../includes/bootstrap.php';
require __DIR__ . '/../includes/layout.php';
$user = require_login();
$schoolId = (int) $user['school_id'];
if (!$schoolId) redirect(url('pages/dashboard.php'));

if ($_SERVER['REQUEST_METHOD'] === 'POST' && can_edit($user)) {
    verify_csrf();
    $action = post('action');
    if ($action === 'create') {
        $pdo->prepare('INSERT INTO teachers (school_id, first_name, last_name, patronymic, email, phone, specialty, max_weekly_load, work_days, substitute_subjects, preferred_classes, consecutive_limit, max_daily_lessons, employment_type, notes, is_active, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?,?)')
            ->execute([
                $schoolId, post('first_name'), post('last_name'), post('patronymic'), post('email'), post('phone'), post('specialty'),
                (float) post('max_weekly_load') ?: 24, post('work_days') ?: '1,2,3,4,5', post('substitute_subjects'), post('preferred_classes'),
                (int) post('consecutive_limit') ?: 4, (int) post('max_daily_lessons') ?: 6, post('employment_type') ?: 'əsas', post('notes'), now(), now(),
            ]);
        $tid = (int) $pdo->lastInsertId();
        $codes = array_filter(array_map('trim', explode(',', (string) post('subject_codes'))));
        $ins = $pdo->prepare('INSERT INTO teacher_subjects (teacher_id, subject_code) VALUES (?, ?)');
        foreach ($codes as $code) $ins->execute([$tid, $code]);
        // default availability matrix Mon-Fri periods 1-7 available
        $av = $pdo->prepare('INSERT INTO teacher_availability (teacher_id, day_of_week, period_no, is_available) VALUES (?,?,?,1)');
        foreach (range(1,5) as $d) foreach (range(1,7) as $p) $av->execute([$tid, $d, $p]);
        flash('success', 'Müəllim əlavə olundu.');
    }
    if ($action === 'delete') {
        $pdo->prepare('UPDATE teachers SET deleted_at=?, is_active=0 WHERE id=? AND school_id=?')->execute([now(), (int)post('id'), $schoolId]);
        flash('success', 'Müəllim deaktiv edildi.');
    }
    redirect(url('pages/teachers.php'));
}

$rows = $pdo->prepare('SELECT * FROM teachers WHERE school_id=? AND deleted_at IS NULL ORDER BY last_name, first_name');
$rows->execute([$schoolId]);
$teachers = $rows->fetchAll();
render_header('Müəllimlər', $user, 'teachers');
?>
<?php if (can_edit($user)): ?>
<div class="card" style="margin-bottom:14px">
  <h3>Müəllim əlavə et</h3>
  <form method="post" class="form-grid">
    <?= csrf_field() ?><input type="hidden" name="action" value="create">
    <div><label>Ad</label><input name="first_name" required></div>
    <div><label>Soyad</label><input name="last_name" required></div>
    <div><label>Ata adı</label><input name="patronymic"></div>
    <div><label>İxtisas</label><input name="specialty"></div>
    <div><label>E-poçt</label><input name="email"></div>
    <div><label>Telefon</label><input name="phone"></div>
    <div class="full"><label>Fənn kodları (vergüllə)</label><input name="subject_codes" placeholder="mathematics,azerbaijani_language,foreign_language" required></div>
    <div><label>Maks. həftəlik yük</label><input type="number" name="max_weekly_load" value="24"></div>
    <div><label>İş günləri</label><input name="work_days" value="1,2,3,4,5"></div>
    <div><label>Ardıcıl dərs limiti</label><input type="number" name="consecutive_limit" value="4"></div>
    <div><label>Gündəlik maks. dərs</label><input type="number" name="max_daily_lessons" value="6"></div>
    <div><label>Əvəz fənləri</label><input name="substitute_subjects"></div>
    <div><label>Üstünlük verilən siniflər</label><input name="preferred_classes"></div>
    <div><label>İş yeri statusu</label><select name="employment_type"><option>əsas</option><option>əlavə</option></select></div>
    <div class="full"><label>Qeyd</label><textarea name="notes" rows="2"></textarea></div>
    <div class="full"><button class="btn btn-primary" type="submit">Əlavə et</button></div>
  </form>
</div>
<?php endif; ?>

<div class="card">
  <table>
    <thead><tr><th>Müəllim</th><th>İxtisas</th><th>Yük</th><th>Status</th><th></th></tr></thead>
    <tbody>
    <?php foreach ($teachers as $t):
      $over = (float)$t['current_weekly_load'] > (float)$t['max_weekly_load'];
    ?>
      <tr>
        <td><strong><?= e($t['last_name'].' '.$t['first_name'].' '.$t['patronymic']) ?></strong><div class="muted"><?= e($t['employment_type']) ?></div></td>
        <td><?= e($t['specialty']) ?></td>
        <td><?= e((string)$t['current_weekly_load']) ?> / <?= e((string)$t['max_weekly_load']) ?>
          <div class="progress" style="margin-top:6px"><span style="width:<?= min(100, ((float)$t['max_weekly_load']? (float)$t['current_weekly_load']/(float)$t['max_weekly_load']*100:0)) ?>%"></span></div>
        </td>
        <td><?= $over ? '<span class="pill err">Artıq yük</span>' : '<span class="pill ok">Aktiv</span>' ?></td>
        <td>
          <?php if (can_edit($user)): ?>
          <form method="post"><?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= (int)$t['id'] ?>"><button class="btn btn-danger" type="submit">Deaktiv</button></form>
          <?php endif; ?>
        </td>
      </tr>
    <?php endforeach; ?>
    </tbody>
  </table>
</div>
<?php render_footer(); ?>
