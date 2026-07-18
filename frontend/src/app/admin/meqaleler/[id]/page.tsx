"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { ChevronLeft } from "lucide-react";
import { apiFetchClient, ApiClientError } from "@/lib/api";
import type { Article } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };

export default function EditMeqalePage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [status, setStatus] = useState("DRAFT");
  const [isPinned, setIsPinned] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);

  useEffect(() => {
    apiFetchClient<Article>(`/articles/${id}`)
      .then((article) => {
        if (!article) {
          setError("Məqalə tapılmadı");
          return;
        }
        setTitle(article.title);
        setExcerpt(article.excerpt ?? "");
        setContent(article.content ?? "");
        setFeaturedImage(article.featuredImage ?? "");
        setStatus(article.status ?? "DRAFT");
        setIsPinned(!!article.isPinned);
        setIsFeatured(!!article.isFeatured);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await apiFetchClient(`/articles/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          title,
          excerpt,
          content,
          featuredImage: featuredImage || undefined,
          status,
          isPinned,
          isFeatured,
          publishedAt: status === "PUBLISHED" ? new Date().toISOString() : undefined,
        }),
      });
      setMessage("Yeniləndi");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Xəta baş verdi");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-10 text-[var(--color-muted)]">Yüklənir...</div>;
  }

  return (
    <div className="p-6 lg:p-10 max-w-4xl">
      <Link
        href="/admin/meqaleler"
        className="inline-flex items-center gap-1 text-sm text-[var(--color-muted)] mb-6 hover:text-primary"
      >
        <ChevronLeft className="h-4 w-4" />
        Geri
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="font-display text-2xl font-bold">Məqaləni redaktə et</h1>
        <Button type="button" variant="outline" size="sm" onClick={() => router.push("/meqaleler")}>
          Sayta bax
        </Button>
      </div>
      {message && <p className="mb-4 text-sm text-primary">{message}</p>}
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
      <form className="space-y-6" onSubmit={save}>
        <div>
          <label className="text-sm font-medium">Başlıq</label>
          <Input className="mt-1" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div>
          <label className="text-sm font-medium">Qısa təsvir</label>
          <Input className="mt-1" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
        </div>
        <div>
          <label className="text-sm font-medium">Şəkil URL</label>
          <Input
            className="mt-1"
            value={featuredImage}
            onChange={(e) => setFeaturedImage(e.target.value)}
          />
        </div>
        <RichTextEditor value={content} onChange={setContent} />
        <div className="flex flex-wrap gap-6">
          <select
            className="rounded-lg border border-[var(--color-border)] bg-[var(--card-bg)] px-3 py-2 text-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="DRAFT">Qaralama</option>
            <option value="PUBLISHED">Dərc olunub</option>
            <option value="SCHEDULED">Planlaşdırılıb</option>
            <option value="ARCHIVED">Arxiv</option>
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={isPinned} onChange={(e) => setIsPinned(e.target.checked)} />
            Sancaqla
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            Seçilmiş
          </label>
        </div>
        <Button type="submit" disabled={saving}>
          {saving ? "Saxlanılır..." : "Yenilə"}
        </Button>
      </form>
    </div>
  );
}
