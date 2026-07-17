import { notFound } from "next/navigation";
import { DEMO_COURSES } from "@/lib/demo-data";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

type Props = { params: Promise<{ slug: string }> };

export default async function KursDetailPage({ params }: Props) {
  const { slug } = await params;
  const course = DEMO_COURSES.find((c) => c.slug === slug);
  if (!course) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold">{course.title}</h1>
      <p className="mt-4 text-[var(--color-muted)]">{course.excerpt}</p>
      <div className="mt-8 rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-6">
        <p className="text-sm">Səviyyə: {course.level}</p>
        <p className="text-sm mt-1">Müddət: {course.duration}</p>
        <Link href="/qeydiyyat" className="inline-block mt-6">
          <Button variant="accent">Kursa qoşul</Button>
        </Link>
      </div>
    </div>
  );
}
