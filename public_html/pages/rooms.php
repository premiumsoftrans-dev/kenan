<?php
declare(strict_types=1);
require __DIR__ . '/../includes/bootstrap.php';
require __DIR__ . '/../includes/layout.php';
$user = require_login();
$schoolId = (int) $user['school_id'];
if (!$schoolId) redirect(url('pages/dashboard.php'));

if ($_SERVER['REQUEST_METHOD'] === 'POST' && can_edit($user)) {
    verify_csrf();
    if (post('action') === 'create') {
        $pdo->prepare('INSERT INTO classrooms (school_id, name, capacity, room_type, is_active, created_at, updated_at) VALUES (?,?,?,?,1,?,?)')
            ->execute([$schoolId, post('name'), (int)post('capacity'), post('room_type'), now(), now()]);
        flash('success', 'Kabinet əlavə olundu.');
    }
    if (post('action') === 'delete') {
        $pdo->prepare('UPDATE classrooms SET deleted_at=?, is_active=0 WHERE id=? AND school_id=?')->execute([now(), (int)post('id'), $schoolId]);
        flash('success', 'Kabinet deaktiv edildi.');
    }
    redirect(url('pages/rooms.php'));
}
$rows = $pdo->prepare('SELECT * FROM classrooms WHERE school_id=? AND deleted_at IS NULL ORDER BY name');
$rows->execute([$schoolId]);
$rooms = $rows->fetchAll();
render_header('Kabinetlər', $user, 'rooms');
?>
<?php if (can_edit($user)): ?>
<div class="card" style="margin-bottom:14px">
  <form method="post" class="form-grid">
    <?= csrf_field() ?><input type="hidden" name="action" value="create">
    <div><label>Ad</label><input name="name" required></div>
    <div><label>Tutum</label><input type="number" name="capacity" value="30"></div>
    <div><label>Tip</label><select name="room_type"><option>ümumi</option><option>dil</option><option>informatika</option><option>idman</option><option>texnologiya</option><option>laboratoriya</option></select></div>
    <div><button class="btn btn-primary" type="submit">Əlavə et</button></div>
  </form>
</div>
<?php endif; ?>
<div class="card">
  <table>
    <thead><tr><th>Kabinet</th><th>Tip</th><th>Tutum</th><th></th></tr></thead>
    <tbody>
    <?php foreach ($rooms as $r): ?>
      <tr>
        <td><?= e($r['name']) ?></td><td><?= e($r['room_type']) ?></td><td><?= (int)$r['capacity'] ?></td>
        <td><?php if (can_edit($user)): ?><form method="post"><?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= (int)$r['id'] ?>"><button class="btn btn-danger">Deaktiv</button></form><?php endif; ?></td>
      </tr>
    <?php endforeach; ?>
    </tbody>
  </table>
</div>
<?php render_footer(); ?>
