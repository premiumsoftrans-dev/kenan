"use client";

import { useState } from "react";
import {
  Heart,
  Bookmark,
  BookOpen,
  Printer,
  QrCode,
  X,
} from "lucide-react";
import { apiFetchClient, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { ShareButtons } from "./ShareButtons";

export function ArticleActions({
  articleId,
  slug,
  title,
  initialLikes = 0,
  readingMode,
  onToggleReadingMode,
}: {
  articleId: string;
  slug: string;
  title: string;
  initialLikes?: number;
  readingMode: boolean;
  onToggleReadingMode: () => void;
}) {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(initialLikes);
  const [bookmarked, setBookmarked] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [msg, setMsg] = useState("");

  const url =
    typeof window !== "undefined"
      ? `${window.location.origin}/meqaleler/${slug}`
      : `/meqaleler/${slug}`;

  const toggleLike = async () => {
    try {
      const res = await apiFetchClient<{ liked: boolean }>(`/articles/${articleId}/like`, {
        method: "POST",
      });
      if (res) {
        setLiked(res.liked);
        setLikes((n) => (res.liked ? n + 1 : Math.max(0, n - 1)));
      }
    } catch (err) {
      setMsg(err instanceof ApiClientError ? err.message : "Giriş tələb olunur");
    }
  };

  const toggleBookmark = async () => {
    try {
      const res = await apiFetchClient<{ bookmarked: boolean }>(
        `/articles/${articleId}/bookmark`,
        { method: "POST" }
      );
      if (res) setBookmarked(res.bookmarked);
    } catch (err) {
      setMsg(err instanceof ApiClientError ? err.message : "Giriş tələb olunur");
    }
  };

  const printArticle = () => window.print();

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={toggleLike}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm transition",
            liked
              ? "border-accent bg-accent/10 text-accent"
              : "border-[var(--color-border)] hover:border-primary/40"
          )}
        >
          <Heart className={cn("h-4 w-4", liked && "fill-current")} />
          {likes}
        </button>
        <button
          type="button"
          onClick={toggleBookmark}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm transition",
            bookmarked
              ? "border-primary bg-primary/10 text-primary"
              : "border-[var(--color-border)] hover:border-primary/40"
          )}
        >
          <Bookmark className={cn("h-4 w-4", bookmarked && "fill-current")} />
          Əlfəcin
        </button>
        <button
          type="button"
          onClick={onToggleReadingMode}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm",
            readingMode
              ? "border-primary bg-primary/10 text-primary"
              : "border-[var(--color-border)]"
          )}
        >
          <BookOpen className="h-4 w-4" />
          Oxu rejimi
        </button>
        <button
          type="button"
          onClick={printArticle}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm print:hidden"
        >
          <Printer className="h-4 w-4" />
          Çap
        </button>
        <button
          type="button"
          onClick={() => setShowQr(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm"
        >
          <QrCode className="h-4 w-4" />
          QR
        </button>
        <ShareButtons url={`/meqaleler/${slug}`} title={title} />
      </div>
      {msg && <p className="text-xs text-accent">{msg}</p>}

      {showQr && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4" onClick={() => setShowQr(false)}>
          <div
            className="relative rounded-2xl bg-[var(--card-bg)] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="absolute right-3 top-3 rounded-lg p-1 hover:bg-primary/10"
              onClick={() => setShowQr(false)}
            >
              <X className="h-4 w-4" />
            </button>
            <p className="mb-3 text-sm font-medium">QR ilə paylaş</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`}
              alt="QR kod"
              width={200}
              height={200}
              className="rounded-lg"
            />
            <p className="mt-2 max-w-[200px] truncate text-xs text-[var(--color-muted)]">{url}</p>
          </div>
        </div>
      )}
    </div>
  );
}
