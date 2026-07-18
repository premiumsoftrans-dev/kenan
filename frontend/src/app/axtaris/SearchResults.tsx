"use client";

import { useState, useEffect } from "react";
import { SearchBox } from "@/components/search/SearchBox";
import { LiveSearch } from "@/components/search/LiveSearch";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { DEMO_ARTICLES } from "@/lib/demo-data";
import type { Article } from "@/lib/types";
import { apiFetchClient } from "@/lib/api";
import { Sparkles } from "lucide-react";

export function SearchResults({ initialQuery }: { initialQuery: string }) {
  const [results, setResults] = useState<Article[]>([]);
  const [expansions, setExpansions] = useState<string[]>([]);
  const [aiMode, setAiMode] = useState(true);

  useEffect(() => {
    async function run() {
      const q = initialQuery;
      if (!q.trim()) {
        setResults([]);
        setExpansions([]);
        return;
      }
      if (aiMode) {
        const ai = await apiFetchClient<{ articles: Article[]; expansions: string[] }>(
          `/ai/search?q=${encodeURIComponent(q)}`
        );
        if (ai?.articles?.length) {
          setResults(ai.articles);
          setExpansions(ai.expansions ?? []);
          return;
        }
      }
      const data = await apiFetchClient<{ articles?: Article[] }>(
        `/search?q=${encodeURIComponent(q)}`
      );
      if (data?.articles?.length) setResults(data.articles);
      else {
        setResults(
          DEMO_ARTICLES.filter(
            (a) =>
              a.title.toLowerCase().includes(q.toLowerCase()) ||
              (a.excerpt ?? "").toLowerCase().includes(q.toLowerCase())
          )
        );
      }
      setExpansions([]);
    }
    run();
  }, [initialQuery, aiMode]);

  const q = initialQuery;

  return (
    <div className="space-y-8">
      <SearchBox defaultValue={initialQuery} />
      <label className="inline-flex items-center gap-2 text-sm">
        <input type="checkbox" checked={aiMode} onChange={(e) => setAiMode(e.target.checked)} />
        <Sparkles className="h-4 w-4 text-primary" />
        AI axtarış (sinonimlər və əlaqəli sözlər)
      </label>
      {expansions.length > 0 && (
        <p className="text-xs text-[var(--color-muted)]">
          Genişləndirmə: {expansions.slice(0, 8).join(" · ")}
        </p>
      )}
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
              <ArticleCard key={a.id} article={a} index={i} showShare />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
