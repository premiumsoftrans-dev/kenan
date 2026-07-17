import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${SITE}/meqaleler`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE}/kateqoriyalar`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE}/kurslar`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE}/axtaris`, changeFrequency: "monthly", priority: 0.5 },
  ];

  try {
    const res = await fetch(`${API}/sitemap`, { next: { revalidate: 3600 } });
    if (!res.ok) return staticRoutes;
    const json = (await res.json()) as {
      data?: {
        articles?: { slug: string; updatedAt?: string }[];
        pages?: { slug: string; updatedAt?: string }[];
        categories?: { slug: string }[];
        courses?: { slug: string }[];
      };
    };
    const data = json.data ?? {};
    const articles =
      data.articles?.map((a) => ({
        url: `${SITE}/meqaleler/${a.slug}`,
        lastModified: a.updatedAt ? new Date(a.updatedAt) : new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })) ?? [];
    const pages =
      data.pages?.map((p) => ({
        url: `${SITE}/sehifeler/${p.slug}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })) ?? [];
    const categories =
      data.categories?.map((c) => ({
        url: `${SITE}/kateqoriyalar/${c.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })) ?? [];
    const courses =
      data.courses?.map((c) => ({
        url: `${SITE}/kurslar/${c.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.65,
      })) ?? [];
    return [...staticRoutes, ...articles, ...pages, ...categories, ...courses];
  } catch {
    return staticRoutes;
  }
}
