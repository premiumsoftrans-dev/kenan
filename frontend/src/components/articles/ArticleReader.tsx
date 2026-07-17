"use client";

import { useEffect, useState } from "react";
import { ArticleActions } from "./ArticleActions";
import { CommentSection } from "./CommentSection";
import { cn } from "@/lib/utils";

export function ArticleReader({
  articleId,
  slug,
  title,
  likeCount,
  contentHtml,
}: {
  articleId: string;
  slug: string;
  title: string;
  likeCount: number;
  contentHtml: string;
}) {
  const [readingMode, setReadingMode] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("reading-mode", readingMode);
    return () => document.body.classList.remove("reading-mode");
  }, [readingMode]);

  return (
    <div className={cn(readingMode && "reading-mode-active")}>
      <div className="mt-6 mb-8 print:hidden">
        <ArticleActions
          articleId={articleId}
          slug={slug}
          title={title}
          initialLikes={likeCount}
          readingMode={readingMode}
          onToggleReadingMode={() => setReadingMode((v) => !v)}
        />
      </div>
      <div
        className={cn(
          "prose-az text-[var(--color-foreground)] leading-relaxed",
          "[&_p]:mb-4 [&_a]:text-primary [&_img]:rounded-xl [&_img]:my-4",
          "[&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-8 [&_h2]:mb-3",
          "[&_pre]:rounded-xl [&_pre]:overflow-x-auto",
          readingMode && "text-lg leading-8 max-w-2xl mx-auto"
        )}
        dangerouslySetInnerHTML={{ __html: contentHtml }}
      />
      <div className="mt-10 print:hidden">
        <CommentSection articleId={articleId} />
      </div>
    </div>
  );
}
