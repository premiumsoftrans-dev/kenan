export type UserRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "EDITOR"
  | "TEACHER"
  | "AUTHOR"
  | "STUDENT"
  | "GUEST";

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string | null;
  bio?: string | null;
  role: UserRole;
  isVerified?: boolean;
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
  color?: string | null;
  image?: string | null;
  sortOrder?: number;
  isVisible?: boolean;
  postCount?: number;
  _count?: { articles?: number };
}

export interface Author {
  id: string;
  name: string;
  avatar?: string | null;
  bio?: string | null;
  title?: string;
  role?: UserRole;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  content?: string;
  featuredImage?: string | null;
  category?: Category | null;
  author?: Author | null;
  publishedAt?: string | null;
  updatedAt?: string;
  readingTime?: number | null;
  viewCount?: number;
  likeCount?: number;
  tags?: { tag: Tag }[] | string[];
  status?: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED" | string;
  isPinned?: boolean;
  isFeatured?: boolean;
  isTrending?: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  seoKeywords?: string | null;
  ogImage?: string | null;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  excerpt?: string;
  image?: string | null;
  level?: string | null;
  duration?: string | null;
  price?: number | null;
  isFree?: boolean;
  isPublished?: boolean;
  studentsCount?: number;
}

export interface Page {
  id: string;
  title: string;
  slug: string;
  content?: string;
  isPublished?: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  content?: string | null;
  link?: string | null;
  isActive?: boolean;
}

export interface Slider {
  id: string;
  title: string;
  image: string;
  link?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  content?: string;
  text?: string;
  avatar?: string | null;
  rating?: number;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  sortOrder?: number;
}

export interface SiteStats {
  articles: number;
  courses: number;
  students: number;
  teachers: number;
}

export interface DashboardStats {
  users: number;
  articles: number;
  publishedArticles: number;
  comments: number;
  courses: number;
  subscribers: number;
  totalViews: number;
  recentArticles?: { id: string; title: string; status: string; createdAt: string }[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiError {
  message: string;
  status?: number;
}
