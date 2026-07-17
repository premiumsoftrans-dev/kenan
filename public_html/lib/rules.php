<?php
declare(strict_types=1);

function should_split_class(PDO $pdo, ?int $schoolId, int $studentCount, string $subjectCode, int $grade, string $instructionLanguage): bool
{
    if ($studentCount < 20) {
        return false;
    }

    $stmt = $pdo->prepare('SELECT * FROM split_rules WHERE is_active = 1 AND subject_code = ? AND (school_id IS NULL OR school_id = ?) ORDER BY school_id DESC');
    $stmt->execute([$subjectCode, $schoolId]);
    $rules = $stmt->fetchAll();
    if (!$rules) {
        // fallback hard-coded engine
        if (in_array($subjectCode, ['foreign_language', 'second_foreign_language'], true)) return true;
        if ($subjectCode === 'azerbaijani_as_state_language' && $instructionLanguage !== 'az') return true;
        if ($subjectCode === 'physical_education' && $grade >= 5 && $grade <= 11) return true;
        if ($subjectCode === 'technology' && $grade >= 5 && $grade <= 9) return true;
        if ($subjectCode === 'informatics' && $grade >= 10 && $grade <= 11) return true;
        return false;
    }

    foreach ($rules as $rule) {
        if ($studentCount < (int) $rule['minimum_students']) continue;
        if ($rule['minimum_grade'] !== null && $grade < (int) $rule['minimum_grade']) continue;
        if ($rule['maximum_grade'] !== null && $grade > (int) $rule['maximum_grade']) continue;
        if (!empty($rule['excluded_languages'])) {
            $excluded = array_map('trim', explode(',', (string) $rule['excluded_languages']));
            if (in_array($instructionLanguage, $excluded, true)) continue;
        }
        return true;
    }
    return false;
}

function is_special_course_applicable(array $context): bool
{
    $code = $context['code'];
    $grade = (int) $context['grade'];
    $semester = (int) ($context['semester'] ?? 0);
    $lang = $context['instruction_language'] ?? 'az';
    $mine = !empty($context['mine_risk_area']);
    $minority = !empty($context['minority_group']);
    $lezgi = !empty($context['lezgi_enabled']);

    return match ($code) {
        'second_foreign_language' => $lang === 'az' ? ($grade >= 5 && $grade <= 11) : ($grade >= 10 && $grade <= 11),
        'mine_safety' => $mine && $grade === 6 && $semester === 2,
        'common_turkic_history' => $grade === 8,
        'victory_history' => $grade === 9,
        'chess' => $grade >= 2 && $grade <= 4,
        'mother_tongue' => $grade >= 1 && $grade <= 4 && $minority,
        'lezgi_language' => $lezgi,
        default => false,
    };
}
