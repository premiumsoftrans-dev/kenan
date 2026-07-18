import { notFound } from "next/navigation";
import { DEMO_CATEGORIES, DEMO_ARTICLES } from "@/lib/demo-data";
import { ArticleCard } from "@/components/articles/ArticleCard";

type Props = { params: Promise<{ slug: string }> };

export default async function CategoryDetailPage({ params }: Props) {
  const { slug } = await params;
  const cat = DEMO_CATEGORIES.find((c) => c.slug === slug);
  if (!cat) notFound();
  const articles = DEMO_ARTICLES.filter((a) => a.category?.slug === slug);
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold">{cat.name}</h1>
      <p className="text-[var(--color-muted)] mt-2 mb-10">{cat.description ?? "Bu kateqoriyada məqalələr"}</p>
      {articles.length === 0 ? (
        <p className="text-[var(--color-muted)]">Hələ məqalə yoxdur. Tezliklə əlavə olunacaq.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a, i) => (
            <ArticleCard key={a.id} article={a} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
