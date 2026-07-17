<?php
declare(strict_types=1);
require __DIR__ . '/../includes/bootstrap.php';
require __DIR__ . '/../includes/layout.php';
require __DIR__ . '/../lib/scheduler.php';
require __DIR__ . '/../lib/export.php';

$user = require_login();
$schoolId = (int) $user['school_id'];
if (!$schoolId) redirect(url('pages/dashboard.php'));
$config = require __DIR__ . '/../config.php';

$classId = (int) (getq('class_id') ?: 0);
$scheduleId = (int) (getq('schedule_id') ?: 0);

if ($_SERVER['REQUEST_METHOD'] === 'POST' && can_edit($user)) {
    verify_csrf();
    $action = post('action');

    if ($action === 'generate') {
        $result = generate_schedule($pdo, $schoolId, (int) $user['id']);
        flash($result['ok'] ? ($result['result_type'] === 'tam' ? 'success' : 'warning') : 'error', $result['message']);
        redirect(url('pages/schedule.php?schedule_id=' . (int)($result['schedule_id'] ?? 0)));
    }

    if ($action === 'approve' && can_manage_school($user)) {
        $sid = (int) post('schedule_id');
        $pdo->prepare('UPDATE schedules SET status=?, approved_at=?, updated_at=? WHERE id=? AND school_id=?')
            ->execute(['təsdiqlənib', now(), now(), $sid, $schoolId]);
        notify($pdo, $schoolId, (int)$user['id'], 'Cədvəl təsdiqləndi', 'Cədvəl #' . $sid . ' təsdiqləndi.', 'success');
        audit($pdo, $schoolId, (int)$user['id'], 'approve', 'schedule', $sid);
        flash('success', 'Cədvəl təsdiqləndi.');
        redirect(url('pages/schedule.php?schedule_id=' . $sid));
    }

    if ($action === 'move') {
        $entryId = (int) post('entry_id');
        $day = (int) post('day_of_week');
        $period = (int) post('period_no');
        $st = $pdo->prepare('SELECT se.* FROM schedule_entries se JOIN schedules s ON s.id=se.schedule_id WHERE se.id=? AND s.school_id=?');
        $st->execute([$entryId, $schoolId]);
        $entry = $st->fetch();
        if ($entry && !(int)$entry['is_locked']) {
            $candidate = $entry;
            $candidate['day_of_week'] = $day;
            $candidate['period_no'] = $period;
            $conflicts = detect_entry_conflicts($pdo, $schoolId, $candidate, $entryId);
            if ($conflicts) {
                flash('error', implode(' ', $conflicts));
            } else {
                $before = $entry;
                $pdo->prepare('UPDATE schedule_entries SET day_of_week=?, period_no=?, updated_at=? WHERE id=?')->execute([$day, $period, now(), $entryId]);
                audit($pdo, $schoolId, (int)$user['id'], 'move', 'schedule_entry', $entryId, $before, $candidate, post('reason'));
                flash('success', 'Dərs yeri dəyişdirildi.');
            }
        }
        redirect(url('pages/schedule.php?class_id=' . (int)$entry['class_id'] . '&schedule_id=' . (int)$entry['schedule_id']));
    }

    if ($action === 'lock') {
        $entryId = (int) post('entry_id');
        $pdo->prepare('UPDATE schedule_entries SET is_locked = CASE WHEN is_locked=1 THEN 0 ELSE 1 END WHERE id=?')->execute([$entryId]);
        flash('success', 'Kilid statusu dəyişdirildi.');
        redirect(url('pages/schedule.php?schedule_id=' . (int)post('schedule_id') . '&class_id=' . (int)post('class_id')));
    }

    if ($action === 'swap') {
        $a = (int) post('entry_a');
        $b = (int) post('entry_b');
        $ea = $pdo->prepare('SELECT * FROM schedule_entries WHERE id=?');
        $ea->execute([$a]); $A = $ea->fetch();
        $eb = $pdo->prepare('SELECT * FROM schedule_entries WHERE id=?');
        $eb->execute([$b]); $B = $eb->fetch();
        if ($A && $B && !(int)$A['is_locked'] && !(int)$B['is_locked']) {
            $candA = $A; $candA['day_of_week']=$B['day_of_week']; $candA['period_no']=$B['period_no'];
            $candB = $B; $candB['day_of_week']=$A['day_of_week']; $candB['period_no']=$A['period_no'];
            $c1 = detect_entry_conflicts($pdo, $schoolId, $candA, $a);
            $c2 = detect_entry_conflicts($pdo, $schoolId, $candB, $b);
            // temporarily ignore mutual conflict by swapping carefully - check other entries only already handled via ignore id
            if ($c1 || $c2) {
                flash('error', implode(' ', array_merge($c1, $c2)) ?: 'Konflikt var.');
            } else {
                $pdo->prepare('UPDATE schedule_entries SET day_of_week=?, period_no=?, updated_at=? WHERE id=?')->execute([$B['day_of_week'], $B['period_no'], now(), $a]);
                $pdo->prepare('UPDATE schedule_entries SET day_of_week=?, period_no=?, updated_at=? WHERE id=?')->execute([$A['day_of_week'], $A['period_no'], now(), $b]);
                flash('success', 'İki dərs yerləri dəyişdirildi.');
            }
        }
        redirect(url('pages/schedule.php?schedule_id=' . (int)post('schedule_id') . '&class_id=' . (int)post('class_id')));
    }
}

// export endpoints
if (getq('export') === 'html' || getq('export') === 'word' || getq('export') === 'pdf') {
    if (!$classId) {
        flash('error', 'İxrac üçün sinif seçin.');
        redirect(url('pages/schedule.php'));
    }
    $html = export_schedule_html($pdo, $config, $schoolId, $classId, $scheduleId ?: null);
    if (getq('export') === 'word') {
        export_schedule_docx_like($html, 'ders-cedveli-' . $classId . '.doc');
    }
    header('Content-Type: text/html; charset=utf-8');
    echo $html;
    exit;
}

$classes = $pdo->prepare('SELECT * FROM class_groups WHERE school_id=? AND deleted_at IS NULL ORDER BY grade_level, name');
$classes->execute([$schoolId]);
$classRows = $classes->fetchAll();
if (!$classId && $classRows) $classId = (int)$classRows[0]['id'];

$schedules = $pdo->prepare('SELECT * FROM schedules WHERE school_id=? ORDER BY id DESC LIMIT 20');
$schedules->execute([$schoolId]);
$scheduleRows = $schedules->fetchAll();
if (!$scheduleId && $scheduleRows) $scheduleId = (int)$scheduleRows[0]['id'];

$slots = $pdo->prepare('SELECT * FROM time_slots WHERE school_id=? ORDER BY period_no');
$slots->execute([$schoolId]);
$timeSlots = $slots->fetchAll();

$entries = [];
if ($scheduleId && $classId) {
    $st = $pdo->prepare('SELECT se.*, t.first_name, t.last_name, c.name AS room_name FROM schedule_entries se LEFT JOIN teachers t ON t.id=se.teacher_id LEFT JOIN classrooms c ON c.id=se.classroom_id WHERE se.schedule_id=? AND se.class_id=?');
    $st->execute([$scheduleId, $classId]);
    foreach ($st->fetchAll() as $row) {
        $entries[$row['period_no'] . '-' . $row['day_of_week']][] = $row;
    }
}

$currentSchedule = null;
foreach ($scheduleRows as $s) if ((int)$s['id'] === $scheduleId) $currentSchedule = $s;

render_header('Dərs cədvəli', $user, 'schedule');
$days = week_days();
?>
<div class="toolbar">
  <form method="get" class="actions">
    <select name="class_id" onchange="this.form.submit()">
      <?php foreach ($classRows as $c): ?>
        <option value="<?= (int)$c['id'] ?>" <?= $classId===(int)$c['id']?'selected':'' ?>><?= e($c['name']) ?></option>
      <?php endforeach; ?>
    </select>
    <select name="schedule_id" onchange="this.form.submit()">
      <?php foreach ($scheduleRows as $s): ?>
        <option value="<?= (int)$s['id'] ?>" <?= $scheduleId===(int)$s['id']?'selected':'' ?>><?= e('#'.$s['id'].' · '.$s['status'].' · '.$s['created_at']) ?></option>
      <?php endforeach; ?>
    </select>
  </form>
  <div class="actions">
    <?php if ($classId): ?>
      <a class="btn btn-light" target="_blank" href="?class_id=<?= $classId ?>&schedule_id=<?= $scheduleId ?>&export=pdf">PDF / Çap</a>
      <a class="btn btn-light" href="?class_id=<?= $classId ?>&schedule_id=<?= $scheduleId ?>&export=word">Word</a>
    <?php endif; ?>
    <?php if (can_edit($user)): ?>
      <form method="post"><?= csrf_field() ?><input type="hidden" name="action" value="generate"><button class="btn btn-primary" type="submit">Avtomatik generasiya</button></form>
    <?php endif; ?>
    <?php if ($currentSchedule && can_manage_school($user) && $currentSchedule['status'] !== 'təsdiqlənib'): ?>
      <form method="post"><?= csrf_field() ?><input type="hidden" name="action" value="approve"><input type="hidden" name="schedule_id" value="<?= $scheduleId ?>"><button class="btn btn-light" type="submit">Təsdiqlə</button></form>
    <?php endif; ?>
  </div>
</div>

<?php if ($currentSchedule): ?>
<div class="card" style="margin-bottom:14px">
  Status: <span class="pill"><?= e($currentSchedule['status']) ?></span>
  · <?= e($currentSchedule['academic_year']) ?>
  · <?= e($currentSchedule['title']) ?>
</div>
<?php endif; ?>

<?php if (!$classRows): ?>
  <div class="card"><p>Əvvəlcə sinif və müəllim əlavə edin, sonra avtomatik cədvəl yaradın.</p></div>
<?php else: ?>
<div style="overflow:auto">
  <div class="schedule-grid">
    <div class="head">Saat</div>
    <?php foreach ($days as $d): ?><div class="head"><?= e($d) ?></div><?php endforeach; ?>
    <?php foreach ($timeSlots as $slot): ?>
      <div class="time"><b><?= (int)$slot['period_no'] ?></b><div class="muted"><?= e($slot['start_time'].'–'.$slot['end_time']) ?></div></div>
      <?php foreach ($days as $dayNum => $dayName):
        $key = $slot['period_no'].'-'.$dayNum;
        $cells = $entries[$key] ?? [];
      ?>
        <div class="cell">
          <?php foreach ($cells as $cell): ?>
            <div class="lesson">
              <b><?= e($cell['subject_name']) ?><?= (int)$cell['group_no']? ' · Q'.(int)$cell['group_no']:'' ?><?= (int)$cell['is_locked']?' 🔒':'' ?></b>
              <small><?= e(trim(($cell['last_name']??'').' '.($cell['first_name']??''))) ?></small>
              <small><?= e($cell['room_name'] ?? '') ?></small>
              <?php if (can_edit($user)): ?>
              <form method="post" style="margin-top:4px" class="actions">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="move">
                <input type="hidden" name="entry_id" value="<?= (int)$cell['id'] ?>">
                <select name="day_of_week"><?php foreach ($days as $dn=>$dnLabel): ?><option value="<?= $dn ?>" <?= $dn===(int)$cell['day_of_week']?'selected':'' ?>><?= e($dnLabel) ?></option><?php endforeach; ?></select>
                <select name="period_no"><?php foreach ($timeSlots as $ts): ?><option value="<?= (int)$ts['period_no'] ?>" <?= (int)$ts['period_no']===(int)$cell['period_no']?'selected':'' ?>><?= (int)$ts['period_no'] ?></option><?php endforeach; ?></select>
                <button class="btn btn-light" type="submit">Köçür</button>
              </form>
              <form method="post"><?= csrf_field() ?><input type="hidden" name="action" value="lock"><input type="hidden" name="entry_id" value="<?= (int)$cell['id'] ?>"><input type="hidden" name="schedule_id" value="<?= $scheduleId ?>"><input type="hidden" name="class_id" value="<?= $classId ?>"><button class="btn btn-light" type="submit"><?= (int)$cell['is_locked']?'Kilidi aç':'Kilidlə' ?></button></form>
              <?php endif; ?>
            </div>
          <?php endforeach; ?>
        </div>
      <?php endforeach; ?>
    <?php endforeach; ?>
  </div>
</div>
<?php endif; ?>
<?php render_footer(); ?>
