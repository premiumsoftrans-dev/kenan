"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { ChevronLeft } from "lucide-react";
import { apiFetchClient, ApiClientError } from "@/lib/api";
import { slugify } from "@/lib/utils";
import type { Article } from "@/lib/types";

export default function YeniMeqalePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">("DRAFT");
  const [pinned, setPinned] = useState(false);
  const [featured, setFeatured] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const article = await apiFetchClient<Article>("/articles", {
        method: "POST",
        body: JSON.stringify({
          title,
          slug: slugify(title) || undefined,
          excerpt,
          content: content || "<p></p>",
          featuredImage: featuredImage || undefined,
          status,
          isPinned: pinned,
          isFeatured: featured,
          seoTitle: seoTitle || title,
          seoDescription: seoDescription || excerpt,
          publishedAt: status === "PUBLISHED" ? new Date().toISOString() : null,
        }),
      });
      if (!article) throw new Error("Saxlanılmadı");
      setMessage("Məqalə uğurla yaradıldı!");
      setTimeout(() => router.push(`/admin/meqaleler/${article.id}`), 600);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Xəta baş verdi. Giriş etdiyinizdən əmin olun.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-4xl">
      <Link
        href="/admin/meqaleler"
        className="inline-flex items-center gap-1 text-sm text-[var(--color-muted)] hover:text-primary mb-6"
      >
        <ChevronLeft className="h-4 w-4" />
        Geri
      </Link>
      <h1 className="font-display text-2xl font-bold mb-6">Yeni məqalə</h1>
      {message && <p className="mb-4 text-sm text-primary">{message}</p>}
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
      <form onSubmit={save} className="space-y-6">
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
            placeholder="https://..."
          />
        </div>
        <div>
          <label className="text-sm font-medium">Məzmun</label>
          <RichTextEditor className="mt-1" value={content} onChange={setContent} />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">SEO başlıq</label>
            <Input className="mt-1" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">SEO təsvir</label>
            <Input
              className="mt-1"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm">
            <select
              className="rounded-lg border border-[var(--color-border)] bg-[var(--card-bg)] px-3 py-2"
              value={status}
              onChange={(e) => setStatus(e.target.value as "DRAFT" | "PUBLISHED")}
            >
              <option value="DRAFT">Qaralama</option>
              <option value="PUBLISHED">Dərc olunub</option>
            </select>
            Status
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
            Sancaqla
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            Seçilmiş
          </label>
        </div>
        <Button type="submit" disabled={loading}>
          {loading ? "Saxlanılır..." : "Saxla"}
        </Button>
      </form>
    </div>
  );
}
