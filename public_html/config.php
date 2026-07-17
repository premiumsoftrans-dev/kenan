<?php
declare(strict_types=1);

/**
 * sizinlink.com / public_html üçün konfiqurasiya.
 * SQLite standart olaraq aktivdir — MySQL istəsəniz aşağıdakı
 * DB_DRIVER dəyərini "mysql" edin və məlumatları doldurun.
 */

return [
    'app_name' => 'TədrisPlan',
    'app_url' => '', // boş buraxın — avtomatik təyin olunur
    'timezone' => 'Asia/Baku',
    'locale' => 'az',

    // sqlite = əlavə quraşdırma yoxdur (tövsiyə)
    // mysql = hosting MySQL paneli məlumatları lazımdır
    'db_driver' => 'sqlite',

    'sqlite_path' => __DIR__ . '/data/tedrisplan.sqlite',

    'mysql' => [
        'host' => 'localhost',
        'port' => 3306,
        'database' => 'tedrisplan',
        'username' => 'DB_USER',
        'password' => 'DB_PASS',
        'charset' => 'utf8mb4',
    ],

    'session_name' => 'tedrisplan_sess',
    'password_min' => 8,

    // Nazirlik əmri — sənədlərdə istifadə olunur
    'ministry_order' => [
        'number' => '3-29/3-2-522F/2025',
        'date' => '21.08.2025',
        'title' => 'AZƏRBAYCAN RESPUBLİKASI ELM VƏ TƏHSİL NAZİRLİYİ',
    ],

    'academic_year_default' => '2025–2026',
];
