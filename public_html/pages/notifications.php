<?php
declare(strict_types=1);
require __DIR__ . '/../includes/bootstrap.php';
require __DIR__ . '/../includes/layout.php';
$user = require_login();
$schoolId = (int) $user['school_id'];
if (!$schoolId) redirect(url('pages/dashboard.php'));

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    if (post('action') === 'read') {
        $pdo->prepare('UPDATE notifications SET is_read=1 WHERE id=? AND user_id=?')->execute([(int)post('id'), $user['id']]);
    }
    if (post('action') === 'read_all') {
        $pdo->prepare('UPDATE notifications SET is_read=1 WHERE school_id=? AND user_id=?')->execute([$schoolId, $user['id']]);
    }
    redirect(url('pages/notifications.php'));
}

$rows = $pdo->prepare('SELECT * FROM notifications WHERE school_id=? AND user_id=? ORDER BY id DESC LIMIT 100');
$rows->execute([$schoolId, $user['id']]);
$notes = $rows->fetchAll();
render_header('Bildirişlər', $user, 'notifications');
?>
<div class="toolbar">
  <form method="post"><?= csrf_field() ?><input type="hidden" name="action" value="read_all"><button class="btn btn-light">Hamısını oxunmuş et</button></form>
</div>
<div class="card">
<?php if (!$notes): ?><p class="muted">Bildiriş yoxdur.</p><?php endif; ?>
<?php foreach ($notes as $n): ?>
  <div class="list-item">
    <div>
      <strong><?= e($n['title']) ?></strong>
      <div class="muted"><?= e($n['body']) ?></div>
      <div class="muted"><?= e($n['created_at']) ?></div>
    </div>
    <div class="actions">
      <span class="pill <?= e($n['type']) ?>"><?= (int)$n['is_read']?'oxunub':'yeni' ?></span>
      <?php if (!(int)$n['is_read']): ?>
      <form method="post"><?= csrf_field() ?><input type="hidden" name="action" value="read"><input type="hidden" name="id" value="<?= (int)$n['id'] ?>"><button class="btn btn-light">Oxu</button></form>
      <?php endif; ?>
    </div>
  </div>
<?php endforeach; ?>
</div>
<?php render_footer(); ?>
