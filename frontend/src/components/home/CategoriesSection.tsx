import Link from "next/link";
import type { Category } from "@/lib/types";
import { SectionHeader } from "./ArticleSections";

export function CategoriesSection({ categories }: { categories: Category[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      <SectionHeader title="Kateqoriyalar" href="/kateqoriyalar" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/kateqoriyalar/${cat.slug}`}
            className="group relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-gradient-to-br from-primary/10 to-accent/5 p-6 transition hover:shadow-lg hover:border-primary/40"
          >
            <h3 className="font-display text-xl font-semibold group-hover:text-primary transition">{cat.name}</h3>
            {cat.description && (
              <p className="mt-2 text-sm text-[var(--color-muted)]">{cat.description}</p>
            )}
            {cat.postCount != null && (
              <p className="mt-4 text-xs font-medium text-primary">{cat.postCount} məqalə</p>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
