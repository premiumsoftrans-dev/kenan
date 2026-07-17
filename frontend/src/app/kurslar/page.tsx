import type { Metadata } from "next";
import Link from "next/link";
import { DEMO_COURSES } from "@/lib/demo-data";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Kurslar",
};

export default function KurslarPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold mb-2">Kurslar</h1>
      <p className="text-[var(--color-muted)] mb-10">Onlayn təhsil proqramları</p>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {DEMO_COURSES.map((c) => (
          <Link
            key={c.id}
            href={`/kurslar/${c.slug}`}
            className="rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-6 hover:border-primary/40 transition"
          >
            <Badge variant="accent">{c.level}</Badge>
            <h2 className="font-display text-xl font-semibold mt-3">{c.title}</h2>
            <p className="mt-2 text-sm text-[var(--color-muted)]">{c.excerpt}</p>
            <p className="mt-4 text-xs text-[var(--color-muted)]">
              {c.duration} · {c.studentsCount} şagird
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
