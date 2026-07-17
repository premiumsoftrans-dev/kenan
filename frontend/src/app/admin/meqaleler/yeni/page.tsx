"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import {
  ChevronLeft,
  Sparkles,
  Tags,
  Search,
  Eye,
  Clock,
  Save,
} from "lucide-react";
import { apiFetchClient, ApiClientError } from "@/lib/api";
import { readingTime, slugify } from "@/lib/utils";
import type { Article } from "@/lib/types";

type SeoResult = {
  seoTitle: string;
  seoDescription: string;
  keywords: string;
  score: number;
  suggestions: string[];
};

export default function YeniMeqalePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [seoKeywords, setSeoKeywords] = useState("");
  const [tags, setTags] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED" | "SCHEDULED">("DRAFT");
  const [scheduledAt, setScheduledAt] = useState("");
  const [pinned, setPinned] = useState(false);
  const [featured, setFeatured] = useState(false);
  const [trending, setTrending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [seoScore, setSeoScore] = useState<number | null>(null);
  const [seoTips, setSeoTips] = useState<string[]>([]);
  const [preview, setPreview] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const slug = useMemo(() => slugify(title), [title]);
  const readMins = useMemo(() => readingTime(content.replace(/<[^>]+>/g, " ")), [content]);

  // Auto-save qaralama (localStorage)
  useEffect(() => {
    const raw = localStorage.getItem("eduaz_article_draft");
    if (!raw) return;
    try {
      const d = JSON.parse(raw) as Record<string, string | boolean>;
      if (typeof d.title === "string") setTitle(d.title);
      if (typeof d.excerpt === "string") setExcerpt(d.excerpt);
      if (typeof d.content === "string") setContent(d.content);
      if (typeof d.featuredImage === "string") setFeaturedImage(d.featuredImage);
      if (typeof d.seoTitle === "string") setSeoTitle(d.seoTitle);
      if (typeof d.seoDescription === "string") setSeoDescription(d.seoDescription);
      if (typeof d.tags === "string") setTags(d.tags);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      localStorage.setItem(
        "eduaz_article_draft",
        JSON.stringify({
          title,
          excerpt,
          content,
          featuredImage,
          seoTitle,
          seoDescription,
          tags,
        })
      );
      setLastSaved(new Date());
    }, 2500);
    return () => clearTimeout(t);
  }, [title, excerpt, content, featuredImage, seoTitle, seoDescription, tags]);

  const runAiTags = async () => {
    setAiBusy(true);
    setError("");
    try {
      const res = await apiFetchClient<{ tags: string[] }>("/ai/tags", {
        method: "POST",
        body: JSON.stringify({ title, content }),
      });
      if (res?.tags?.length) setTags(res.tags.join(", "));
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "AI teq xətası");
    } finally {
      setAiBusy(false);
    }
  };

  const runAiSeo = async () => {
    setAiBusy(true);
    setError("");
    try {
      const res = await apiFetchClient<SeoResult>("/ai/seo", {
        method: "POST",
        body: JSON.stringify({ title, content, excerpt }),
      });
      if (res) {
        setSeoTitle(res.seoTitle);
        setSeoDescription(res.seoDescription);
        setSeoKeywords(res.keywords);
        setSeoScore(res.score);
        setSeoTips(res.suggestions);
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "AI SEO xətası");
    } finally {
      setAiBusy(false);
    }
  };

  const runAiDraft = async () => {
    setAiBusy(true);
    setError("");
    try {
      const res = await apiFetchClient<{ draftHtml: string; outline: string[] }>("/ai/assistant", {
        method: "POST",
        body: JSON.stringify({ title, prompt: title || excerpt }),
      });
      if (res?.draftHtml) {
        setContent((prev) => (prev?.trim() ? `${prev}\n${res.draftHtml}` : res.draftHtml));
        setMessage("AI məzmun köməkçisi qaralama əlavə etdi");
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "AI köməkçi xətası");
    } finally {
      setAiBusy(false);
    }
  };

  const save = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();
      setLoading(true);
      setError("");
      setMessage("");
      try {
        const article = await apiFetchClient<Article>("/articles", {
          method: "POST",
          body: JSON.stringify({
            title,
            slug: slug || undefined,
            excerpt,
            content: content || "<p></p>",
            featuredImage: featuredImage || undefined,
            status: status === "SCHEDULED" ? "SCHEDULED" : status,
            scheduledAt: status === "SCHEDULED" && scheduledAt ? new Date(scheduledAt).toISOString() : null,
            isPinned: pinned,
            isFeatured: featured,
            isTrending: trending,
            readingTime: readMins,
            seoTitle: seoTitle || title,
            seoDescription: seoDescription || excerpt,
            seoKeywords: seoKeywords || undefined,
            tagNames: tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean),
            publishedAt: status === "PUBLISHED" ? new Date().toISOString() : null,
          }),
        });
        if (!article) throw new Error("Saxlanılmadı");
        localStorage.removeItem("eduaz_article_draft");
        setMessage("Məqalə uğurla yaradıldı!");
        setTimeout(() => router.push(`/admin/meqaleler/${article.id}`), 600);
      } catch (err) {
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Xəta baş verdi. Giriş etdiyinizdən əmin olun."
        );
      } finally {
        setLoading(false);
      }
    },
    [
      title,
      slug,
      excerpt,
      content,
      featuredImage,
      status,
      scheduledAt,
      pinned,
      featured,
      trending,
      readMins,
      seoTitle,
      seoDescription,
      seoKeywords,
      tags,
      router,
    ]
  );

  return (
    <div className="p-6 lg:p-10 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Link
          href="/admin/meqaleler"
          className="inline-flex items-center gap-1 text-sm text-[var(--color-muted)] hover:text-primary"
        >
          <ChevronLeft className="h-4 w-4" />
          Geri
        </Link>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setPreview(!preview)}>
            <Eye className="h-4 w-4 mr-1" />
            {preview ? "Redaktə" : "Önizləmə"}
          </Button>
          <Button type="button" variant="outline" size="sm" disabled={aiBusy} onClick={runAiDraft}>
            <Sparkles className="h-4 w-4 mr-1" />
            AI qaralama
          </Button>
          <Button type="button" variant="outline" size="sm" disabled={aiBusy} onClick={runAiTags}>
            <Tags className="h-4 w-4 mr-1" />
            AI teqlər
          </Button>
          <Button type="button" variant="outline" size="sm" disabled={aiBusy} onClick={runAiSeo}>
            <Search className="h-4 w-4 mr-1" />
            AI SEO
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-2 mb-6">
        <h1 className="font-display text-2xl font-bold">Yeni məqalə</h1>
        <p className="text-xs text-[var(--color-muted)] flex items-center gap-1">
          <Save className="h-3.5 w-3.5" />
          {lastSaved
            ? `Avtomatik saxlanıldı: ${lastSaved.toLocaleTimeString("az-AZ")}`
            : "Avtomatik saxlama aktivdir"}
          <span className="mx-1">·</span>
          <Clock className="h-3.5 w-3.5" />
          ~{readMins} dəq oxu
        </p>
      </div>

      {message && <p className="mb-4 text-sm text-primary">{message}</p>}
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {preview ? (
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-6">
          <p className="text-xs text-[var(--color-muted)] mb-2">Önizləmə · /meqaleler/{slug || "…"}</p>
          <h2 className="font-display text-3xl font-bold">{title || "Başlıqsız"}</h2>
          {excerpt && <p className="mt-3 text-[var(--color-muted)]">{excerpt}</p>}
          <div
            className="mt-6 prose-az [&_p]:mb-3"
            dangerouslySetInnerHTML={{ __html: content || "<p>Məzmun yoxdur</p>" }}
          />
        </div>
      ) : (
        <form onSubmit={save} className="space-y-6">
          <div>
            <label className="text-sm font-medium">Başlıq</label>
            <Input className="mt-1" value={title} onChange={(e) => setTitle(e.target.value)} required />
            <p className="mt-1 text-xs text-[var(--color-muted)]">Slug: {slug || "—"}</p>
          </div>
          <div>
            <label className="text-sm font-medium">Qısa təsvir</label>
            <Input className="mt-1" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Şəkil URL / sosial şəkil</label>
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
          <div>
            <label className="text-sm font-medium">Teqlər (vergüllə)</label>
            <Input
              className="mt-1"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Riyaziyyat, İmtahan, ..."
            />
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
          <div>
            <label className="text-sm font-medium">SEO açar sözlər</label>
            <Input
              className="mt-1"
              value={seoKeywords}
              onChange={(e) => setSeoKeywords(e.target.value)}
            />
            {seoScore != null && (
              <div className="mt-2 rounded-xl border border-[var(--color-border)] p-3">
                <p className="text-sm font-medium">
                  SEO balı: <span className="text-primary">{seoScore}/100</span>
                </p>
                <ul className="mt-2 space-y-1 text-xs text-[var(--color-muted)]">
                  {seoTips.map((t) => (
                    <li key={t}>• {t}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-6 items-center">
            <label className="flex items-center gap-2 text-sm">
              <select
                className="rounded-lg border border-[var(--color-border)] bg-[var(--card-bg)] px-3 py-2"
                value={status}
                onChange={(e) => setStatus(e.target.value as typeof status)}
              >
                <option value="DRAFT">Qaralama</option>
                <option value="PUBLISHED">Dərc et</option>
                <option value="SCHEDULED">Planlaşdır</option>
              </select>
              Status
            </label>
            {status === "SCHEDULED" && (
              <Input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-auto"
              />
            )}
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
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={trending}
                onChange={(e) => setTrending(e.target.checked)}
              />
              Trend
            </label>
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? "Saxlanılır..." : "Saxla"}
          </Button>
        </form>
      )}
    </div>
  );
}
