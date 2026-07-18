import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { Article } from "@/lib/types";
import { DEMO_ARTICLES } from "@/lib/demo-data";
import { formatDate, readingTime } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { ReadingProgress } from "@/components/articles/ReadingProgress";
import { RelatedArticles } from "@/components/articles/RelatedArticles";
import { ArticleReader } from "@/components/articles/ArticleReader";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await loadArticle(slug);
  if (!article) return { title: "Məqalə tapılmadı" };
  return {
    title: article.seoTitle ?? article.title,
    description: article.seoDescription ?? article.excerpt,
    openGraph: {
      title: article.seoTitle ?? article.title,
      description: article.seoDescription ?? article.excerpt ?? undefined,
      images: article.ogImage || article.featuredImage ? [article.ogImage || article.featuredImage!] : undefined,
      type: "article",
      locale: "az_AZ",
    },
    alternates: {
      canonical: `/meqaleler/${slug}`,
    },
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

  const relatedRaw = await apiFetch<{ data?: Article[] } | Article[]>(`/articles?limit=6`);
  const relatedList = Array.isArray(relatedRaw)
    ? relatedRaw
    : relatedRaw?.data ?? DEMO_ARTICLES;
  const related = relatedList.filter((a) => a.slug !== slug).slice(0, 3);

  const content =
    article.content ??
    `${article.excerpt}\n\nBu məqalə nümayiş məzmunudur. Backend qoşulduqda tam mətn burada göstəriləcək.`;
  const contentHtml = content.includes("<") ? content : content.replace(/\n/g, "<br/>");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    image: article.featuredImage,
    datePublished: article.publishedAt,
    author: article.author ? { "@type": "Person", name: article.author.name } : undefined,
    inLanguage: "az",
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ReadingProgress />
      <nav className="mb-4 text-xs text-[var(--color-muted)] print:hidden" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-primary">
          Ana səhifə
        </Link>
        <span className="mx-1">/</span>
        <Link href="/meqaleler" className="hover:text-primary">
          Məqalələr
        </Link>
        {article.category && (
          <>
            <span className="mx-1">/</span>
            <Link href={`/kateqoriyalar/${article.category.slug}`} className="hover:text-primary">
              {article.category.name}
            </Link>
          </>
        )}
      </nav>
      {article.featuredImage && (
        <div className="relative aspect-video overflow-hidden rounded-2xl mb-8 print:rounded-none">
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
      <ArticleReader
        articleId={article.id}
        slug={slug}
        title={article.title}
        likeCount={article.likeCount ?? 0}
        contentHtml={contentHtml}
      />
      <RelatedArticles articles={related} />
    </article>
  );
}
