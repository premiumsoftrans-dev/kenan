<?php
declare(strict_types=1);

function render_header(string $title, array $user, string $active = 'dashboard'): void
{
    $flash = take_flash();
    $base = url();
    echo '<!DOCTYPE html><html lang="az"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">';
    echo '<title>' . e($title) . ' — TədrisPlan</title>';
    echo '<link rel="stylesheet" href="' . e(url('assets/css/style.css')) . '">';
    echo '</head><body>';
    echo '<div class="app">';
    echo '<aside class="sidebar" id="sidebar">';
    echo '<div class="brand"><div class="logo">TP</div><div><strong>TədrisPlan</strong><span>Dərs cədvəli</span></div></div>';
    $items = [
        'dashboard' => ['İdarə paneli', 'pages/dashboard.php'],
        'school' => ['Məktəb', 'pages/school.php'],
        'classes' => ['Siniflər', 'pages/classes.php'],
        'teachers' => ['Müəllimlər', 'pages/teachers.php'],
        'subjects' => ['Fənlər / Plan', 'pages/subjects.php'],
        'rooms' => ['Kabinetlər', 'pages/rooms.php'],
        'schedule' => ['Dərs cədvəli', 'pages/schedule.php'],
        'extra' => ['Dərsdənkənar', 'pages/extracurricular.php'],
        'reports' => ['Hesabatlar', 'pages/reports.php'],
        'notifications' => ['Bildirişlər', 'pages/notifications.php'],
        'settings' => ['Parametrlər', 'pages/settings.php'],
    ];
    echo '<nav>';
    foreach ($items as $key => $item) {
        $cls = $active === $key ? 'active' : '';
        echo '<a class="' . $cls . '" href="' . e(url($item[1])) . '">' . e($item[0]) . '</a>';
    }
    echo '</nav>';
    echo '<div class="side-user"><strong>' . e($user['full_name']) . '</strong><span>' . e(role_label($user['role'])) . '</span>';
    echo '<a href="' . e(url('logout.php')) . '">Çıxış</a></div>';
    echo '</aside>';
    echo '<main class="main">';
    echo '<header class="topbar"><button type="button" class="menu-btn" onclick="document.getElementById(\'sidebar\').classList.toggle(\'open\')">☰</button>';
    echo '<div><h1>' . e($title) . '</h1></div></header>';
    echo '<div class="content">';
    if ($flash) {
        echo '<div class="flash ' . e($flash['type']) . '">' . e($flash['message']) . '</div>';
    }
}

function render_footer(): void
{
    echo '</div></main></div>';
    echo '<script src="' . e(url('assets/js/app.js')) . '"></script>';
    echo '</body></html>';
}
