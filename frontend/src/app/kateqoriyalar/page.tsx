import type { Metadata } from "next";
import Link from "next/link";
import { DEMO_CATEGORIES } from "@/lib/demo-data";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/lib/types";

export const metadata: Metadata = {
  title: "Kateqoriyalar",
};

async function loadCategories(): Promise<Category[]> {
  const data = await apiFetch<Category[]>("/categories");
  return data?.length ? data : DEMO_CATEGORIES;
}

export default async function KateqoriyalarPage() {
  const categories = await loadCategories();
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold mb-8">Kateqoriyalar</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/kateqoriyalar/${cat.slug}`}
            className="rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-6 hover:border-primary/40 transition"
          >
            <h2 className="font-display text-xl font-semibold">{cat.name}</h2>
            {cat.description && <p className="mt-2 text-sm text-[var(--color-muted)]">{cat.description}</p>}
            {cat.postCount != null && (
              <p className="mt-4 text-xs font-medium text-primary">{cat.postCount} məqalə</p>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
