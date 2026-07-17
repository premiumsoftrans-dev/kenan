<?php
declare(strict_types=1);

function ensure_schema(PDO $pdo, array $config): void
{
    $driver = $config['db_driver'] ?? 'sqlite';
    $id = $driver === 'mysql'
        ? 'INT AUTO_INCREMENT PRIMARY KEY'
        : 'INTEGER PRIMARY KEY AUTOINCREMENT';
    $text = $driver === 'mysql' ? 'TEXT' : 'TEXT';
    $bool = $driver === 'mysql' ? 'TINYINT(1)' : 'INTEGER';

    $pdo->exec("CREATE TABLE IF NOT EXISTS schools (
        id $id,
        full_name $text NOT NULL,
        short_name $text,
        district $text,
        address $text,
        school_type $text,
        location_type $text,
        academic_year $text,
        shift_count INTEGER DEFAULT 1,
        lesson_start $text DEFAULT '08:00',
        director_name $text,
        deputy_name $text,
        contact_email $text,
        contact_phone $text,
        logo_path $text,
        document_header $text,
        instruction_languages $text DEFAULT 'az',
        mine_risk_area $bool DEFAULT 0,
        is_active $bool DEFAULT 1,
        created_by INTEGER,
        updated_by INTEGER,
        created_at $text,
        updated_at $text,
        deleted_at $text
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS users (
        id $id,
        school_id INTEGER,
        email $text NOT NULL UNIQUE,
        password_hash $text NOT NULL,
        full_name $text NOT NULL,
        role $text NOT NULL,
        is_active $bool DEFAULT 1,
        reset_token $text,
        reset_expires_at $text,
        last_login_at $text,
        created_at $text,
        updated_at $text,
        deleted_at $text
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS classrooms (
        id $id,
        school_id INTEGER NOT NULL,
        name $text NOT NULL,
        capacity INTEGER,
        room_type $text,
        is_active $bool DEFAULT 1,
        created_at $text,
        updated_at $text,
        deleted_at $text
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS subjects (
        id $id,
        school_id INTEGER,
        code $text NOT NULL,
        full_name $text NOT NULL,
        short_name $text,
        is_extracurricular $bool DEFAULT 0,
        is_active $bool DEFAULT 1,
        created_at $text,
        updated_at $text
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS curriculum_subjects (
        id $id,
        school_id INTEGER,
        academic_year $text,
        grade_level INTEGER NOT NULL,
        instruction_language $text DEFAULT 'az',
        school_type $text,
        subject_code $text NOT NULL,
        subject_name $text NOT NULL,
        weekly_hours REAL NOT NULL,
        yearly_hours REAL,
        is_required $bool DEFAULT 1,
        is_extracurricular $bool DEFAULT 0,
        semester INTEGER DEFAULT 0,
        special_condition $text,
        normative_ref $text,
        version_no INTEGER DEFAULT 1,
        is_archived $bool DEFAULT 0,
        created_at $text
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS split_rules (
        id $id,
        school_id INTEGER,
        subject_code $text NOT NULL,
        minimum_students INTEGER DEFAULT 20,
        minimum_grade INTEGER,
        maximum_grade INTEGER,
        excluded_languages $text,
        is_active $bool DEFAULT 1,
        created_at $text
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS special_course_rules (
        id $id,
        code $text NOT NULL,
        title $text NOT NULL,
        grade_level INTEGER,
        weekly_hours REAL DEFAULT 1,
        semester INTEGER DEFAULT 0,
        requires_mine_risk $bool DEFAULT 0,
        requires_minority $bool DEFAULT 0,
        requires_lezgi $bool DEFAULT 0,
        language_mode $text,
        is_extracurricular $bool DEFAULT 1,
        is_active $bool DEFAULT 1
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS school_settings (
        id $id,
        school_id INTEGER NOT NULL,
        setting_key $text NOT NULL,
        setting_value $text,
        UNIQUE(school_id, setting_key)
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS class_groups (
        id $id,
        school_id INTEGER NOT NULL,
        name $text NOT NULL,
        grade_level INTEGER NOT NULL,
        parallel_letter $text,
        student_count INTEGER DEFAULT 0,
        instruction_language $text DEFAULT 'az',
        class_teacher $text,
        shift_no INTEGER DEFAULT 1,
        main_classroom_id INTEGER,
        location_rule $text,
        is_minority_group $bool DEFAULT 0,
        lezgi_enabled $bool DEFAULT 0,
        is_preschool $bool DEFAULT 0,
        special_status $text,
        is_active $bool DEFAULT 1,
        created_at $text,
        updated_at $text,
        deleted_at $text
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS teachers (
        id $id,
        school_id INTEGER NOT NULL,
        first_name $text NOT NULL,
        last_name $text NOT NULL,
        patronymic $text,
        email $text,
        phone $text,
        specialty $text,
        max_weekly_load REAL DEFAULT 24,
        current_weekly_load REAL DEFAULT 0,
        work_days $text DEFAULT '1,2,3,4,5',
        available_slots $text,
        unavailable_slots $text,
        employment_type $text DEFAULT 'əsas',
        substitute_subjects $text,
        preferred_classes $text,
        consecutive_limit INTEGER DEFAULT 4,
        max_daily_lessons INTEGER DEFAULT 6,
        is_active $bool DEFAULT 1,
        notes $text,
        created_at $text,
        updated_at $text,
        deleted_at $text
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS teacher_subjects (
        id $id,
        teacher_id INTEGER NOT NULL,
        subject_code $text NOT NULL
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS teacher_availability (
        id $id,
        teacher_id INTEGER NOT NULL,
        day_of_week INTEGER NOT NULL,
        period_no INTEGER NOT NULL,
        is_available $bool DEFAULT 1
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS teacher_absences (
        id $id,
        teacher_id INTEGER NOT NULL,
        absence_date $text NOT NULL,
        reason $text
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS time_slots (
        id $id,
        school_id INTEGER NOT NULL,
        period_no INTEGER NOT NULL,
        start_time $text NOT NULL,
        end_time $text NOT NULL,
        duration_minutes INTEGER DEFAULT 45,
        shift_no INTEGER DEFAULT 1,
        template_name $text DEFAULT 'standart'
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS schedules (
        id $id,
        school_id INTEGER NOT NULL,
        title $text,
        academic_year $text,
        status $text DEFAULT 'qaralama',
        created_by INTEGER,
        approved_at $text,
        created_at $text,
        updated_at $text
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS schedule_versions (
        id $id,
        schedule_id INTEGER NOT NULL,
        version_no INTEGER NOT NULL,
        status $text DEFAULT 'qaralama',
        snapshot_json $text,
        created_by INTEGER,
        created_at $text
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS schedule_entries (
        id $id,
        schedule_id INTEGER NOT NULL,
        version_id INTEGER,
        class_id INTEGER NOT NULL,
        subject_code $text NOT NULL,
        subject_name $text NOT NULL,
        teacher_id INTEGER,
        classroom_id INTEGER,
        day_of_week INTEGER NOT NULL,
        period_no INTEGER NOT NULL,
        group_no INTEGER DEFAULT 0,
        is_locked $bool DEFAULT 0,
        is_extracurricular $bool DEFAULT 0,
        created_at $text,
        updated_at $text
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS extracurricular_activities (
        id $id,
        school_id INTEGER NOT NULL,
        title $text NOT NULL,
        leader_teacher_id INTEGER,
        weekly_hours REAL DEFAULT 1,
        participant_class_ids $text,
        participant_count INTEGER DEFAULT 0,
        classroom_id INTEGER,
        day_of_week INTEGER,
        period_no INTEGER,
        notes $text,
        created_at $text,
        updated_at $text
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS notifications (
        id $id,
        school_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        title $text NOT NULL,
        body $text,
        type $text DEFAULT 'info',
        is_read $bool DEFAULT 0,
        created_at $text
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS audit_logs (
        id $id,
        school_id INTEGER,
        user_id INTEGER,
        action $text,
        entity $text,
        entity_id INTEGER,
        before_json $text,
        after_json $text,
        reason $text,
        created_at $text
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS generation_jobs (
        id $id,
        school_id INTEGER NOT NULL,
        schedule_id INTEGER,
        status $text DEFAULT 'gözləyir',
        progress INTEGER DEFAULT 0,
        result_type $text,
        message $text,
        created_at $text,
        finished_at $text
    )");

    seed_global_defaults($pdo, $config);
}

function seed_global_defaults(PDO $pdo, array $config): void
{
    $count = (int) $pdo->query('SELECT COUNT(*) FROM special_course_rules')->fetchColumn();
    if ($count === 0) {
        $rules = [
            ['second_foreign_language', 'İkinci xarici dil', null, 1, 0, 0, 0, 0, 'az_v_xi_other_x_xi', 0],
            ['mine_safety', 'Mina təhlükəsi kursu', 6, 1, 2, 1, 0, 0, null, 1],
            ['common_turkic_history', 'Ortaq türk tarixi', 8, 1, 0, 0, 0, 0, null, 1],
            ['victory_history', 'Zəfər tarixi', 9, 1, 0, 0, 0, 0, null, 1],
            ['chess', 'Şahmat kursu', null, 1, 0, 0, 0, 0, 'grade_2_4', 1],
            ['mother_tongue', 'Ana dili tədrisi', null, 1, 0, 0, 1, 0, 'grade_1_4', 1],
            ['lezgi_language', 'Ləzgi dili', null, 1, 0, 0, 0, 1, null, 0],
        ];
        $stmt = $pdo->prepare('INSERT INTO special_course_rules (code, title, grade_level, weekly_hours, semester, requires_mine_risk, requires_minority, requires_lezgi, language_mode, is_extracurricular, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)');
        foreach ($rules as $r) {
            $stmt->execute($r);
        }
    }

    $splitCount = (int) $pdo->query('SELECT COUNT(*) FROM split_rules WHERE school_id IS NULL')->fetchColumn();
    if ($splitCount === 0) {
        $splits = [
            ['foreign_language', 20, null, null, null],
            ['second_foreign_language', 20, null, null, null],
            ['azerbaijani_as_state_language', 20, null, null, 'az'],
            ['physical_education', 20, 5, 11, null],
            ['technology', 20, 5, 9, null],
            ['informatics', 20, 10, 11, null],
        ];
        $stmt = $pdo->prepare('INSERT INTO split_rules (school_id, subject_code, minimum_students, minimum_grade, maximum_grade, excluded_languages, is_active, created_at) VALUES (NULL, ?, ?, ?, ?, ?, 1, ?)');
        foreach ($splits as $s) {
            $stmt->execute([$s[0], $s[1], $s[2], $s[3], $s[4], now()]);
        }
    }

    $admin = $pdo->query("SELECT id FROM users WHERE role = 'system_admin' LIMIT 1")->fetch();
    if (!$admin) {
        $pdo->prepare('INSERT INTO users (school_id, email, password_hash, full_name, role, is_active, created_at, updated_at) VALUES (NULL, ?, ?, ?, ?, 1, ?, ?)')
            ->execute([
                'admin@tedrisplan.az',
                password_hash('Admin123!', PASSWORD_DEFAULT),
                'Sistem Administratoru',
                'system_admin',
                now(),
                now(),
            ]);
    }
}

function seed_school_defaults(PDO $pdo, int $schoolId): void
{
    $settings = [
        'preschool_min_students' => '10',
        'preschool_city_min_students' => '15',
        'extracurricular_min_students' => '8',
        'lesson_duration' => '45',
        'preschool_lesson_duration' => '30',
        'preschool_break' => '10',
        'preschool_days_per_week' => '4',
        'preschool_lessons_per_day' => '3',
        'day_start' => '08:00',
        'day_end' => '17:00',
        'max_lessons_per_day' => '7',
    ];
    $stmt = $pdo->prepare('INSERT OR IGNORE INTO school_settings (school_id, setting_key, setting_value) VALUES (?, ?, ?)');
    // MySQL doesn't have INSERT OR IGNORE the same way for unique - use try/catch alternative
    foreach ($settings as $k => $v) {
        try {
            $check = $pdo->prepare('SELECT id FROM school_settings WHERE school_id = ? AND setting_key = ?');
            $check->execute([$schoolId, $k]);
            if (!$check->fetch()) {
                $ins = $pdo->prepare('INSERT INTO school_settings (school_id, setting_key, setting_value) VALUES (?, ?, ?)');
                $ins->execute([$schoolId, $k, $v]);
            }
        } catch (Throwable $e) {
            // ignore
        }
    }

    // Standart dərs intervalları
    $exists = $pdo->prepare('SELECT COUNT(*) FROM time_slots WHERE school_id = ?');
    $exists->execute([$schoolId]);
    if ((int) $exists->fetchColumn() === 0) {
        $slots = [
            [1, '08:00', '08:45'],
            [2, '08:50', '09:35'],
            [3, '09:45', '10:30'],
            [4, '10:40', '11:25'],
            [5, '11:35', '12:20'],
            [6, '12:25', '13:10'],
            [7, '13:20', '14:05'],
        ];
        $ins = $pdo->prepare('INSERT INTO time_slots (school_id, period_no, start_time, end_time, duration_minutes, shift_no, template_name) VALUES (?, ?, ?, ?, 45, 1, ?)');
        foreach ($slots as $s) {
            $ins->execute([$schoolId, $s[0], $s[1], $s[2], 'standart']);
        }
    }

    // Kabinetlər
    $roomCheck = $pdo->prepare('SELECT COUNT(*) FROM classrooms WHERE school_id = ?');
    $roomCheck->execute([$schoolId]);
    if ((int) $roomCheck->fetchColumn() === 0) {
        foreach ([['204', 'ümumi'], ['301', 'dil'], ['İT-1', 'informatika'], ['İdman zalı', 'idman'], ['Emalatxana', 'texnologiya']] as $r) {
            $pdo->prepare('INSERT INTO classrooms (school_id, name, room_type, is_active, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?)')
                ->execute([$schoolId, $r[0], $r[1], now(), now()]);
        }
    }

    // Tədris planı nümunəsi (5-ci sinif, Azərbaycan dili)
    $curCheck = $pdo->prepare('SELECT COUNT(*) FROM curriculum_subjects WHERE school_id = ?');
    $curCheck->execute([$schoolId]);
    if ((int) $curCheck->fetchColumn() === 0) {
        $order = '3-29/3-2-522F/2025 / 21.08.2025';
        $subjects = [
            [5, 'az', 'azerbaijani_language', 'Azərbaycan dili', 5, 0],
            [5, 'az', 'mathematics', 'Riyaziyyat', 5, 0],
            [5, 'az', 'foreign_language', 'İngilis dili', 3, 0],
            [5, 'az', 'second_foreign_language', 'İkinci xarici dil', 2, 0],
            [5, 'az', 'history', 'Tarix', 2, 0],
            [5, 'az', 'nature', 'Təbiət', 2, 0],
            [5, 'az', 'informatics', 'İnformatika', 1, 0],
            [5, 'az', 'physical_education', 'Fiziki tərbiyə', 2, 0],
            [5, 'az', 'technology', 'Texnologiya', 1, 0],
            [5, 'az', 'music', 'Musiqi', 1, 0],
            [5, 'az', 'fine_arts', 'Təsviri incəsənət', 1, 0],
            [8, 'az', 'common_turkic_history', 'Ortaq türk tarixi', 1, 1],
            [9, 'az', 'victory_history', 'Zəfər tarixi', 1, 1],
            [6, 'az', 'mine_safety', 'Mina təhlükəsi kursu', 1, 1],
            [3, 'az', 'chess', 'Şahmat kursu', 1, 1],
        ];
        $ins = $pdo->prepare('INSERT INTO curriculum_subjects (school_id, academic_year, grade_level, instruction_language, school_type, subject_code, subject_name, weekly_hours, yearly_hours, is_required, is_extracurricular, semester, normative_ref, version_no, is_archived, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 0, ?, 1, 0, ?)');
        foreach ($subjects as $s) {
            $ins->execute([$schoolId, '2025–2026', $s[0], $s[1], 'ümumi təhsil', $s[2], $s[3], $s[4], $s[4] * 36, $s[5], $order, now()]);
            $pdo->prepare('INSERT INTO subjects (school_id, code, full_name, short_name, is_extracurricular, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?)')
                ->execute([$schoolId, $s[2], $s[3], $s[3], $s[5], now(), now()]);
        }
    }
}

function get_setting(PDO $pdo, int $schoolId, string $key, ?string $default = null): ?string
{
    $stmt = $pdo->prepare('SELECT setting_value FROM school_settings WHERE school_id = ? AND setting_key = ?');
    $stmt->execute([$schoolId, $key]);
    $row = $stmt->fetch();
    return $row ? (string) $row['setting_value'] : $default;
}

function set_setting(PDO $pdo, int $schoolId, string $key, string $value): void
{
    $check = $pdo->prepare('SELECT id FROM school_settings WHERE school_id = ? AND setting_key = ?');
    $check->execute([$schoolId, $key]);
    if ($check->fetch()) {
        $pdo->prepare('UPDATE school_settings SET setting_value = ? WHERE school_id = ? AND setting_key = ?')->execute([$value, $schoolId, $key]);
    } else {
        $pdo->prepare('INSERT INTO school_settings (school_id, setting_key, setting_value) VALUES (?, ?, ?)')->execute([$schoolId, $key, $value]);
    }
}
