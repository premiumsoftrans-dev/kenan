export type SubjectCode =
  | "foreign_language"
  | "second_foreign_language"
  | "azerbaijani_as_state_language"
  | "physical_education"
  | "technology"
  | "informatics"
  | string;

export interface SplitRuleInput {
  studentCount: number;
  subjectCode: SubjectCode;
  grade: number;
  instructionLanguage: string;
}

export type ConfigurableSplitRule = {
  id: string;
  subjectCodes: string[];
  minimumStudents: number;
  minimumGrade?: number;
  maximumGrade?: number;
  excludedLanguages?: string[];
  active: boolean;
};

// İstehsal versiyasında bu konfiqurasiya CurriculumVersion-a bağlı verilənlər
// bazası qeydlərindən yüklənir. Buradakı dəyərlər ilkin normativ seed-dir.
export const defaultSplitRules: ConfigurableSplitRule[] = [
  {
    id: "languages",
    subjectCodes: ["foreign_language", "second_foreign_language"],
    minimumStudents: 20,
    active: true,
  },
  {
    id: "state-language",
    subjectCodes: ["azerbaijani_as_state_language"],
    minimumStudents: 20,
    excludedLanguages: ["az"],
    active: true,
  },
  {
    id: "physical-education",
    subjectCodes: ["physical_education"],
    minimumStudents: 20,
    minimumGrade: 5,
    maximumGrade: 11,
    active: true,
  },
  {
    id: "technology",
    subjectCodes: ["technology"],
    minimumStudents: 20,
    minimumGrade: 5,
    maximumGrade: 9,
    active: true,
  },
  {
    id: "informatics",
    subjectCodes: ["informatics"],
    minimumStudents: 20,
    minimumGrade: 10,
    maximumGrade: 11,
    active: true,
  },
];

export function shouldSplitClass(
  input: SplitRuleInput,
  rules: ConfigurableSplitRule[] = defaultSplitRules,
): boolean {
  return rules.some((rule) => {
    if (!rule.active || !rule.subjectCodes.includes(input.subjectCode)) return false;
    if (input.studentCount < rule.minimumStudents) return false;
    if (rule.minimumGrade !== undefined && input.grade < rule.minimumGrade) return false;
    if (rule.maximumGrade !== undefined && input.grade > rule.maximumGrade) return false;
    if (rule.excludedLanguages?.includes(input.instructionLanguage)) return false;
    return true;
  });
}

export type SpecialCourseContext = {
  code: string;
  grade: number;
  semester: 1 | 2;
  instructionLanguage: string;
  mineRiskArea: boolean;
  minorityGroup: boolean;
  lezgiEnabled: boolean;
};

export function isSpecialCourseApplicable(context: SpecialCourseContext): boolean {
  switch (context.code) {
    case "second_foreign_language":
      return context.instructionLanguage === "az"
        ? context.grade >= 5 && context.grade <= 11
        : context.grade >= 10 && context.grade <= 11;
    case "mine_safety":
      return context.mineRiskArea && context.grade === 6 && context.semester === 2;
    case "common_turkic_history":
      return context.grade === 8;
    case "victory_history":
      return context.grade === 9;
    case "chess":
      return context.grade >= 2 && context.grade <= 4;
    case "mother_tongue":
      return context.grade >= 1 && context.grade <= 4 && context.minorityGroup;
    case "lezgi_language":
      return context.lezgiEnabled;
    default:
      return false;
  }
}

export type ConflictReason =
  | "teacher_busy"
  | "room_busy"
  | "class_busy"
  | "teacher_unavailable";

export const conflictMessages: Record<ConflictReason, string> = {
  teacher_busy: "Müəllim bu saatda başqa sinifdə dərs keçir.",
  room_busy: "Seçilmiş kabinet həmin saatda doludur.",
  class_busy: "Sinif həmin saatda başqa dərsdədir.",
  teacher_unavailable: "Müəllim seçilmiş saatda mövcud deyil.",
};
