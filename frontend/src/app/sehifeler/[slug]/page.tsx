import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

const pages: Record<string, { title: string; body: string }> = {
  haqqimizda: {
    title: "Haqqımızda",
    body: "EduAz — Azərbaycan təhsil ekosistemi üçün yaradılmış müasir məzmun platformasıdır. Missiyamız keyfiyyətli təhsil resurslarını hər kəs üçün əlçatan etməkdir.",
  },
  elaqe: {
    title: "Əlaqə",
    body: "E-poçt: destek@eduaz.az\nÜnvan: Bakı, Azərbaycan\nİş saatları: B.e – Cümə, 09:00–18:00",
  },
  mexfilik: {
    title: "Məxfilik siyasəti",
    body: "Şəxsi məlumatlarınız yalnız xidmətin göstərilməsi və təhlükəsizlik məqsədləri ilə işlənir. Üçüncü tərəflərlə razılaşdırılmadan paylaşılmır.",
  },
};

export default async function StaticPage({ params }: Props) {
  const { slug } = await params;
  const page = pages[slug];
  if (!page) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold mb-6">{page.title}</h1>
      <div className="prose-az whitespace-pre-wrap text-[var(--color-muted)] leading-relaxed">{page.body}</div>
    </div>
  );
}
