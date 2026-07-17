"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { apiFetchClient } from "@/lib/api";
import type { Article } from "@/lib/types";
import { DEMO_ARTICLES } from "@/lib/demo-data";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/Input";

export function LiveSearch() {
  const [q, setQ] = useState("");
  const debounced = useDebounce(q, 350);
  const [results, setResults] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);

  const search = async (term: string) => {
    if (!term.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    const data = await apiFetchClient<Article[]>(`/articles/search?q=${encodeURIComponent(term)}`);
    if (data?.length) setResults(data);
    else {
      const local = DEMO_ARTICLES.filter(
        (a) =>
          a.title.toLowerCase().includes(term.toLowerCase()) ||
          (a.excerpt ?? "").toLowerCase().includes(term.toLowerCase())
      );
      setResults(local);
    }
    setLoading(false);
  };

  useEffect(() => {
    search(debounced);
  }, [debounced]);

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-muted)] z-10" />
      <Input
        className="pl-9"
        placeholder="Canlı axtarış..."
        value={q}
        onChange={async (e) => {
          const v = e.target.value;
          setQ(v);
          await search(v);
        }}
      />
      {q && (
        <div className="absolute top-full left-0 right-0 mt-2 rounded-xl border border-[var(--color-border)] bg-[var(--card-bg)] shadow-xl max-h-64 overflow-auto z-20">
          {loading && <p className="p-3 text-sm text-[var(--color-muted)]">Axtarılır...</p>}
          {!loading && results.length === 0 && (
            <p className="p-3 text-sm text-[var(--color-muted)]">Nəticə tapılmadı</p>
          )}
          {results.map((a) => (
            <Link
              key={a.id}
              href={`/meqaleler/${a.slug}`}
              className="block px-4 py-2.5 text-sm hover:bg-primary/10 border-b border-[var(--color-border)] last:border-0"
            >
              {a.title}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
