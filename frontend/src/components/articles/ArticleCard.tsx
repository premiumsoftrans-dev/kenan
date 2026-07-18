"use client";

import Link from "next/link";
import Image from "next/image";
import { Eye, Clock, User } from "lucide-react";
import { motion } from "framer-motion";
import type { Article } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { ShareButtons } from "./ShareButtons";

interface ArticleCardProps {
  article: Article;
  index?: number;
  showShare?: boolean;
}

export function ArticleCard({ article, index = 0, showShare = false }: ArticleCardProps) {
  const href = `/meqaleler/${article.slug}`;
  const img =
    article.featuredImage ??
    "https://images.unsplash.com/photo-1427504494785-3a9ca7044be6?w=600&q=80";

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] shadow-sm transition hover:shadow-lg hover:border-primary/30"
    >
      <Link href={href} className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={img}
          alt={article.title}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        {article.category && (
          <span className="absolute left-3 top-3">
            <Badge variant="accent">{article.category.name}</Badge>
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Link href={href}>
          <h3 className="font-display text-lg font-semibold leading-snug group-hover:text-primary transition line-clamp-2">
            {article.title}
          </h3>
        </Link>
        {article.excerpt && (
          <p className="mt-2 text-sm text-[var(--color-muted)] line-clamp-2">{article.excerpt}</p>
        )}
        <div className="mt-auto pt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--color-muted)]">
          {article.author && (
            <span className="flex items-center gap-1">
              <User className="h-3.5 w-3.5" />
              {article.author.name}
            </span>
          )}
          {article.publishedAt && <span>{formatDate(article.publishedAt)}</span>}
          {article.readingTime && (
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {article.readingTime} dəq
            </span>
          )}
          {article.viewCount != null && (
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {article.viewCount.toLocaleString("az-AZ")}
            </span>
          )}
        </div>
        {showShare && (
          <div className="mt-3 pt-3 border-t border-[var(--color-border)]">
            <ShareButtons url={href} title={article.title} />
          </div>
        )}
      </div>
    </motion.article>
  );
}
