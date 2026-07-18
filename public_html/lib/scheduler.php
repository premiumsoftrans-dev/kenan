<?php
declare(strict_types=1);

require_once __DIR__ . '/rules.php';

/**
 * Constraint-based dərs cədvəli generatoru.
 * Təsadüfi yerləşdirmə deyil: tələblər prioritet + slot uyğunluğu + konflikt yoxlaması.
 */
function generate_schedule(PDO $pdo, int $schoolId, int $userId, ?array $onlyClassIds = null): array
{
    $job = create_generation_job($pdo, $schoolId);
    update_job($pdo, $job, 5, 'işlənir', 'Siniflər və tədris planı oxunur...');

    $school = $pdo->prepare('SELECT * FROM schools WHERE id = ?');
    $school->execute([$schoolId]);
    $schoolRow = $school->fetch();
    if (!$schoolRow) {
        return fail_job($pdo, $job, 'Məktəb tapılmadı.');
    }

    $classSql = 'SELECT * FROM class_groups WHERE school_id = ? AND is_active = 1 AND deleted_at IS NULL';
    $params = [$schoolId];
    if ($onlyClassIds) {
        $in = implode(',', array_fill(0, count($onlyClassIds), '?'));
        $classSql .= " AND id IN ($in)";
        $params = array_merge($params, $onlyClassIds);
    }
    $classesStmt = $pdo->prepare($classSql);
    $classesStmt->execute($params);
    $classes = $classesStmt->fetchAll();
    if (!$classes) {
        return fail_job($pdo, $job, 'Aktiv sinif tapılmadı.');
    }

    $teachersStmt = $pdo->prepare('SELECT * FROM teachers WHERE school_id = ? AND is_active = 1 AND deleted_at IS NULL');
    $teachersStmt->execute([$schoolId]);
    $teachers = $teachersStmt->fetchAll();
    $teacherSubjects = [];
    foreach ($teachers as $t) {
        $ts = $pdo->prepare('SELECT subject_code FROM teacher_subjects WHERE teacher_id = ?');
        $ts->execute([$t['id']]);
        $teacherSubjects[(int) $t['id']] = array_column($ts->fetchAll(), 'subject_code');
    }

    $slotsStmt = $pdo->prepare('SELECT * FROM time_slots WHERE school_id = ? ORDER BY shift_no, period_no');
    $slotsStmt->execute([$schoolId]);
    $slots = $slotsStmt->fetchAll();
    if (!$slots) {
        return fail_job($pdo, $job, 'Dərs intervalları təyin edilməyib.');
    }

    $roomsStmt = $pdo->prepare('SELECT * FROM classrooms WHERE school_id = ? AND is_active = 1 AND deleted_at IS NULL');
    $roomsStmt->execute([$schoolId]);
    $rooms = $roomsStmt->fetchAll();

    // Schedule + version
    $pdo->prepare('INSERT INTO schedules (school_id, title, academic_year, status, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
        ->execute([$schoolId, 'Avtomatik cədvəl', $schoolRow['academic_year'], 'qaralama', $userId, now(), now()]);
    $scheduleId = (int) $pdo->lastInsertId();
    $pdo->prepare('INSERT INTO schedule_versions (schedule_id, version_no, status, created_by, created_at) VALUES (?, 1, ?, ?, ?)')
        ->execute([$scheduleId, 'qaralama', $userId, now()]);
    $versionId = (int) $pdo->lastInsertId();

    $teacherBusy = []; // teacher|day|period
    $classBusy = [];
    $roomBusy = [];
    $teacherLoad = [];
    $unplaced = [];
    $placed = 0;
    $warnings = [];

    update_job($pdo, $job, 20, 'işlənir', 'Dərs tələbləri hazırlanır...');

    $demands = [];
    foreach ($classes as $class) {
        $grade = (int) $class['grade_level'];
        $lang = $class['instruction_language'] ?: 'az';
        $students = (int) $class['student_count'];

        if ((int) $class['is_preschool'] === 1) {
            $days = min(4, 5);
            $perDay = 3;
            for ($d = 1; $d <= $days; $d++) {
                for ($p = 1; $p <= $perDay; $p++) {
                    $demands[] = [
                        'class' => $class,
                        'subject_code' => 'preschool_activity',
                        'subject_name' => 'Məşğələ',
                        'hours' => 1,
                        'split' => false,
                        'extracurricular' => 0,
                        'priority' => 50,
                    ];
                }
            }
            continue;
        }

        $cur = $pdo->prepare('SELECT * FROM curriculum_subjects WHERE school_id = ? AND grade_level = ? AND instruction_language = ? AND is_archived = 0 AND is_extracurricular = 0');
        $cur->execute([$schoolId, $grade, $lang]);
        $curriculum = $cur->fetchAll();
        if (!$curriculum) {
            // language fallback
            $cur->execute([$schoolId, $grade, 'az']);
            $curriculum = $cur->fetchAll();
        }

        foreach ($curriculum as $item) {
            // second foreign language special rule
            if ($item['subject_code'] === 'second_foreign_language' && !is_special_course_applicable([
                'code' => 'second_foreign_language',
                'grade' => $grade,
                'instruction_language' => $lang,
            ])) {
                continue;
            }

            $split = should_split_class($pdo, $schoolId, $students, $item['subject_code'], $grade, $lang);
            $hours = (int) ceil((float) $item['weekly_hours']);
            for ($h = 0; $h < $hours; $h++) {
                $demands[] = [
                    'class' => $class,
                    'subject_code' => $item['subject_code'],
                    'subject_name' => $item['subject_name'],
                    'hours' => 1,
                    'split' => $split,
                    'extracurricular' => 0,
                    'priority' => subject_priority($item['subject_code']),
                ];
            }
        }

        // special extracurricular courses when applicable
        $specials = $pdo->query('SELECT * FROM special_course_rules WHERE is_active = 1')->fetchAll();
        foreach ($specials as $sp) {
            $ok = is_special_course_applicable([
                'code' => $sp['code'],
                'grade' => $grade,
                'semester' => (int) $sp['semester'] ?: 2,
                'instruction_language' => $lang,
                'mine_risk_area' => (int) $schoolRow['mine_risk_area'] === 1,
                'minority_group' => (int) $class['is_minority_group'] === 1,
                'lezgi_enabled' => (int) $class['lezgi_enabled'] === 1,
            ]);
            // chess grade range when language_mode says so
            if ($sp['code'] === 'chess') {
                $ok = $grade >= 2 && $grade <= 4;
            }
            if ($sp['code'] === 'mother_tongue') {
                $ok = $grade >= 1 && $grade <= 4 && (int) $class['is_minority_group'] === 1;
            }
            if (!$ok || !(int) $sp['is_extracurricular']) continue;
            // skip if already in curriculum as extracurricular for this grade
            $demands[] = [
                'class' => $class,
                'subject_code' => $sp['code'],
                'subject_name' => $sp['title'],
                'hours' => 1,
                'split' => false,
                'extracurricular' => 1,
                'priority' => 20,
            ];
        }
    }

    // Hard subjects first
    usort($demands, fn($a, $b) => $b['priority'] <=> $a['priority']);

    update_job($pdo, $job, 40, 'işlənir', 'Slotlara yerləşdirilir...');
    $total = max(count($demands), 1);
    $done = 0;

    $insert = $pdo->prepare('INSERT INTO schedule_entries (schedule_id, version_id, class_id, subject_code, subject_name, teacher_id, classroom_id, day_of_week, period_no, group_no, is_locked, is_extracurricular, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)');

    foreach ($demands as $demand) {
        $done++;
        if ($done % 10 === 0) {
            update_job($pdo, $job, 40 + (int) (50 * $done / $total), 'işlənir', "Yerləşdirilir: $done / $total");
        }

        $class = $demand['class'];
        $classId = (int) $class['id'];
        $groups = $demand['split'] ? [1, 2] : [0];
        $dayHours = [];

        foreach ($groups as $groupNo) {
            $placedOne = false;
            $candidates = build_candidate_slots($slots, $demand['priority']);

            foreach ($candidates as $cand) {
                $day = (int) $cand['day'];
                $period = (int) $cand['period_no'];
                $classKey = "$classId|$day|$period";
                if (isset($classBusy[$classKey])) continue;

                // soft: same subject not repeated same day if possible
                $daySubjectKey = $classId . '|' . $day . '|' . $demand['subject_code'];
                $preferSkipRepeat = isset($dayHours[$daySubjectKey]);

                $teacher = find_teacher($teachers, $teacherSubjects, $demand['subject_code'], $day, $period, $teacherBusy, $teacherLoad);
                if (!$teacher) {
                    continue;
                }
                $tid = (int) $teacher['id'];
                $tKey = "$tid|$day|$period";
                if (isset($teacherBusy[$tKey])) continue;

                // availability matrix
                if (!teacher_is_available($pdo, $teacher, $day, $period)) continue;

                $room = find_room($rooms, $demand['subject_code'], $day, $period, $roomBusy, $class);
                $rid = $room ? (int) $room['id'] : null;
                if ($rid) {
                    $rKey = "$rid|$day|$period";
                    if (isset($roomBusy[$rKey])) continue;
                }

                if ($preferSkipRepeat) {
                    // keep as fallback later — try other slots first
                    continue;
                }

                $insert->execute([
                    $scheduleId, $versionId, $classId, $demand['subject_code'], $demand['subject_name'],
                    $tid, $rid, $day, $period, $groupNo, $demand['extracurricular'], now(), now(),
                ]);

                $classBusy[$classKey] = true;
                $teacherBusy[$tKey] = true;
                if ($rid) $roomBusy["$rid|$day|$period"] = true;
                $teacherLoad[$tid] = ($teacherLoad[$tid] ?? 0) + 1;
                $dayHours[$daySubjectKey] = true;
                $placed++;
                $placedOne = true;
                break;
            }

            if (!$placedOne) {
                // second pass ignore soft constraints
                foreach ($candidates as $cand) {
                    $day = (int) $cand['day'];
                    $period = (int) $cand['period_no'];
                    $classKey = "$classId|$day|$period";
                    if (isset($classBusy[$classKey])) continue;
                    $teacher = find_teacher($teachers, $teacherSubjects, $demand['subject_code'], $day, $period, $teacherBusy, $teacherLoad);
                    if (!$teacher) continue;
                    $tid = (int) $teacher['id'];
                    $tKey = "$tid|$day|$period";
                    if (isset($teacherBusy[$tKey])) continue;
                    if (!teacher_is_available($pdo, $teacher, $day, $period)) continue;
                    $room = find_room($rooms, $demand['subject_code'], $day, $period, $roomBusy, $class);
                    $rid = $room ? (int) $room['id'] : null;
                    if ($rid && isset($roomBusy["$rid|$day|$period"])) continue;

                    $insert->execute([
                        $scheduleId, $versionId, $classId, $demand['subject_code'], $demand['subject_name'],
                        $tid, $rid, $day, $period, $groupNo, $demand['extracurricular'], now(), now(),
                    ]);
                    $classBusy[$classKey] = true;
                    $teacherBusy[$tKey] = true;
                    if ($rid) $roomBusy["$rid|$day|$period"] = true;
                    $teacherLoad[$tid] = ($teacherLoad[$tid] ?? 0) + 1;
                    $placed++;
                    $placedOne = true;
                    break;
                }
            }

            if (!$placedOne) {
                $unplaced[] = [
                    'class' => $class['name'],
                    'subject' => $demand['subject_name'],
                    'reason' => 'Müəllim, kabinet və ya boş slot çatışmır',
                ];
            }
        }
    }

    // Update teacher loads
    foreach ($teacherLoad as $tid => $load) {
        $pdo->prepare('UPDATE teachers SET current_weekly_load = ? WHERE id = ?')->execute([$load, $tid]);
        $t = null;
        foreach ($teachers as $row) {
            if ((int) $row['id'] === (int) $tid) { $t = $row; break; }
        }
        if ($t && $load > (float) $t['max_weekly_load']) {
            $warnings[] = $t['last_name'] . ' ' . $t['first_name'] . ' normadan artıq yüklənib (' . $load . '/' . $t['max_weekly_load'] . ').';
            notify($pdo, $schoolId, $userId, 'Müəllim yükü artıqdır', $warnings[count($warnings) - 1], 'warning');
        }
    }

    $resultType = 'tam';
    $message = "Cədvəl hazırlandı. Yerləşdirildi: $placed.";
    if ($unplaced) {
        $resultType = count($unplaced) > $placed ? 'mümkün_deyil' : 'qismən';
        $message .= ' Yerləşdirilmədi: ' . count($unplaced) . '.';
        foreach (array_slice($unplaced, 0, 5) as $u) {
            $warnings[] = $u['class'] . ' — ' . $u['subject'] . ': ' . $u['reason'];
        }
        notify($pdo, $schoolId, $userId, 'Cədvəl qismən yaradıldı', $message, 'warning');
    } else {
        notify($pdo, $schoolId, $userId, 'Cədvəl yaradıldı', $message, 'success');
    }

    $pdo->prepare('UPDATE schedules SET status = ?, updated_at = ? WHERE id = ?')
        ->execute([$resultType === 'tam' ? 'yoxlanılır' : 'qaralama', now(), $scheduleId]);

    finish_job($pdo, $job, $resultType, $message, 100, $scheduleId);

    audit($pdo, $schoolId, $userId, 'generate', 'schedule', $scheduleId, null, [
        'placed' => $placed,
        'unplaced' => count($unplaced),
        'result' => $resultType,
    ]);

    return [
        'ok' => true,
        'schedule_id' => $scheduleId,
        'result_type' => $resultType,
        'message' => $message,
        'placed' => $placed,
        'unplaced' => $unplaced,
        'warnings' => $warnings,
    ];
}

function subject_priority(string $code): int
{
    $hard = ['mathematics', 'azerbaijani_language', 'physics', 'chemistry', 'foreign_language', 'second_foreign_language'];
    if (in_array($code, $hard, true)) return 100;
    if (in_array($code, ['informatics', 'history', 'nature'], true)) return 70;
    return 40;
}

function build_candidate_slots(array $slots, int $priority): array
{
    $out = [];
    foreach (range(1, 5) as $day) {
        foreach ($slots as $slot) {
            $period = (int) $slot['period_no'];
            // hard subjects prefer early periods
            $score = $priority >= 80 ? (10 - $period) : abs(3 - $period);
            $out[] = ['day' => $day, 'period_no' => $period, 'score' => $score, 'start' => $slot['start_time'], 'end' => $slot['end_time']];
        }
    }
    usort($out, fn($a, $b) => $b['score'] <=> $a['score']);
    return $out;
}

function find_teacher(array $teachers, array $teacherSubjects, string $subjectCode, int $day, int $period, array $teacherBusy, array $teacherLoad): ?array
{
    $candidates = [];
    foreach ($teachers as $t) {
        $tid = (int) $t['id'];
        $subjects = $teacherSubjects[$tid] ?? [];
        $subs = array_map('trim', explode(',', (string) ($t['substitute_subjects'] ?? '')));
        if ($subjects && !in_array($subjectCode, $subjects, true) && !in_array($subjectCode, $subs, true)) {
            continue;
        }
        // if no subject mapping yet, allow any teacher (first setup)
        $workDays = array_map('intval', explode(',', (string) $t['work_days']));
        if ($workDays && !in_array($day, $workDays, true)) continue;
        if (isset($teacherBusy["$tid|$day|$period"])) continue;
        $load = $teacherLoad[$tid] ?? 0;
        if ($load >= (float) $t['max_weekly_load']) continue;
        $candidates[] = ['teacher' => $t, 'load' => $load];
    }
    if (!$candidates) {
        // fallback: any free teacher under max load
        foreach ($teachers as $t) {
            $tid = (int) $t['id'];
            if (isset($teacherBusy["$tid|$day|$period"])) continue;
            $load = $teacherLoad[$tid] ?? 0;
            if ($load >= (float) $t['max_weekly_load']) continue;
            $candidates[] = ['teacher' => $t, 'load' => $load];
        }
    }
    if (!$candidates) return null;
    usort($candidates, fn($a, $b) => $a['load'] <=> $b['load']);
    return $candidates[0]['teacher'];
}

function teacher_is_available(PDO $pdo, array $teacher, int $day, int $period): bool
{
    $stmt = $pdo->prepare('SELECT is_available FROM teacher_availability WHERE teacher_id = ? AND day_of_week = ? AND period_no = ?');
    $stmt->execute([(int) $teacher['id'], $day, $period]);
    $row = $stmt->fetch();
    if ($row) {
        return (int) $row['is_available'] === 1;
    }
    return true;
}

function find_room(array $rooms, string $subjectCode, int $day, int $period, array $roomBusy, array $class): ?array
{
    $preferredType = match ($subjectCode) {
        'informatics' => 'informatika',
        'physical_education' => 'idman',
        'technology' => 'texnologiya',
        'foreign_language', 'second_foreign_language' => 'dil',
        default => 'ümumi',
    };
    $sorted = $rooms;
    usort($sorted, function ($a, $b) use ($preferredType) {
        $as = ($a['room_type'] === $preferredType) ? 0 : 1;
        $bs = ($b['room_type'] === $preferredType) ? 0 : 1;
        return $as <=> $bs;
    });
    foreach ($sorted as $room) {
        $rid = (int) $room['id'];
        if (!isset($roomBusy["$rid|$day|$period"])) {
            return $room;
        }
    }
    return null;
}

function create_generation_job(PDO $pdo, int $schoolId): int
{
    $pdo->prepare('INSERT INTO generation_jobs (school_id, status, progress, created_at) VALUES (?, ?, 0, ?)')
        ->execute([$schoolId, 'gözləyir', now()]);
    return (int) $pdo->lastInsertId();
}

function update_job(PDO $pdo, int $jobId, int $progress, string $status, string $message): void
{
    $pdo->prepare('UPDATE generation_jobs SET progress = ?, status = ?, message = ? WHERE id = ?')
        ->execute([$progress, $status, $message, $jobId]);
}

function finish_job(PDO $pdo, int $jobId, string $resultType, string $message, int $progress, int $scheduleId): void
{
    $pdo->prepare('UPDATE generation_jobs SET progress = ?, status = ?, result_type = ?, message = ?, schedule_id = ?, finished_at = ? WHERE id = ?')
        ->execute([$progress, 'bitdi', $resultType, $message, $scheduleId, now(), $jobId]);
}

function fail_job(PDO $pdo, int $jobId, string $message): array
{
    $pdo->prepare('UPDATE generation_jobs SET progress = 100, status = ?, result_type = ?, message = ?, finished_at = ? WHERE id = ?')
        ->execute(['xəta', 'mümkün_deyil', $message, now(), $jobId]);
    return ['ok' => false, 'message' => $message, 'result_type' => 'mümkün_deyil'];
}

function detect_entry_conflicts(PDO $pdo, int $schoolId, array $entry, ?int $ignoreId = null): array
{
    $reasons = [];
    $sql = 'SELECT se.*, t.first_name, t.last_name FROM schedule_entries se
            JOIN schedules s ON s.id = se.schedule_id
            LEFT JOIN teachers t ON t.id = se.teacher_id
            WHERE s.school_id = ? AND se.day_of_week = ? AND se.period_no = ?';
    $params = [$schoolId, $entry['day_of_week'], $entry['period_no']];
    if ($ignoreId) {
        $sql .= ' AND se.id <> ?';
        $params[] = $ignoreId;
    }
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    foreach ($rows as $row) {
        if ((int) $row['class_id'] === (int) $entry['class_id'] && (int) ($entry['group_no'] ?? 0) === (int) $row['group_no']) {
            $reasons[] = 'Sinif həmin saatda başqa dərsdədir.';
        }
        if (!empty($entry['teacher_id']) && (int) $row['teacher_id'] === (int) $entry['teacher_id']) {
            $reasons[] = 'Müəllim bu saatda başqa sinifdə dərs keçir.';
        }
        if (!empty($entry['classroom_id']) && (int) $row['classroom_id'] === (int) $entry['classroom_id']) {
            $reasons[] = 'Seçilmiş kabinet həmin saatda doludur.';
        }
    }

    if (!empty($entry['teacher_id'])) {
        $t = $pdo->prepare('SELECT * FROM teachers WHERE id = ?');
        $t->execute([$entry['teacher_id']]);
        $teacher = $t->fetch();
        if ($teacher && !teacher_is_available($pdo, $teacher, (int) $entry['day_of_week'], (int) $entry['period_no'])) {
            $reasons[] = 'Müəllim seçilmiş saatda mövcud deyil.';
        }
    }

    return array_values(array_unique($reasons));
}
