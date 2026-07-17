import Link from "next/link";
import { ArticleCard } from "@/components/articles/ArticleCard";
import type { Article } from "@/lib/types";
import { ArrowRight } from "lucide-react";

export function SectionHeader({
  title,
  subtitle,
  href,
  linkLabel = "Hamısına bax",
}: {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold">{title}</h2>
        {subtitle && <p className="mt-1 text-[var(--color-muted)]">{subtitle}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-dark"
        >
          {linkLabel}
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export function FeaturedPosts({ articles }: { articles: Article[] }) {
  const featured = articles.filter((a) => a.isFeatured).slice(0, 3);
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      <SectionHeader title="Seçilmiş yazılar" subtitle="Redaksiya tərəfindən tövsiyə olunan məzmun" href="/meqaleler" />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {featured.map((a, i) => (
          <ArticleCard key={a.id} article={a} index={i} />
        ))}
      </div>
    </section>
  );
}

export function LatestArticles({ articles }: { articles: Article[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      <SectionHeader title="Son məqalələr" href="/meqaleler" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articles.slice(0, 6).map((a, i) => (
          <ArticleCard key={a.id} article={a} index={i} />
        ))}
      </div>
    </section>
  );
}

export function LatestNews({ articles }: { articles: Article[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 bg-[var(--card-bg)]/50 rounded-3xl mx-4 sm:mx-auto border border-[var(--color-border)]">
      <SectionHeader title="Son xəbərlər" subtitle="Platforma və təhsil dünyasından yeniliklər" href="/meqaleler" />
      <div className="grid gap-4">
        {articles.map((a) => (
          <Link
            key={a.id}
            href={`/meqaleler/${a.slug}`}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--card-bg)] p-4 hover:border-primary/30 transition"
          >
            <div>
              <h3 className="font-semibold">{a.title}</h3>
              <p className="text-sm text-[var(--color-muted)] line-clamp-1">{a.excerpt}</p>
            </div>
            <span className="text-xs text-[var(--color-muted)] shrink-0">{a.readingTime} dəq oxu</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function PopularPosts({ articles }: { articles: Article[] }) {
  const sorted = [...articles].sort((a, b) => (b.viewCount ?? 0) - (a.viewCount ?? 0)).slice(0, 4);
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      <SectionHeader title="Populyar yazılar" subtitle="Ən çox oxunan məqalələr" />
      <div className="grid gap-6 sm:grid-cols-2">
        {sorted.map((a, i) => (
          <ArticleCard key={a.id} article={a} index={i} />
        ))}
      </div>
    </section>
  );
}

export function TrendingArticles({ articles }: { articles: Article[] }) {
  const trending = [...articles].slice(0, 5);
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      <SectionHeader title="Trend mövzular" subtitle="Bu həftə diqqət çəkən məqalələr" />
      <ol className="space-y-3">
        {trending.map((a, i) => (
          <li key={a.id}>
            <Link
              href={`/meqaleler/${a.slug}`}
              className="flex items-start gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--card-bg)] p-4 hover:border-accent/40 transition"
            >
              <span className="font-display text-2xl font-bold text-accent/80">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="font-semibold">{a.title}</h3>
                <p className="text-sm text-[var(--color-muted)]">{a.category?.name}</p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
