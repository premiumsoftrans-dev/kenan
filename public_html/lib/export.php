<?php
declare(strict_types=1);

function export_schedule_html(PDO $pdo, array $config, int $schoolId, int $classId, ?int $scheduleId = null): string
{
    $school = $pdo->prepare('SELECT * FROM schools WHERE id = ?');
    $school->execute([$schoolId]);
    $s = $school->fetch();

    $class = $pdo->prepare('SELECT * FROM class_groups WHERE id = ? AND school_id = ?');
    $class->execute([$classId, $schoolId]);
    $c = $class->fetch();
    if (!$c) {
        return 'Sinif tapılmadı';
    }

    if (!$scheduleId) {
        $sch = $pdo->prepare('SELECT id FROM schedules WHERE school_id = ? ORDER BY id DESC LIMIT 1');
        $sch->execute([$schoolId]);
        $scheduleId = (int) ($sch->fetchColumn() ?: 0);
    }

    $slots = $pdo->prepare('SELECT * FROM time_slots WHERE school_id = ? ORDER BY period_no');
    $slots->execute([$schoolId]);
    $timeSlots = $slots->fetchAll();

    $entries = [];
    if ($scheduleId) {
        $st = $pdo->prepare('SELECT se.*, t.first_name, t.last_name, t.patronymic FROM schedule_entries se LEFT JOIN teachers t ON t.id = se.teacher_id WHERE se.schedule_id = ? AND se.class_id = ?');
        $st->execute([$scheduleId, $classId]);
        foreach ($st->fetchAll() as $row) {
            $key = $row['period_no'] . '-' . $row['day_of_week'];
            $entries[$key][] = $row;
        }
    }

    $order = $config['ministry_order'];
    $days = week_days();
    $html = '<!DOCTYPE html><html lang="az"><head><meta charset="utf-8"><title>Dərs cədvəli</title>';
    $html .= '<style>
      body{font-family:DejaVu Sans,Arial,sans-serif;color:#111;font-size:12px}
      h1,h2,h3{margin:4px 0;text-align:center}
      .meta{text-align:center;margin-bottom:12px}
      table{border-collapse:collapse;width:100%}
      th,td{border:1px solid #333;padding:6px;vertical-align:top}
      th{background:#eee}
      .small{font-size:11px;color:#333}
      @page{size:A4 landscape;margin:12mm}
      @media print{.no-print{display:none}}
    </style></head><body>';
    $html .= '<div class="no-print" style="margin-bottom:12px"><button onclick="window.print()">Çap / PDF saxla</button></div>';
    $html .= '<h3>' . e($order['title']) . '</h3>';
    $html .= '<h2>' . e($s['full_name'] ?? '') . '</h2>';
    $html .= '<h3>' . e(($s['academic_year'] ?? '2025–2026') . '-cı tədris ili üçün dərs cədvəli') . '</h3>';
    $html .= '<div class="meta">Sinif: <b>' . e($c['name']) . '</b> | Tədris dili: <b>' . e($c['instruction_language']) . '</b> | Növbə: <b>' . e((string) $c['shift_no']) . '</b><br>';
    $html .= 'Əmr: ' . e($order['number']) . ' / ' . e($order['date']) . '</div>';
    $html .= '<table><thead><tr><th>Saat</th>';
    foreach ($days as $d) $html .= '<th>' . e($d) . '</th>';
    $html .= '</tr></thead><tbody>';
    foreach ($timeSlots as $slot) {
        $html .= '<tr><td>' . e($slot['start_time'] . '–' . $slot['end_time']) . '</td>';
        foreach ($days as $dayNum => $dayName) {
            $key = $slot['period_no'] . '-' . $dayNum;
            $cells = $entries[$key] ?? [];
            $html .= '<td>';
            if (!$cells) {
                $html .= '&nbsp;';
            } else {
                foreach ($cells as $cell) {
                    $teacher = trim(($cell['last_name'] ?? '') . ' ' . ($cell['first_name'] ?? '') . ' ' . ($cell['patronymic'] ?? ''));
                    $html .= '<div><b>' . e($cell['subject_name']) . '</b>';
                    if ((int) $cell['group_no'] > 0) $html .= ' (Qrup ' . (int) $cell['group_no'] . ')';
                    $html .= '<div class="small">' . e($teacher) . '</div></div>';
                }
            }
            $html .= '</td>';
        }
        $html .= '</tr>';
    }
    $html .= '</tbody></table></body></html>';
    return $html;
}

function export_schedule_docx_like(string $html, string $filename): void
{
    // Word-compatible HTML document (opens in Microsoft Word / LibreOffice)
    header('Content-Type: application/msword; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('Cache-Control: max-age=0');
    echo "\xEF\xBB\xBF"; // UTF-8 BOM for Azerbaijani letters
    echo $html;
    exit;
}
