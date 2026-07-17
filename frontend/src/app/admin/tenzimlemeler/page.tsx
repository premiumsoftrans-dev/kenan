"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { apiFetchClient, ApiClientError } from "@/lib/api";
import { Palette, Globe, Mail, Share2, Shield } from "lucide-react";

type ThemeSettings = {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontDisplay: string;
  headerStyle: string;
  footerStyle: string;
  darkModeDefault: string;
  cardRadius: string;
  animationLevel: string;
};

type GeneralSettings = {
  siteTitle: string;
  siteEmail: string;
  timezone: string;
  language: string;
  whatsapp: string;
  telegram: string;
  facebook: string;
  instagram: string;
  youtube: string;
  tiktok: string;
  address: string;
  phone: string;
  maintenanceMode: boolean;
};

const defaultTheme: ThemeSettings = {
  primaryColor: "#0d9488",
  secondaryColor: "#0f766e",
  accentColor: "#f97316",
  fontDisplay: "Fraunces",
  headerStyle: "sticky",
  footerStyle: "full",
  darkModeDefault: "system",
  cardRadius: "1rem",
  animationLevel: "medium",
};

const defaultGeneral: GeneralSettings = {
  siteTitle: "EduAz — Təhsil Dünyası",
  siteEmail: "info@edu.az",
  timezone: "Asia/Baku",
  language: "az",
  whatsapp: "",
  telegram: "",
  facebook: "",
  instagram: "",
  youtube: "",
  tiktok: "",
  address: "Bakı, Azərbaycan",
  phone: "+994 12 000 00 00",
  maintenanceMode: false,
};

function applyThemeLive(theme: ThemeSettings) {
  const root = document.documentElement;
  root.style.setProperty("--color-primary", theme.primaryColor);
  root.style.setProperty("--color-primary-dark", theme.secondaryColor);
  root.style.setProperty("--color-accent", theme.accentColor);
}

export default function TenzimlemelerPage() {
  const [tab, setTab] = useState<"general" | "theme" | "email" | "social">("general");
  const [theme, setTheme] = useState<ThemeSettings>(defaultTheme);
  const [general, setGeneral] = useState<GeneralSettings>(defaultGeneral);
  const [smtpHost, setSmtpHost] = useState("");
  const [smtpUser, setSmtpUser] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiFetchClient<Record<string, unknown>>("/settings").then((data) => {
      if (!data) return;
      if (data.theme && typeof data.theme === "object") {
        setTheme({ ...defaultTheme, ...(data.theme as ThemeSettings) });
      }
      if (data.general && typeof data.general === "object") {
        setGeneral({ ...defaultGeneral, ...(data.general as GeneralSettings) });
      }
      if (data.smtp && typeof data.smtp === "object") {
        const s = data.smtp as { host?: string; user?: string };
        setSmtpHost(s.host ?? "");
        setSmtpUser(s.user ?? "");
      }
    });
  }, []);

  useEffect(() => {
    applyThemeLive(theme);
  }, [theme]);

  const saveKey = async (key: string, value: unknown) => {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await apiFetchClient("/settings", {
        method: "POST",
        body: JSON.stringify({ key, value }),
      });
      setMessage("Parametrlər saxlanıldı");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Saxlanılmadı");
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: "general" as const, label: "Ümumi", icon: Globe },
    { id: "theme" as const, label: "Tema", icon: Palette },
    { id: "email" as const, label: "E-poçt", icon: Mail },
    { id: "social" as const, label: "Sosial", icon: Share2 },
  ];

  return (
    <div className="p-6 lg:p-10 max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Tənzimləmələr</h1>
        <p className="text-sm text-[var(--color-muted)] mt-1">
          Sayt, tema və inteqrasiyaları kod yazmadan idarə edin
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                tab === t.id
                  ? "bg-primary text-white"
                  : "bg-[var(--card-bg)] border border-[var(--color-border)] text-[var(--color-muted)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {message && <p className="text-sm text-primary">{message}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {tab === "general" && (
        <form
          className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-5"
          onSubmit={(e) => {
            e.preventDefault();
            saveKey("general", general);
          }}
        >
          <div>
            <label className="text-sm font-medium">Sayt adı</label>
            <Input
              className="mt-1"
              value={general.siteTitle}
              onChange={(e) => setGeneral({ ...general, siteTitle: e.target.value })}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">E-poçt</label>
              <Input
                className="mt-1"
                value={general.siteEmail}
                onChange={(e) => setGeneral({ ...general, siteEmail: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Telefon</label>
              <Input
                className="mt-1"
                value={general.phone}
                onChange={(e) => setGeneral({ ...general, phone: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Ünvan</label>
            <Input
              className="mt-1"
              value={general.address}
              onChange={(e) => setGeneral({ ...general, address: e.target.value })}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Vaxt qurşağı</label>
              <Input
                className="mt-1"
                value={general.timezone}
                onChange={(e) => setGeneral({ ...general, timezone: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Dil</label>
              <Input
                className="mt-1"
                value={general.language}
                onChange={(e) => setGeneral({ ...general, language: e.target.value })}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={general.maintenanceMode}
              onChange={(e) => setGeneral({ ...general, maintenanceMode: e.target.checked })}
            />
            <Shield className="h-4 w-4 text-accent" />
            Baxım rejimi
          </label>
          <Button type="submit" disabled={loading}>
            {loading ? "Saxlanılır..." : "Ümumi parametrləri saxla"}
          </Button>
        </form>
      )}

      {tab === "theme" && (
        <form
          className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-5"
          onSubmit={(e) => {
            e.preventDefault();
            saveKey("theme", theme);
          }}
        >
          <div className="grid grid-cols-3 gap-4">
            {(
              [
                ["primaryColor", "Əsas rəng"],
                ["secondaryColor", "İkinci rəng"],
                ["accentColor", "Vurğu"],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className="text-sm font-medium">{label}</label>
                <Input
                  type="color"
                  className="mt-1 h-12 w-full"
                  value={theme[key]}
                  onChange={(e) => setTheme({ ...theme, [key]: e.target.value })}
                />
              </div>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Header stili</label>
              <select
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--bg)] px-3 py-2.5 text-sm"
                value={theme.headerStyle}
                onChange={(e) => setTheme({ ...theme, headerStyle: e.target.value })}
              >
                <option value="sticky">Yapışqan</option>
                <option value="static">Statik</option>
                <option value="transparent">Şəffaf</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Animasiya</label>
              <select
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--bg)] px-3 py-2.5 text-sm"
                value={theme.animationLevel}
                onChange={(e) => setTheme({ ...theme, animationLevel: e.target.value })}
              >
                <option value="low">Aşağı</option>
                <option value="medium">Orta</option>
                <option value="high">Yüksək</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Kart radiusu</label>
            <Input
              className="mt-1"
              value={theme.cardRadius}
              onChange={(e) => setTheme({ ...theme, cardRadius: e.target.value })}
            />
          </div>
          <div
            className="rounded-2xl p-6 text-white"
            style={{
              background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
            }}
          >
            <p className="font-display text-2xl font-bold">Canlı önizləmə</p>
            <p className="mt-1 text-sm opacity-90">EduAz tema önizləməsi</p>
            <button
              type="button"
              className="mt-4 rounded-xl px-4 py-2 text-sm font-semibold"
              style={{ background: theme.accentColor }}
            >
              Nümunə düymə
            </button>
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? "Saxlanılır..." : "Temanı saxla"}
          </Button>
        </form>
      )}

      {tab === "email" && (
        <form
          className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-5"
          onSubmit={(e) => {
            e.preventDefault();
            saveKey("smtp", { host: smtpHost, user: smtpUser });
          }}
        >
          <div>
            <label className="text-sm font-medium">SMTP host</label>
            <Input className="mt-1" value={smtpHost} onChange={(e) => setSmtpHost(e.target.value)} placeholder="smtp.gmail.com" />
          </div>
          <div>
            <label className="text-sm font-medium">SMTP istifadəçi</label>
            <Input className="mt-1" value={smtpUser} onChange={(e) => setSmtpUser(e.target.value)} />
          </div>
          <Button type="submit" disabled={loading}>
            SMTP saxla
          </Button>
        </form>
      )}

      {tab === "social" && (
        <form
          className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-5"
          onSubmit={(e) => {
            e.preventDefault();
            saveKey("general", general);
          }}
        >
          {(
            [
              ["whatsapp", "WhatsApp"],
              ["telegram", "Telegram"],
              ["facebook", "Facebook"],
              ["instagram", "Instagram"],
              ["youtube", "YouTube"],
              ["tiktok", "TikTok"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="text-sm font-medium">{label}</label>
              <Input
                className="mt-1"
                value={general[key]}
                onChange={(e) => setGeneral({ ...general, [key]: e.target.value })}
                placeholder="https://..."
              />
            </div>
          ))}
          <Button type="submit" disabled={loading}>
            Sosial linkləri saxla
          </Button>
        </form>
      )}
    </div>
  );
}
