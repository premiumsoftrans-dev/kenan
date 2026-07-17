import type { Article, Category, Author, Announcement, Testimonial, SiteStats, Course } from "./types";

export const DEMO_ARTICLES: Article[] = [
  {
    id: "1",
    title: "Riyaziyyatda effektiv öyrənmə strategiyaları",
    slug: "riyaziyyatda-effektiv-oyrenme",
    excerpt:
      "Müasir tədris metodları ilə riyaziyyatı daha asan və maraqlı öyrənin. Praktik nümunələr və məşq tapşırıqları.",
    featuredImage:
      "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800&q=80",
    category: { id: "c1", name: "Riyaziyyat", slug: "riyaziyyat" },
    author: { id: "a1", name: "Leyla Məmmədova", title: "Riyaziyyat müəllimi" },
    publishedAt: "2026-07-10T10:00:00Z",
    readingTime: 8,
    viewCount: 1240,
    isFeatured: true,
    tags: ["riyaziyyat", "metodika"],
  },
  {
    id: "2",
    title: "Azərbaycan dilində düzgün yazı qaydaları",
    slug: "azerbaycan-dilinde-yazi-qaydalari",
    excerpt:
      "İmtahanlarda və gündəlik ünsiyyətdə tez-tez rast gəlinən dil səhvləri və onların düzəldilməsi.",
    featuredImage:
      "https://images.unsplash.com/photo-1456513080850-04116a84c791?w=800&q=80",
    category: { id: "c2", name: "Dil və ədəbiyyat", slug: "dil-edebiyyat" },
    author: { id: "a2", name: "Rəşad Quliyev", title: "Filoloq" },
    publishedAt: "2026-07-08T14:00:00Z",
    readingTime: 6,
    viewCount: 980,
    isFeatured: true,
  },
  {
    id: "3",
    title: "Fizika laboratoriyası: təhlükəsizlik və təcrübələr",
    slug: "fizika-laboratoriyasi",
    excerpt: "Şagirdlər üçün laboratoriya işlərində əsas təhlükəsizlik qaydaları və maraqlı təcrübələr.",
    featuredImage:
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&q=80",
    category: { id: "c3", name: "Fizika", slug: "fizika" },
    author: { id: "a3", name: "Nərgiz Həsənova", title: "Fizika müəllimi" },
    publishedAt: "2026-07-05T09:00:00Z",
    readingTime: 10,
    viewCount: 756,
  },
  {
    id: "4",
    title: "Tarixdə Azərbaycan: qısa icmal",
    slug: "tarixde-azerbaycan",
    excerpt: "Müasir tarix dərsləri üçün strukturlaşdırılmış material və mənbələr.",
    featuredImage:
      "https://images.unsplash.com/photo-1461360228754-6e81c478b882?w=800&q=80",
    category: { id: "c4", name: "Tarix", slug: "tarix" },
    author: { id: "a4", name: "Elvin Əliyev", title: "Tarixçi" },
    publishedAt: "2026-07-01T11:00:00Z",
    readingTime: 12,
    viewCount: 2100,
    isFeatured: true,
  },
  {
    id: "5",
    title: "İnformatika: Python ilə ilk addımlar",
    slug: "python-ile-ilk-addimlar",
    excerpt: "Məktəbli yaş qrupu üçün Python proqramlaşdırma təqdimatı və tapşırıqlar.",
    featuredImage:
      "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800&q=80",
    category: { id: "c5", name: "İnformatika", slug: "informatika" },
    author: { id: "a5", name: "Kamran İsmayılov", title: "İT müəllimi" },
    publishedAt: "2026-06-28T16:00:00Z",
    readingTime: 15,
    viewCount: 1890,
  },
  {
    id: "6",
    title: "Kimya: periodik cədvələ səyahət",
    slug: "periodik-cedvel",
    excerpt: "Elementlərin xassələri və gündəlik həyatda tətbiqi haqqında vizual dərs.",
    featuredImage:
      "https://images.unsplash.com/photo-1532187863486-abf9db3851ee?w=800&q=80",
    category: { id: "c6", name: "Kimya", slug: "kimya" },
    author: { id: "a1", name: "Leyla Məmmədova" },
    publishedAt: "2026-06-25T08:00:00Z",
    readingTime: 7,
    viewCount: 645,
  },
];

export const DEMO_NEWS: Article[] = [
  {
    id: "n1",
    title: "Yeni tədris ili üçün platforma yeniləndi",
    slug: "platforma-yenilendi",
    excerpt: "EduAz-da yeni kurs modulları və mobil təcrübə təqdim olunur.",
    publishedAt: "2026-07-15T10:00:00Z",
    readingTime: 3,
    viewCount: 420,
    category: { id: "news", name: "Xəbərlər", slug: "xeberler" },
  },
  {
    id: "n2",
    title: "Müəllimlər üçün pulsuz vebinar seriyası",
    slug: "vebinar-seriyasi",
    excerpt: "İyul ayında həftəlik onlayn sessiyalar — qeydiyyat açıqdır.",
    publishedAt: "2026-07-12T12:00:00Z",
    readingTime: 2,
    viewCount: 310,
    category: { id: "news", name: "Xəbərlər", slug: "xeberler" },
  },
];

export const DEMO_CATEGORIES: Category[] = [
  { id: "c1", name: "Riyaziyyat", slug: "riyaziyyat", postCount: 48, description: "Cəbr, həndəsə və məntiq" },
  { id: "c2", name: "Dil və ədəbiyyat", slug: "dil-edebiyyat", postCount: 36 },
  { id: "c3", name: "Fizika", slug: "fizika", postCount: 29 },
  { id: "c4", name: "Tarix", slug: "tarix", postCount: 22 },
  { id: "c5", name: "İnformatika", slug: "informatika", postCount: 41 },
  { id: "c6", name: "Kimya", slug: "kimya", postCount: 18 },
];

export const DEMO_AUTHORS: Author[] = [
  {
    id: "a1",
    name: "Leyla Məmmədova",
    title: "Riyaziyyat müəllimi",
    bio: "15 illik təcrübə, BEU məzunu",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
  },
  {
    id: "a2",
    name: "Rəşad Quliyev",
    title: "Filoloq",
    bio: "Dil normativləri üzrə mütəxəssis",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
  },
  {
    id: "a3",
    name: "Nərgiz Həsənova",
    title: "Fizika müəllimi",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80",
  },
  {
    id: "a4",
    name: "Kamran İsmayılov",
    title: "İT müəllimi",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80",
  },
];

export const DEMO_ANNOUNCEMENTS: Announcement[] = [
  { id: "an1", title: "🎓 Yay tədris proqramı qeydiyyatı başladı", link: "/kurslar" },
  { id: "an2", title: "📢 Yeni məqalə müsabiqəsi — mükafat fondı 500 AZN", link: "/meqaleler" },
  { id: "an3", title: "🔔 Platforma texniki yeniləmə: 18 iyul, 02:00–04:00" },
];

export const DEMO_TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    name: "Aysel Rəhimli",
    role: "11-ci sinif şagirdi",
    text: "EduAz sayəsində imtahana hazırlıq çox daha strukturlaşmış oldu. Müəllimlərin məqalələri həqiqətən faydalıdır.",
    rating: 5,
  },
  {
    id: "t2",
    name: "Tural Nəbiyev",
    role: "Valideyn",
    text: "Uşağımın dərsə marağını artıran məzmun tapmaq çətin idi — burada hər şey bir yerdədir.",
    rating: 5,
  },
  {
    id: "t3",
    name: "Günay Səfərova",
    role: "Müəllim",
    text: "Öz materiallarımı paylaşmaq və şagirdlərimlə əlaqə saxlamaq üçün ideal platformadır.",
    rating: 4,
  },
];

export const DEMO_STATS: SiteStats = {
  articles: 320,
  courses: 48,
  students: 12500,
  teachers: 86,
};

export const DEMO_COURSES: Course[] = [
  {
    id: "co1",
    title: "Riyaziyyata giriş",
    slug: "riyaziyyata-giris",
    excerpt: "Əsas anlayışlar və məşq blokları",
    level: "Başlanğıc",
    duration: "8 həftə",
    studentsCount: 890,
  },
];

export function mergeArticles(api: Article[] | null | undefined, fallback = DEMO_ARTICLES): Article[] {
  return api && api.length > 0 ? api : fallback;
}
