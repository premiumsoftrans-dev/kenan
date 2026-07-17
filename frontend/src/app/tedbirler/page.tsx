import type { Metadata } from "next";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { Calendar, MapPin } from "lucide-react";

export const metadata: Metadata = {
  title: "Tədbirlər",
  description: "EduAz təhsil tədbirləri və təqvim",
};

type EventItem = {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  location?: string | null;
  startDate: string;
  endDate?: string | null;
  image?: string | null;
  isPublished?: boolean;
};

const DEMO_EVENTS: EventItem[] = [
  {
    id: "1",
    title: "Riyaziyyat olimpiadası hazırlığı",
    slug: "riyaziyyat-olimpiadasi",
    description: "Şagirdlər üçün pulsuz masterklass və sınaq imtahanı.",
    location: "Bakı, Nəsimi rayonu",
    startDate: new Date(Date.now() + 86400000 * 7).toISOString(),
  },
  {
    id: "2",
    title: "Müəllimlər üçün AI seminarı",
    slug: "muellim-ai-seminari",
    description: "Sinifdə süni intellektdən istifadə praktikaları.",
    location: "Onlayn (Zoom)",
    startDate: new Date(Date.now() + 86400000 * 14).toISOString(),
  },
  {
    id: "3",
    title: "Kitab festivalı — Təhsil günü",
    slug: "kitab-festivali",
    description: "Yerli müəlliflər və resurs kitabxanası tanıtımı.",
    location: "Milli Kitabxana",
    startDate: new Date(Date.now() + 86400000 * 21).toISOString(),
  },
];

export default async function TedbirlerPage() {
  const raw = await apiFetch<{ data?: EventItem[] } | EventItem[]>("/events?limit=20");
  const list = Array.isArray(raw) ? raw : raw?.data ?? [];
  const events = list.length ? list : DEMO_EVENTS;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl sm:text-4xl font-bold">Tədbirlər təqvimi</h1>
      <p className="mt-2 text-[var(--color-muted)] max-w-2xl">
        Seminarlar, olimpiadalar və təhsil festivallarını bir yerdə izləyin.
      </p>
      <div className="mt-10 space-y-4">
        {events.map((ev) => (
          <article
            key={ev.id}
            className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-5 hover:border-primary/40 transition"
          >
            <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Calendar className="h-5 w-5" />
              <span className="text-[10px] font-semibold mt-0.5">
                {new Date(ev.startDate).toLocaleDateString("az-AZ", { day: "2-digit", month: "short" })}
              </span>
            </div>
            <div className="flex-1">
              <h2 className="font-display text-xl font-semibold">{ev.title}</h2>
              {ev.description && (
                <p className="mt-1 text-sm text-[var(--color-muted)]">{ev.description}</p>
              )}
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-[var(--color-muted)]">
                <span>{formatDate(ev.startDate)}</span>
                {ev.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {ev.location}
                  </span>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-8 text-sm text-[var(--color-muted)]">
        Kurslara baxmaq üçün{" "}
        <Link href="/kurslar" className="text-primary underline">
          kurslar
        </Link>{" "}
        səhifəsinə keçin.
      </p>
    </div>
  );
}
