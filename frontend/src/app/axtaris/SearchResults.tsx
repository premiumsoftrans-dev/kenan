"use client";

import { useState } from "react";
import { SearchBox } from "@/components/search/SearchBox";
import { LiveSearch } from "@/components/search/LiveSearch";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { DEMO_ARTICLES } from "@/lib/demo-data";
import type { Article } from "@/lib/types";
import { apiFetchClient } from "@/lib/api";
import { useEffect } from "react";

export function SearchResults({ initialQuery }: { initialQuery: string }) {
  const [results, setResults] = useState<Article[]>([]);

  useEffect(() => {
    async function run() {
      const q = initialQuery;
      if (!q.trim()) {
        setResults([]);
        return;
      }
      const data = await apiFetchClient<Article[]>(`/articles/search?q=${encodeURIComponent(q)}`);
      if (data?.length) setResults(data);
      else {
        setResults(
          DEMO_ARTICLES.filter(
            (a) =>
              a.title.toLowerCase().includes(q.toLowerCase()) ||
              (a.excerpt ?? "").toLowerCase().includes(q.toLowerCase())
          )
        );
      }
    }
    run();
  }, [initialQuery]);

  const q = initialQuery;

  return (
    <div className="space-y-8">
      <SearchBox defaultValue={initialQuery} />
      <div className="max-w-xl">
        <p className="text-sm text-[var(--color-muted)] mb-2">Canlı təkliflər</p>
        <LiveSearch />
      </div>
      {q && (
        <div>
          <p className="text-sm text-[var(--color-muted)] mb-4">
            &ldquo;{q}&rdquo; üçün {results.length} nəticə
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((a, i) => (
              <ArticleCard key={a.id} article={a} index={i} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
