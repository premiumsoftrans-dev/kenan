import { ArticleCard } from "./ArticleCard";
import type { Article } from "@/lib/types";

export function RelatedArticles({ articles }: { articles: Article[] }) {
  if (!articles.length) return null;
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-bold mb-6">Oxşar məqalələr</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articles.slice(0, 3).map((a, i) => (
          <ArticleCard key={a.id} article={a} index={i} />
        ))}
      </div>
    </section>
  );
}
