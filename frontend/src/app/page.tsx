import { apiFetch } from "@/lib/api";
import type {
  Article,
  Announcement,
  Category,
  FAQ,
  PaginatedResponse,
  SiteStats,
  Testimonial,
} from "@/lib/types";
import {
  DEMO_ARTICLES,
  DEMO_ANNOUNCEMENTS,
  DEMO_AUTHORS,
  DEMO_CATEGORIES,
  DEMO_NEWS,
  DEMO_STATS,
  DEMO_TESTIMONIALS,
  mergeArticles,
} from "@/lib/demo-data";
import { Hero } from "@/components/home/Hero";
import { AnnouncementSlider } from "@/components/home/AnnouncementSlider";
import { ImageSlider } from "@/components/home/ImageSlider";
import { QuickNav } from "@/components/home/QuickNav";
import {
  FeaturedPosts,
  LatestArticles,
  LatestNews,
  PopularPosts,
  TrendingArticles,
} from "@/components/home/ArticleSections";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { HomeSearchProminent } from "@/components/home/HomeSearch";
import { StatsSection } from "@/components/home/StatsSection";
import { TeachersSection } from "@/components/home/TeachersSection";
import { Testimonials, FAQSection } from "@/components/home/Testimonials";
import { Newsletter } from "@/components/home/Newsletter";

async function getList<T>(path: string): Promise<T[]> {
  const res = await apiFetch<PaginatedResponse<T> | T[]>(path);
  if (!res) return [];
  if (Array.isArray(res)) return res;
  return res.data ?? [];
}

export default async function HomePage() {
  const [articlesRaw, categoriesRaw, announcementsRaw, faqsRaw, testimonialsRaw, coursesRaw] =
    await Promise.all([
      getList<Article>("/articles?limit=24"),
      getList<Category>("/categories?limit=20"),
      getList<Announcement>("/announcements?limit=10"),
      getList<FAQ>("/faqs?limit=10"),
      getList<Testimonial>("/testimonials?limit=8"),
      getList<{ id: string }>("/courses?limit=50"),
    ]);

  const articles = articlesRaw.length ? mergeArticles(articlesRaw) : DEMO_ARTICLES;
  const categories = categoriesRaw.length
    ? categoriesRaw.map((c) => ({
        ...c,
        postCount: c._count?.articles ?? c.postCount ?? 0,
      }))
    : DEMO_CATEGORIES;
  const announcements = announcementsRaw.length ? announcementsRaw : DEMO_ANNOUNCEMENTS;
  const featured = articles.filter((a) => a.isFeatured).slice(0, 6);
  const trending = articles.filter((a) => a.isTrending).slice(0, 6);
  const popular = [...articles].sort((a, b) => (b.viewCount ?? 0) - (a.viewCount ?? 0)).slice(0, 6);
  const news = articles.slice(0, 4);

  const authorMap = new Map<string, { id: string; name: string; avatar?: string; bio?: string; title?: string }>();
  for (const a of articles) {
    if (a.author?.id && !authorMap.has(a.author.id)) {
      authorMap.set(a.author.id, {
        id: a.author.id,
        name: a.author.name,
        avatar: a.author.avatar ?? undefined,
        bio: a.author.bio ?? undefined,
        title: "Müəllif",
      });
    }
  }
  const authors = authorMap.size > 0 ? Array.from(authorMap.values()) : DEMO_AUTHORS;

  const testimonials = testimonialsRaw.length
    ? testimonialsRaw.map((t) => ({
        ...t,
        text: t.text ?? t.content ?? "",
      }))
    : DEMO_TESTIMONIALS;

  const stats: SiteStats = {
    articles: articlesRaw.length || articles.length || DEMO_STATS.articles,
    courses: coursesRaw.length || DEMO_STATS.courses,
    students: DEMO_STATS.students,
    teachers: authors.length || DEMO_STATS.teachers,
  };

  return (
    <>
      <Hero />
      <AnnouncementSlider items={announcements} />
      <ImageSlider articles={featured.length ? featured : articles} />
      <QuickNav />
      <FeaturedPosts articles={featured.length ? featured : articles} />
      <LatestArticles articles={articles} />
      <LatestNews articles={news.length ? news : DEMO_NEWS} />
      <PopularPosts articles={popular} />
      <TrendingArticles articles={trending.length ? trending : popular} />
      <CategoriesSection categories={categories} />
      <HomeSearchProminent />
      <StatsSection stats={stats} />
      <TeachersSection authors={authors} />
      <Testimonials items={testimonials} />
      <FAQSection faqs={faqsRaw} />
      <Newsletter />
    </>
  );
}
