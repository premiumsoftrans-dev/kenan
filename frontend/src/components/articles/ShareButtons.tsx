"use client";

import { Link2, Facebook, Twitter } from "lucide-react";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const fullUrl = typeof window !== "undefined" ? `${window.location.origin}${url}` : url;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-[var(--color-muted)]">Paylaş:</span>
      <button
        type="button"
        onClick={copy}
        className="rounded-lg p-1.5 hover:bg-primary/10 text-primary"
        aria-label="Linki kopyala"
      >
        <Link2 className="h-4 w-4" />
      </button>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fullUrl)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-lg p-1.5 hover:bg-primary/10 text-primary"
        aria-label="Facebook"
      >
        <Facebook className="h-4 w-4" />
      </a>
      <a
        href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(fullUrl)}&text=${encodeURIComponent(title)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-lg p-1.5 hover:bg-primary/10 text-primary"
        aria-label="Twitter"
      >
        <Twitter className="h-4 w-4" />
      </a>
    </div>
  );
}
