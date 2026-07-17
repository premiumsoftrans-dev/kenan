import type { Metadata } from "next";
import { apiFetch } from "@/lib/api";
import type { Article, PaginatedResponse } from "@/lib/types";
import { DEMO_ARTICLES, mergeArticles } from "@/lib/demo-data";
import { ArticleCard } from "@/components/articles/ArticleCard";

export const metadata: Metadata = {
  title: "Məqalələr",
  description: "Təhsil məqalələri və materiallar",
};

async function loadArticles() {
  const res = await apiFetch<PaginatedResponse<Article> | Article[]>("/articles");
  if (!res) return DEMO_ARTICLES;
  if (Array.isArray(res)) return mergeArticles(res);
  return mergeArticles(res.data);
}

export default async function MeqalelerPage() {
  const articles = await loadArticles();
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold mb-2">Məqalələr</h1>
      <p className="text-[var(--color-muted)] mb-10">Bütün təhsil məqalələri və dərsliklər</p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((a, i) => (
          <ArticleCard key={a.id} article={a} index={i} showShare />
        ))}
      </div>
    </div>
  );
}
