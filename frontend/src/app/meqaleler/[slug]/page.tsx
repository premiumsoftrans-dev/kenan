import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { Article } from "@/lib/types";
import { DEMO_ARTICLES } from "@/lib/demo-data";
import { formatDate, readingTime } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { ShareButtons } from "@/components/articles/ShareButtons";
import { ReadingProgress } from "@/components/articles/ReadingProgress";
import { RelatedArticles } from "@/components/articles/RelatedArticles";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await loadArticle(slug);
  if (!article) return { title: "Məqalə tapılmadı" };
  return {
    title: article.seoTitle ?? article.title,
    description: article.seoDescription ?? article.excerpt,
  };
}

async function loadArticle(slug: string): Promise<Article | null> {
  const fromApi = await apiFetch<Article>(`/articles/slug/${slug}`);
  if (fromApi) return fromApi;
  return DEMO_ARTICLES.find((a) => a.slug === slug) ?? null;
}

export default async function ArticleDetailPage({ params }: Props) {
  const { slug } = await params;
  const article = await loadArticle(slug);
  if (!article) notFound();

  const related = DEMO_ARTICLES.filter((a) => a.slug !== slug).slice(0, 3);
  const content =
    article.content ??
    `${article.excerpt}\n\nBu məqalə nümayiş məzmunudur. Backend qoşulduqda tam mətn burada göstəriləcək.`;

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ReadingProgress />
      {article.featuredImage && (
        <div className="relative aspect-video overflow-hidden rounded-2xl mb-8">
          <Image src={article.featuredImage} alt={article.title} fill className="object-cover" priority />
        </div>
      )}
      {article.category && <Badge className="mb-3">{article.category.name}</Badge>}
      <h1 className="font-display text-3xl sm:text-4xl font-bold">{article.title}</h1>
      <p className="mt-4 text-[var(--color-muted)] flex flex-wrap gap-3 text-sm">
        <span>{article.author?.name}</span>
        <span>{formatDate(article.publishedAt)}</span>
        <span>{article.readingTime ?? readingTime(content)} dəq oxu</span>
        {article.viewCount != null && <span>{article.viewCount} baxış</span>}
      </p>
      <div
        className="mt-6 prose-az text-[var(--color-foreground)] leading-relaxed [&_p]:mb-4 [&_a]:text-primary"
        dangerouslySetInnerHTML={{
          __html: content.includes("<") ? content : content.replace(/\n/g, "<br/>"),
        }}
      />
      <div className="mt-8 pt-6 border-t border-[var(--color-border)]">
        <ShareButtons url={`/meqaleler/${slug}`} title={article.title} />
      </div>
      <RelatedArticles articles={related} />
    </article>
  );
}
