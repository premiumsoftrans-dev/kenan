<?php
declare(strict_types=1);
require __DIR__ . '/../includes/bootstrap.php';
require __DIR__ . '/../includes/layout.php';
$user = require_role(['system_admin', 'school_admin', 'editor']);
$schoolId = (int) ($user['school_id'] ?? 0);
if (!$schoolId && $user['role'] !== 'system_admin') redirect(url('pages/dashboard.php'));

if ($_SERVER['REQUEST_METHOD'] === 'POST' && can_manage_school($user)) {
    verify_csrf();
    if (post('action') === 'settings') {
        foreach ([
            'preschool_min_students','preschool_city_min_students','extracurricular_min_students',
            'lesson_duration','preschool_lesson_duration','preschool_break','preschool_days_per_week',
            'preschool_lessons_per_day','day_start','day_end','max_lessons_per_day'
        ] as $key) {
            if (post($key) !== null) set_setting($pdo, $schoolId, $key, (string) post($key));
        }
        flash('success', 'Parametrlər yeniləndi.');
    }
    if (post('action') === 'invite' && can_manage_school($user)) {
        $email = mb_strtolower(trim((string)post('email')));
        $role = (string) post('role');
        if (!in_array($role, ['editor','viewer','school_admin'], true)) $role = 'editor';
        $pass = bin2hex(random_bytes(4)) . 'Aa1';
        $pdo->prepare('INSERT INTO users (school_id, email, password_hash, full_name, role, is_active, created_at, updated_at) VALUES (?,?,?,?,?,1,?,?)')
            ->execute([$schoolId, $email, password_hash($pass, PASSWORD_DEFAULT), post('full_name'), $role, now(), now()]);
        flash('success', "İstifadəçi dəvət olundu. Müvəqqəti şifrə: $pass");
    }
    if (post('action') === 'preschool_notice') {
        $text = "Hörmətli valideyn!\n\n".
            (string)post('school_name')." məktəbəhazırlıq qrupuna qəbul barədə məlumatlandırır.\n".
            "Qrup: ".(string)post('group_name')."\n".
            "Günlər: ".(string)post('days')."\n".
            "Məşğələ müddəti: 30 dəqiqə, fasilə: 10 dəqiqə.\n".
            "Əlaqə: ".(string)post('contact')."\n";
        header('Content-Type: text/plain; charset=utf-8');
        header('Content-Disposition: attachment; filename="valideyn-bildirish.txt"');
        echo $text;
        exit;
    }
    redirect(url('pages/settings.php'));
}

$get = fn($k,$d='') => get_setting($pdo, $schoolId, $k, $d);
$users = [];
if ($schoolId) {
    $st = $pdo->prepare('SELECT id, full_name, email, role, is_active FROM users WHERE school_id=? AND deleted_at IS NULL');
    $st->execute([$schoolId]);
    $users = $st->fetchAll();
}
$logs = $pdo->prepare('SELECT * FROM audit_logs WHERE school_id=? ORDER BY id DESC LIMIT 50');
if ($schoolId) { $logs->execute([$schoolId]); $logRows = $logs->fetchAll(); } else { $logRows = []; }

render_header('Parametrlər', $user, 'settings');
?>
<div class="grid grid-2">
  <div class="card">
    <h3>Məktəb parametrləri</h3>
    <?php if (can_manage_school($user) && $schoolId): ?>
    <form method="post" class="form-grid">
      <?= csrf_field() ?><input type="hidden" name="action" value="settings">
      <div><label>Məktəbəhazırlıq min. say</label><input name="preschool_min_students" value="<?= e($get('preschool_min_students','10')) ?>"></div>
      <div><label>Şəhər məktəbəhazırlıq min.</label><input name="preschool_city_min_students" value="<?= e($get('preschool_city_min_students','15')) ?>"></div>
      <div><label>Dərsdənkənar min. say</label><input name="extracurricular_min_students" value="<?= e($get('extracurricular_min_students','8')) ?>"></div>
      <div><label>Dərs müddəti (dəq)</label><input name="lesson_duration" value="<?= e($get('lesson_duration','45')) ?>"></div>
      <div><label>MH məşğələ müddəti</label><input name="preschool_lesson_duration" value="<?= e($get('preschool_lesson_duration','30')) ?>"></div>
      <div><label>MH fasilə</label><input name="preschool_break" value="<?= e($get('preschool_break','10')) ?>"></div>
      <div><label>MH həftəlik gün</label><input name="preschool_days_per_week" value="<?= e($get('preschool_days_per_week','4')) ?>"></div>
      <div><label>MH gündəlik məşğələ</label><input name="preschool_lessons_per_day" value="<?= e($get('preschool_lessons_per_day','3')) ?>"></div>
      <div><label>Gün başlanğıcı</label><input name="day_start" value="<?= e($get('day_start','08:00')) ?>"></div>
      <div><label>Gün sonu</label><input name="day_end" value="<?= e($get('day_end','17:00')) ?>"></div>
      <div><label>Gündəlik maks. dərs</label><input name="max_lessons_per_day" value="<?= e($get('max_lessons_per_day','7')) ?>"></div>
      <div class="full"><button class="btn btn-primary">Yadda saxla</button></div>
    </form>
    <?php else: ?><p class="muted">Yalnız məktəb administratoru dəyişə bilər.</p><?php endif; ?>
  </div>

  <div class="card">
    <h3>İstifadəçi dəvəti</h3>
    <?php if (can_manage_school($user) && $schoolId): ?>
    <form method="post" class="form-grid">
      <?= csrf_field() ?><input type="hidden" name="action" value="invite">
      <div><label>Ad</label><input name="full_name" required></div>
      <div><label>E-poçt</label><input type="email" name="email" required></div>
      <div><label>Rol</label><select name="role"><option value="editor">Redaktor</option><option value="viewer">Baxış</option><option value="school_admin">Məktəb admin</option></select></div>
      <div class="full"><button class="btn btn-primary">Dəvət et</button></div>
    </form>
    <?php endif; ?>
    <table style="margin-top:14px"><thead><tr><th>İstifadəçi</th><th>Rol</th></tr></thead><tbody>
    <?php foreach ($users as $u): ?><tr><td><?= e($u['full_name']) ?><div class="muted"><?= e($u['email']) ?></div></td><td><?= e(role_label($u['role'])) ?></td></tr><?php endforeach; ?>
    </tbody></table>
  </div>

  <div class="card">
    <h3>Valideyn məlumatlandırma (məktəbəhazırlıq)</h3>
    <form method="post" class="form-grid">
      <?= csrf_field() ?><input type="hidden" name="action" value="preschool_notice">
      <div><label>Məktəb</label><input name="school_name" value="Məktəb"></div>
      <div><label>Qrup</label><input name="group_name" value="MH-1"></div>
      <div><label>Günlər</label><input name="days" value="B.e, Ç.a, Ç, C.a"></div>
      <div><label>Əlaqə</label><input name="contact"></div>
      <div class="full"><button class="btn btn-light">Bildiriş mətnini yüklə</button></div>
    </form>
  </div>

  <div class="card">
    <h3>Audit jurnalı (silinmir)</h3>
    <?php foreach ($logRows as $l): ?>
      <div class="list-item"><div><strong><?= e($l['action'].' / '.$l['entity']) ?></strong><div class="muted">#<?= (int)$l['entity_id'] ?> · <?= e($l['created_at']) ?></div></div></div>
    <?php endforeach; ?>
  </div>
</div>
<?php render_footer(); ?>
