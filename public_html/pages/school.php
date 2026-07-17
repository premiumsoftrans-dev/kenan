<?php
declare(strict_types=1);
require __DIR__ . '/../includes/bootstrap.php';
require __DIR__ . '/../includes/layout.php';
$user = require_login();
$schoolId = (int) $user['school_id'];
if (!$schoolId) { flash('error', 'Məktəb təyin olunmayıb'); redirect(url('pages/dashboard.php')); }

if ($_SERVER['REQUEST_METHOD'] === 'POST' && can_manage_school($user)) {
    verify_csrf();
    $pdo->prepare('UPDATE schools SET full_name=?, short_name=?, district=?, address=?, school_type=?, location_type=?, academic_year=?, shift_count=?, lesson_start=?, director_name=?, deputy_name=?, contact_email=?, contact_phone=?, document_header=?, instruction_languages=?, mine_risk_area=?, updated_by=?, updated_at=? WHERE id=?')
        ->execute([
            post('full_name'), post('short_name'), post('district'), post('address'), post('school_type'), post('location_type'),
            post('academic_year'), (int) post('shift_count'), post('lesson_start'), post('director_name'), post('deputy_name'),
            post('contact_email'), post('contact_phone'), post('document_header'), post('instruction_languages'),
            post('mine_risk_area') ? 1 : 0, $user['id'], now(), $schoolId,
        ]);
    audit($pdo, $schoolId, $user['id'], 'update', 'school', $schoolId);
    flash('success', 'Məktəb profili yeniləndi.');
    redirect(url('pages/school.php'));
}

$st = $pdo->prepare('SELECT * FROM schools WHERE id=?');
$st->execute([$schoolId]);
$s = $st->fetch();
render_header('Məktəb profili', $user, 'school');
?>
<div class="card">
  <form method="post" class="form-grid">
    <?= csrf_field() ?>
    <div class="full"><label>Tam ad</label><input name="full_name" value="<?= e($s['full_name']) ?>" <?= can_manage_school($user)?'':'readonly' ?> required></div>
    <div><label>Qısa ad</label><input name="short_name" value="<?= e($s['short_name']) ?>"></div>
    <div><label>Rayon / şəhər</label><input name="district" value="<?= e($s['district']) ?>"></div>
    <div class="full"><label>Ünvan</label><input name="address" value="<?= e($s['address']) ?>"></div>
    <div><label>Məktəb tipi</label><input name="school_type" value="<?= e($s['school_type']) ?>"></div>
    <div><label>Şəhər / kənd</label><select name="location_type"><option <?= $s['location_type']==='şəhər'?'selected':'' ?>>şəhər</option><option <?= $s['location_type']==='kənd'?'selected':'' ?>>kənd</option></select></div>
    <div><label>Tədris ili</label><input name="academic_year" value="<?= e($s['academic_year']) ?>"></div>
    <div><label>Növbə sayı</label><input type="number" name="shift_count" value="<?= (int)$s['shift_count'] ?>"></div>
    <div><label>Dərslərin başlama vaxtı</label><input name="lesson_start" value="<?= e($s['lesson_start']) ?>"></div>
    <div><label>Direktor</label><input name="director_name" value="<?= e($s['director_name']) ?>"></div>
    <div><label>Direktor müavini</label><input name="deputy_name" value="<?= e($s['deputy_name']) ?>"></div>
    <div><label>E-poçt</label><input name="contact_email" value="<?= e($s['contact_email']) ?>"></div>
    <div><label>Telefon</label><input name="contact_phone" value="<?= e($s['contact_phone']) ?>"></div>
    <div class="full"><label>Sənəd başlığı</label><input name="document_header" value="<?= e($s['document_header']) ?>"></div>
    <div><label>Tədris dilləri (az,ru,...)</label><input name="instruction_languages" value="<?= e($s['instruction_languages']) ?>"></div>
    <div><label><input type="checkbox" name="mine_risk_area" value="1" <?= (int)$s['mine_risk_area']?'checked':'' ?>> Mina təhlükəsi ərazisi</label></div>
    <?php if (can_manage_school($user)): ?><div class="full"><button class="btn btn-primary" type="submit">Yadda saxla</button></div><?php endif; ?>
  </form>
</div>
<?php render_footer(); ?>
