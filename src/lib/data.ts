export const weekDays = [
  "Bazar ertəsi",
  "Çərşənbə axşamı",
  "Çərşənbə",
  "Cümə axşamı",
  "Cümə",
] as const;

export type Lesson = {
  subject: string;
  teacher: string;
  room: string;
  group?: string;
  color: "blue" | "violet" | "green" | "orange" | "cyan" | "rose";
  locked?: boolean;
};

export const timeSlots = [
  { no: 1, time: "08:00–08:45" },
  { no: 2, time: "08:50–09:35" },
  { no: 3, time: "09:45–10:30" },
  { no: 4, time: "10:40–11:25" },
  { no: 5, time: "11:35–12:20" },
  { no: 6, time: "12:25–13:10" },
] as const;

export const schedule: Record<string, Lesson[]> = {
  "0-0": [{ subject: "Azərbaycan dili", teacher: "A. Məmmədova", room: "204", color: "blue", locked: true }],
  "0-1": [{ subject: "Riyaziyyat", teacher: "E. Əliyev", room: "204", color: "violet" }],
  "0-2": [{ subject: "İngilis dili", teacher: "N. Həsənli", room: "301", group: "Qrup 1", color: "green" }, { subject: "İngilis dili", teacher: "S. Rzayeva", room: "302", group: "Qrup 2", color: "green" }],
  "0-3": [{ subject: "Təbiət", teacher: "L. Quliyeva", room: "204", color: "cyan" }],
  "0-4": [{ subject: "Fiziki tərbiyə", teacher: "R. İsmayılov", room: "İdman zalı", color: "orange" }],
  "1-0": [{ subject: "Riyaziyyat", teacher: "E. Əliyev", room: "204", color: "violet" }],
  "1-1": [{ subject: "Azərbaycan dili", teacher: "A. Məmmədova", room: "204", color: "blue" }],
  "1-2": [{ subject: "İnformatika", teacher: "T. Cəfərov", room: "İT-1", group: "Qrup 1", color: "cyan" }, { subject: "İnformatika", teacher: "Z. Abdullayeva", room: "İT-2", group: "Qrup 2", color: "cyan" }],
  "1-3": [{ subject: "Tarix", teacher: "V. Səfərov", room: "204", color: "rose" }],
  "1-4": [{ subject: "Musiqi", teacher: "G. Əsgərova", room: "105", color: "orange" }],
  "2-0": [{ subject: "İngilis dili", teacher: "N. Həsənli", room: "301", group: "Qrup 1", color: "green" }, { subject: "İngilis dili", teacher: "S. Rzayeva", room: "302", group: "Qrup 2", color: "green" }],
  "2-1": [{ subject: "Təbiət", teacher: "L. Quliyeva", room: "204", color: "cyan" }],
  "2-2": [{ subject: "Azərbaycan dili", teacher: "A. Məmmədova", room: "204", color: "blue" }],
  "2-3": [{ subject: "Riyaziyyat", teacher: "E. Əliyev", room: "204", color: "violet", locked: true }],
  "2-4": [{ subject: "Texnologiya", teacher: "K. Məlikov", room: "Emalatxana", color: "orange" }],
  "3-0": [{ subject: "Tarix", teacher: "V. Səfərov", room: "204", color: "rose" }],
  "3-1": [{ subject: "İngilis dili", teacher: "N. Həsənli", room: "301", group: "Qrup 1", color: "green" }, { subject: "İngilis dili", teacher: "S. Rzayeva", room: "302", group: "Qrup 2", color: "green" }],
  "3-2": [{ subject: "Riyaziyyat", teacher: "E. Əliyev", room: "204", color: "violet" }],
  "3-3": [{ subject: "Azərbaycan dili", teacher: "A. Məmmədova", room: "204", color: "blue" }],
  "4-0": [{ subject: "Təbiət", teacher: "L. Quliyeva", room: "204", color: "cyan" }],
  "4-1": [{ subject: "Fiziki tərbiyə", teacher: "R. İsmayılov", room: "İdman zalı", color: "orange" }],
  "4-2": [{ subject: "Tarix", teacher: "V. Səfərov", room: "204", color: "rose" }],
  "4-3": [{ subject: "Riyaziyyat", teacher: "E. Əliyev", room: "204", color: "violet" }],
  "4-4": [{ subject: "Azərbaycan dili", teacher: "A. Məmmədova", room: "204", color: "blue" }],
  "5-0": [{ subject: "Təsviri incəsənət", teacher: "M. Nəcəfli", room: "108", color: "rose" }],
  "5-2": [{ subject: "Sinif saatı", teacher: "A. Məmmədova", room: "204", color: "blue" }],
};

export const teachers = [
  { name: "Aynur Məmmədova", subject: "Azərbaycan dili", load: 22, max: 24, status: "Aktiv", initials: "AM", color: "#2563eb" },
  { name: "Elçin Əliyev", subject: "Riyaziyyat", load: 24, max: 24, status: "Aktiv", initials: "EƏ", color: "#7c3aed" },
  { name: "Nigar Həsənli", subject: "İngilis dili", load: 18, max: 24, status: "Aktiv", initials: "NH", color: "#059669" },
  { name: "Leyla Quliyeva", subject: "Təbiət", load: 20, max: 24, status: "Aktiv", initials: "LQ", color: "#0891b2" },
  { name: "Rauf İsmayılov", subject: "Fiziki tərbiyə", load: 25, max: 24, status: "Artıq yük", initials: "Rİ", color: "#ea580c" },
];

export const classes = [
  { name: "5A", students: 26, language: "Azərbaycan", shift: "I növbə", teacher: "Aynur Məmmədova", progress: 100 },
  { name: "5B", students: 24, language: "Azərbaycan", shift: "I növbə", teacher: "Leyla Quliyeva", progress: 92 },
  { name: "6A", students: 28, language: "Azərbaycan", shift: "I növbə", teacher: "Vüsal Səfərov", progress: 100 },
  { name: "7A", students: 25, language: "Rus", shift: "I növbə", teacher: "Nigar Həsənli", progress: 84 },
  { name: "8A", students: 27, language: "Azərbaycan", shift: "II növbə", teacher: "Elçin Əliyev", progress: 96 },
  { name: "9A", students: 23, language: "Azərbaycan", shift: "II növbə", teacher: "Rauf İsmayılov", progress: 78 },
];
