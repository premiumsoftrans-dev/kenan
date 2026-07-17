"use client";

import {
  Activity,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  Download,
  FileBarChart,
  GraduationCap,
  LayoutDashboard,
  LockKeyhole,
  Menu,
  MoreHorizontal,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { classes, schedule, teachers, timeSlots, weekDays, type Lesson } from "@/lib/data";

type Section = "dashboard" | "schedule" | "teachers" | "classes";

const nav = [
  { label: "İdarə paneli", icon: LayoutDashboard, section: "dashboard" as Section },
  { label: "Məktəb", icon: Building2 },
  { label: "Siniflər", icon: GraduationCap, section: "classes" as Section, badge: "28" },
  { label: "Müəllimlər", icon: Users, section: "teachers" as Section },
  { label: "Fənlər", icon: BookOpen },
  { label: "Kabinetlər", icon: Building2 },
  { label: "Tədris planı", icon: ClipboardList },
  { label: "Dərs cədvəli", icon: CalendarDays, section: "schedule" as Section },
  { label: "Dərsdənkənar", icon: Activity },
  { label: "Hesabatlar", icon: FileBarChart },
];

const pageMeta: Record<Section, { title: string; subtitle: string }> = {
  dashboard: { title: "İdarə paneli", subtitle: "Məktəbinizin tədris prosesinə ümumi baxış" },
  schedule: { title: "Dərs cədvəli", subtitle: "Cədvəli yaradın, yoxlayın və təsdiqləyin" },
  teachers: { title: "Müəllimlər", subtitle: "Müəllim heyəti və həftəlik dərs yükü" },
  classes: { title: "Siniflər", subtitle: "Siniflər, qruplar və tədris məlumatları" },
};

function Sidebar({
  active,
  onChange,
  open,
  onClose,
}: {
  active: Section;
  onChange: (section: Section) => void;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <>
      {open && <button className="mobile-overlay" aria-label="Menyunu bağla" onClick={onClose} />}
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><CalendarDays size={23} /></div>
          <div><strong>TədrisPlan</strong><span>Dərs cədvəli sistemi</span></div>
          <button className="icon-btn sidebar-close" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="school-mini">
          <div className="school-logo">№</div>
          <div><strong>132–134 nömrəli</strong><span>Təhsil Kompleksi</span></div>
          <ChevronDown size={16} />
        </div>
        <nav className="nav-list">
          <p>ƏSAS MENYU</p>
          {nav.map((item) => {
            const Icon = item.icon;
            const selected = item.section === active;
            return (
              <button
                key={item.label}
                className={`nav-item ${selected ? "active" : ""}`}
                onClick={() => {
                  if (item.section) onChange(item.section);
                  onClose();
                }}
              >
                <Icon size={19} /><span>{item.label}</span>
                {item.badge && <em>{item.badge}</em>}
              </button>
            );
          })}
        </nav>
        <div className="nav-bottom">
          <button className="nav-item"><Bell size={19} /><span>Bildirişlər</span><b>3</b></button>
          <button className="nav-item"><Settings size={19} /><span>Parametrlər</span></button>
          <div className="profile">
            <div className="avatar">NA</div>
            <div><strong>Nərgiz Abbasova</strong><span>Məktəb administratoru</span></div>
            <MoreHorizontal size={18} />
          </div>
        </div>
      </aside>
    </>
  );
}

function Header({ section, onMenu }: { section: Section; onMenu: () => void }) {
  const meta = pageMeta[section];
  return (
    <header className="topbar">
      <button className="icon-btn menu-button" onClick={onMenu}><Menu size={22} /></button>
      <div className="page-title"><h1>{meta.title}</h1><p>{meta.subtitle}</p></div>
      <div className="top-actions">
        <label className="global-search"><Search size={18} /><input placeholder="Axtar..." /></label>
        <button className="notification-button"><Bell size={20} /><span /></button>
        <div className="year-select"><CalendarDays size={17} /><span>2025–2026</span><ChevronDown size={15} /></div>
      </div>
    </header>
  );
}

function StatCard({
  icon: Icon, label, value, detail, tone,
}: {
  icon: typeof Users; label: string; value: string; detail: string; tone: string;
}) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={21} /></div>
      <span className="stat-label">{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function Dashboard({ goSchedule }: { goSchedule: () => void }) {
  return (
    <div className="content-stack">
      <section className="welcome-card">
        <div>
          <span className="eyebrow"><Sparkles size={14} /> Yeni tədris ili</span>
          <h2>Sabahınız xeyir, Nərgiz xanım!</h2>
          <p>2025–2026-cı tədris ili üçün cədvəliniz <b>94% tamamlanıb.</b> Yalnız 3 konflikt həll edilməlidir.</p>
          <div className="welcome-actions">
            <button className="button primary" onClick={goSchedule}><CalendarDays size={17} /> Cədvələ keç</button>
            <button className="button light"><FileBarChart size={17} /> Hesabata bax</button>
          </div>
        </div>
        <div className="progress-orbit">
          <div className="orbit-ring"><strong>94%</strong><span>tamamlanıb</span></div>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard icon={GraduationCap} label="Ümumi sinif" value="28" detail="I–XI siniflər" tone="blue" />
        <StatCard icon={Users} label="Müəllimlər" value="64" detail="61 aktiv müəllim" tone="violet" />
        <StatCard icon={BookOpen} label="Həftəlik dərs saatı" value="842" detail="791 saat yerləşdirilib" tone="green" />
        <StatCard icon={CircleAlert} label="Aktiv konflikt" value="3" detail="Diqqət tələb edir" tone="orange" />
      </section>

      <section className="dashboard-grid">
        <article className="panel schedule-progress-panel">
          <div className="panel-head">
            <div><h3>Cədvəllərin tamamlanması</h3><p>Siniflər üzrə yerləşdirilmə vəziyyəti</p></div>
            <button className="text-button" onClick={goSchedule}>Hamısına bax <ChevronRight size={16} /></button>
          </div>
          <div className="progress-list">
            {classes.slice(0, 5).map((item) => (
              <div className="progress-row" key={item.name}>
                <div className="class-badge">{item.name}</div>
                <div className="progress-info">
                  <div><strong>{item.name} sinfi</strong><span>{item.progress === 100 ? "Tamamlanıb" : `${Math.round(item.progress * .34)}/34 saat`}</span></div>
                  <div className="progress-track"><span style={{ width: `${item.progress}%` }} /></div>
                </div>
                <b className={item.progress === 100 ? "done" : ""}>{item.progress}%</b>
              </div>
            ))}
          </div>
        </article>

        <article className="panel alerts-panel">
          <div className="panel-head"><div><h3>Diqqət tələb edənlər</h3><p>Konflikt və xəbərdarlıqlar</p></div><span className="count-badge">3</span></div>
          <div className="alert-item critical">
            <div><CircleAlert size={19} /></div><section><strong>Müəllim vaxt konflikti</strong><p>Elçin Əliyev — Çərşənbə, 3-cü dərs</p><button>Həll et <ChevronRight size={14} /></button></section>
          </div>
          <div className="alert-item warning">
            <div><Zap size={19} /></div><section><strong>Dərs yükü normadan artıqdır</strong><p>Rauf İsmayılov — 25/24 saat</p><button>Nəzərdən keçir <ChevronRight size={14} /></button></section>
          </div>
          <div className="alert-item info">
            <div><BookOpen size={19} /></div><section><strong>2 saat yerləşdirilməyib</strong><p>7A — İkinci xarici dil</p><button>Cədvələ keç <ChevronRight size={14} /></button></section>
          </div>
        </article>
      </section>

      <section className="dashboard-grid bottom-grid">
        <article className="panel quick-panel">
          <div className="panel-head"><div><h3>Sürətli əməliyyatlar</h3><p>Tez-tez istifadə olunan alətlər</p></div></div>
          <div className="quick-actions">
            <button onClick={goSchedule}><span className="quick-icon blue"><Sparkles size={21} /></span><strong>Avtomatik cədvəl yarat</strong><small>Məhdudiyyətlərə uyğun optimal cədvəl</small></button>
            <button><span className="quick-icon violet"><Users size={21} /></span><strong>Müəllim əlavə et</strong><small>Yeni müəllim məlumatları</small></button>
            <button><span className="quick-icon green"><GraduationCap size={21} /></span><strong>Sinif əlavə et</strong><small>Yeni sinif və ya qrup</small></button>
          </div>
        </article>
        <article className="panel activity-panel">
          <div className="panel-head"><div><h3>Son dəyişikliklər</h3><p>Komandanızın fəaliyyəti</p></div><button className="text-button">Tarixçə</button></div>
          {[
            ["AM", "Aynur Məmmədova", "5A cədvəlində dəyişiklik etdi", "12 dəq əvvəl"],
            ["EƏ", "Elçin Əliyev", "Mövcudluq saatlarını yenilədi", "1 saat əvvəl"],
            ["NA", "Siz", "6A cədvəlini təsdiqlədiniz", "Dünən, 16:42"],
          ].map(([initials, name, action, time]) => (
            <div className="activity-row" key={action}><div className="tiny-avatar">{initials}</div><div><p><strong>{name}</strong> {action}</p><span>{time}</span></div></div>
          ))}
        </article>
      </section>
    </div>
  );
}

function LessonCard({ lesson }: { lesson: Lesson }) {
  return (
    <div className={`lesson lesson-${lesson.color}`}>
      <div><strong>{lesson.subject}</strong>{lesson.locked && <LockKeyhole size={12} />}</div>
      <span>{lesson.teacher}</span>
      <small>{lesson.room}{lesson.group ? ` · ${lesson.group}` : ""}</small>
    </div>
  );
}

function ScheduleView() {
  const [isGenerating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [view, setView] = useState("Sinif üzrə");

  useEffect(() => {
    if (!isGenerating) return;
    const timer = window.setTimeout(() => {
      setGenerating(false);
      setGenerated(true);
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [isGenerating]);

  return (
    <div className="content-stack">
      {generated && <div className="toast"><span><Check size={17} /></span><div><strong>Cədvəl uğurla yaradıldı</strong><p>Bütün sərt məhdudiyyətlər təmin edildi.</p></div><button onClick={() => setGenerated(false)}><X size={16} /></button></div>}
      <section className="schedule-toolbar panel">
        <div className="view-tabs">
          {["Sinif üzrə", "Müəllim üzrə", "Kabinet üzrə"].map((item) => <button key={item} className={view === item ? "selected" : ""} onClick={() => setView(item)}>{item}</button>)}
        </div>
        <div className="toolbar-actions">
          <button className="button light"><Printer size={16} /> <span>Çap</span></button>
          <button className="button light"><Download size={16} /> <span>İxrac</span><ChevronDown size={14} /></button>
          <button className="button primary" disabled={isGenerating} onClick={() => setGenerating(true)}>
            {isGenerating ? <RefreshCw className="spin" size={17} /> : <Sparkles size={17} />}
            {isGenerating ? "Cədvəl hazırlanır..." : "Avtomatik generasiya"}
          </button>
        </div>
      </section>

      <section className="schedule-meta">
        <div className="filter-card panel">
          <label>Sinif</label><button><span className="class-dot">5A</span><strong>5A sinfi</strong><ChevronDown size={16} /></button>
        </div>
        <div className="status-card panel"><span className="status-icon"><ShieldCheck size={19} /></span><div><label>Status</label><strong>Yoxlanılır</strong></div><span className="status-pill">94% tamamlanıb</span></div>
        <div className="meta-info panel"><div><span>Tədris dili</span><strong>Azərbaycan dili</strong></div><i /><div><span>Növbə</span><strong>I növbə</strong></div><i /><div><span>Həftəlik</span><strong>32 / 34 saat</strong></div></div>
      </section>

      <section className="schedule-container panel">
        <div className="schedule-head">
          <div><h3>5A sinfinin həftəlik cədvəli</h3><p>Dərsi seçərək və sürükləyərək yerini dəyişə bilərsiniz</p></div>
          <div className="legend"><span><i className="legend-locked" /> Kilidli dərs</span><span><i className="legend-split" /> Qrup dərsi</span></div>
        </div>
        <div className="schedule-scroll">
          <div className="schedule-grid">
            <div className="grid-corner">Saat</div>
            {weekDays.map((day, i) => <div className="day-head" key={day}><strong>{day}</strong><span>{14 + i} oktyabr</span></div>)}
            {timeSlots.map((slot, row) => (
              <div className="schedule-row" key={slot.no} style={{ gridRow: row + 2 }}>
                <div className="time-cell"><b>{slot.no}</b><span>{slot.time}</span></div>
                {weekDays.map((day, col) => {
                  const lessons = schedule[`${row}-${col}`] ?? [];
                  return <div className={`lesson-cell ${lessons.length > 1 ? "split-cell" : ""}`} key={day}>{lessons.map((lesson, index) => <LessonCard key={`${lesson.teacher}-${index}`} lesson={lesson} />)}</div>;
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="schedule-footer"><span><Check size={15} /> Son avtomatik yadda saxlama: 12:42</span><div><button className="button light">Dəyişiklikləri geri al</button><button className="button dark">Təsdiqə göndər</button></div></div>
      </section>
    </div>
  );
}

function TeachersView() {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => teachers.filter((t) => `${t.name} ${t.subject}`.toLocaleLowerCase("az").includes(query.toLocaleLowerCase("az"))), [query]);
  return (
    <div className="content-stack">
      <section className="list-toolbar panel">
        <label className="list-search"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Müəllim axtar..." /></label>
        <div><button className="button light"><Download size={16} /> İxrac et</button><button className="button primary"><Plus size={17} /> Müəllim əlavə et</button></div>
      </section>
      <section className="list-panel panel">
        <div className="table-head teacher-table"><span>Müəllim</span><span>Fənn</span><span>Dərs yükü</span><span>Status</span><span /></div>
        {filtered.map((teacher) => (
          <div className="table-row teacher-table" key={teacher.name}>
            <div className="person-cell"><span className="person-avatar" style={{ background: teacher.color }}>{teacher.initials}</span><div><strong>{teacher.name}</strong><small>Əsas iş yeri</small></div></div>
            <span>{teacher.subject}</span>
            <div className="load-cell"><div><strong>{teacher.load}</strong><span> / {teacher.max} saat</span></div><div className="mini-track"><i style={{ width: `${Math.min(teacher.load / teacher.max * 100, 100)}%`, background: teacher.load > teacher.max ? "#ef4444" : teacher.color }} /></div></div>
            <span className={`teacher-status ${teacher.load > teacher.max ? "over" : ""}`}>{teacher.status}</span>
            <button className="icon-btn"><MoreHorizontal size={19} /></button>
          </div>
        ))}
      </section>
    </div>
  );
}

function ClassesView() {
  return (
    <div className="content-stack">
      <section className="list-toolbar panel"><div className="view-tabs"><button className="selected">Aktiv siniflər</button><button>Arxiv</button></div><div><button className="button light"><Download size={16} /> İmport</button><button className="button primary"><Plus size={17} /> Sinif əlavə et</button></div></section>
      <section className="class-cards">
        {classes.map((item) => (
          <article className="class-card panel" key={item.name}>
            <div className="class-card-top"><span className="large-class-badge">{item.name}</span><button className="icon-btn"><MoreHorizontal size={19} /></button></div>
            <h3>{item.name} sinfi</h3><p>{item.teacher}</p>
            <div className="class-details"><span><Users size={15} /> {item.students} şagird</span><span><BookOpen size={15} /> {item.language}</span><span><CalendarDays size={15} /> {item.shift}</span></div>
            <div className="class-completion"><div><span>Cədvəlin tamamlanması</span><strong>{item.progress}%</strong></div><div className="progress-track"><i style={{ width: `${item.progress}%` }} /></div></div>
            <button className="class-action">Sinif məlumatlarına bax <ChevronRight size={16} /></button>
          </article>
        ))}
      </section>
    </div>
  );
}

export default function Home() {
  const [section, setSection] = useState<Section>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="app-shell">
      <Sidebar active={section} onChange={setSection} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="main">
        <Header section={section} onMenu={() => setSidebarOpen(true)} />
        <div className="page-content">
          {section === "dashboard" && <Dashboard goSchedule={() => setSection("schedule")} />}
          {section === "schedule" && <ScheduleView />}
          {section === "teachers" && <TeachersView />}
          {section === "classes" && <ClassesView />}
        </div>
      </main>
    </div>
  );
}
