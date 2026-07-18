import { Request, Response, NextFunction } from "express";
import { ArticleStatus } from "@prisma/client";
import { z } from "zod";
import readingTime from "reading-time";
import { prisma } from "../utils/prisma";
import { sendSuccess, sendPaginated, AppError } from "../utils/apiResponse";
import { parsePagination } from "../utils/pagination";
import { uniqueSlug } from "../utils/slug";
import { logActivity } from "../services/activityLog.service";
import { paramString } from "../utils/params";

const articleBodySchema = z.object({
  title: z.string().min(3),
  slug: z.string().optional(),
  excerpt: z.string().optional(),
  content: z.string().min(1),
  featuredImage: z.string().optional(),
  status: z.nativeEnum(ArticleStatus).optional(),
  isPinned: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isTrending: z.boolean().optional(),
  publishedAt: z.string().datetime().optional().nullable(),
  scheduledAt: z.string().datetime().optional().nullable(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  seoKeywords: z.string().optional(),
  ogImage: z.string().optional(),
  categoryId: z.string().optional().nullable(),
  tagIds: z.array(z.string()).optional(),
  tagNames: z.array(z.string()).optional(),
  readingTime: z.number().optional(),
});

const articleInclude = {
  author: { select: { id: true, name: true, avatar: true } },
  category: { select: { id: true, name: true, slug: true } },
  tags: { include: { tag: true } },
};

function mapArticleTags(tagIds?: string[]) {
  if (!tagIds?.length) return undefined;
  return {
    create: tagIds.map((tagId) => ({ tagId })),
  };
}

async function resolveTagIds(tagIds?: string[], tagNames?: string[]): Promise<string[] | undefined> {
  if (tagIds !== undefined && !tagNames?.length) return tagIds;
  if (!tagNames?.length) return tagIds;
  const ids = [...(tagIds ?? [])];
  for (const name of tagNames) {
    const clean = name.trim();
    if (!clean) continue;
    const slug = await uniqueSlug("tag", clean);
    const existing = await prisma.tag.findFirst({
      where: { OR: [{ name: clean }, { slug }] },
    });
    if (existing) {
      ids.push(existing.id);
    } else {
      const created = await prisma.tag.create({ data: { name: clean, slug } });
      ids.push(created.id);
    }
  }
  return [...new Set(ids)];
}

async function syncTags(articleId: string, tagIds?: string[]) {
  if (tagIds === undefined) return;
  await prisma.articleTag.deleteMany({ where: { articleId } });
  if (tagIds.length) {
    await prisma.articleTag.createMany({
      data: tagIds.map((tagId) => ({ articleId, tagId })),
    });
  }
}

export async function listArticles(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = parsePagination(req.query as { page?: string; limit?: string });
    const status = req.query.status as ArticleStatus | undefined;
    const categoryId = req.query.categoryId as string | undefined;
    const authorId = req.query.authorId as string | undefined;
    const featured = req.query.featured === "true";
    const pinned = req.query.pinned === "true";

    const isPublic = !req.user || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(req.user.role);
    const where: Record<string, unknown> = {};
    if (isPublic) where.status = ArticleStatus.PUBLISHED;
    else if (status) where.status = status;
    if (categoryId) where.categoryId = categoryId;
    if (authorId) where.authorId = authorId;
    if (featured) where.isFeatured = true;
    if (pinned) where.isPinned = true;

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        skip,
        take: limit,
        include: articleInclude,
        orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
      }),
      prisma.article.count({ where }),
    ]);

    const data = articles.map((a) => ({
      ...a,
      tags: a.tags.map((t) => t.tag),
    }));
    sendPaginated(res, data, total, page, limit);
  } catch (e) {
    next(e);
  }
}

export async function getArticleBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const article = await prisma.article.findUnique({
      where: { slug: paramString(req, "slug") },
      include: {
        ...articleInclude,
        versions: { orderBy: { version: "desc" }, take: 5 },
        comments: {
          where: { parentId: null, isApproved: true },
          include: {
            user: { select: { id: true, name: true, avatar: true } },
            replies: {
              include: { user: { select: { id: true, name: true, avatar: true } } },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });
    if (!article) throw new AppError(404, "Məqalə tapılmadı");

    const isStaff =
      req.user &&
      ["SUPER_ADMIN", "ADMIN", "EDITOR", "AUTHOR", "TEACHER"].includes(req.user.role);
    if (article.status !== ArticleStatus.PUBLISHED && !isStaff) {
      throw new AppError(404, "Məqalə tapılmadı");
    }

    await prisma.article.update({
      where: { id: article.id },
      data: { viewCount: { increment: 1 } },
    });

    if (req.user) {
      await prisma.readingHistory.upsert({
        where: {
          userId_articleId: { userId: req.user.id, articleId: article.id },
        },
        create: { userId: req.user.id, articleId: article.id },
        update: { readAt: new Date() },
      });
    }

    sendSuccess(res, {
      ...article,
      tags: article.tags.map((t) => t.tag),
      viewCount: article.viewCount + 1,
    });
  } catch (e) {
    next(e);
  }
}

export async function getArticle(req: Request, res: Response, next: NextFunction) {
  try {
    const article = await prisma.article.findUnique({
      where: { id: paramString(req) },
      include: articleInclude,
    });
    if (!article) throw new AppError(404, "Məqalə tapılmadı");
    sendSuccess(res, { ...article, tags: article.tags.map((t) => t.tag) });
  } catch (e) {
    next(e);
  }
}

export async function createArticle(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError(401, "Giriş tələb olunur");
    const body = articleBodySchema.parse(req.body);
    const slug = body.slug || (await uniqueSlug("article", body.title));
    const rt = readingTime(body.content);
    const { tagIds, tagNames, readingTime: _rt, ...rest } = body;
    const resolvedTags = await resolveTagIds(tagIds, tagNames);

    const article = await prisma.article.create({
      data: {
        ...rest,
        slug,
        authorId: req.user.id,
        readingTime: body.readingTime ?? Math.ceil(rt.minutes),
        publishedAt: body.status === ArticleStatus.PUBLISHED ? new Date() : body.publishedAt ? new Date(body.publishedAt) : undefined,
        scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : undefined,
        tags: mapArticleTags(resolvedTags),
      },
      include: articleInclude,
    });

    await prisma.articleVersion.create({
      data: {
        articleId: article.id,
        version: 1,
        title: article.title,
        content: article.content,
        excerpt: article.excerpt,
        createdById: req.user.id,
      },
    });

    await logActivity({
      userId: req.user.id,
      action: "CREATE_ARTICLE",
      entity: "Article",
      entityId: article.id,
      ip: req.ip,
    });

    sendSuccess(res, { ...article, tags: article.tags.map((t) => t.tag) }, "Məqalə yaradıldı", 201);
  } catch (e) {
    next(e);
  }
}

export async function updateArticle(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError(401, "Giriş tələb olunur");
    const id = paramString(req);
    const body = articleBodySchema.partial().parse(req.body);
    const existing = await prisma.article.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, "Məqalə tapılmadı");

    const { tagIds, tagNames, readingTime: bodyRt, ...rest } = body;
    const resolvedTags = await resolveTagIds(tagIds, tagNames);
    const slug =
      body.title && !body.slug
        ? await uniqueSlug("article", body.title, id)
        : body.slug;

    const data: Record<string, unknown> = { ...rest, slug };
    if (body.content) {
      data.readingTime = bodyRt ?? Math.ceil(readingTime(body.content).minutes);
    } else if (bodyRt !== undefined) {
      data.readingTime = bodyRt;
    }
    if (body.publishedAt !== undefined) {
      data.publishedAt = body.publishedAt ? new Date(body.publishedAt) : null;
    }
    if (body.scheduledAt !== undefined) {
      data.scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : null;
    }

    const article = await prisma.article.update({
      where: { id },
      data,
      include: articleInclude,
    });

    await syncTags(article.id, resolvedTags);

    const versionCount = await prisma.articleVersion.count({
      where: { articleId: article.id },
    });
    await prisma.articleVersion.create({
      data: {
        articleId: article.id,
        version: versionCount + 1,
        title: article.title,
        content: article.content,
        excerpt: article.excerpt,
        createdById: req.user.id,
      },
    });

    const refreshed = await prisma.article.findUnique({
      where: { id: article.id },
      include: articleInclude,
    });

    sendSuccess(res, {
      ...refreshed,
      tags: refreshed!.tags.map((t) => t.tag),
    }, "Məqalə yeniləndi");
  } catch (e) {
    next(e);
  }
}

export async function deleteArticle(req: Request, res: Response, next: NextFunction) {
  try {
    await prisma.article.delete({ where: { id: paramString(req) } });
    await logActivity({
      userId: req.user?.id,
      action: "DELETE_ARTICLE",
      entity: "Article",
      entityId: paramString(req),
      ip: req.ip,
    });
    sendSuccess(res, null, "Məqalə silindi");
  } catch (e) {
    next(e);
  }
}

export async function publishArticle(req: Request, res: Response, next: NextFunction) {
  try {
    const article = await prisma.article.update({
      where: { id: paramString(req) },
      data: { status: ArticleStatus.PUBLISHED, publishedAt: new Date() },
      include: articleInclude,
    });
    sendSuccess(res, article, "Məqalə dərc edildi");
  } catch (e) {
    next(e);
  }
}

export async function scheduleArticle(req: Request, res: Response, next: NextFunction) {
  try {
    const scheduledAt = z.string().datetime().parse(req.body.scheduledAt);
    const article = await prisma.article.update({
      where: { id: paramString(req) },
      data: {
        status: ArticleStatus.SCHEDULED,
        scheduledAt: new Date(scheduledAt),
      },
    });
    sendSuccess(res, article, "Məqalə planlaşdırıldı");
  } catch (e) {
    next(e);
  }
}

export async function pinArticle(req: Request, res: Response, next: NextFunction) {
  try {
    const isPinned = z.boolean().parse(req.body.isPinned ?? true);
    const article = await prisma.article.update({
      where: { id: paramString(req) },
      data: { isPinned },
    });
    sendSuccess(res, article, isPinned ? "Məqalə bərkidildi" : "Bərkitmə götürüldü");
  } catch (e) {
    next(e);
  }
}

export async function featureArticle(req: Request, res: Response, next: NextFunction) {
  try {
    const isFeatured = z.boolean().parse(req.body.isFeatured ?? true);
    const article = await prisma.article.update({
      where: { id: paramString(req) },
      data: { isFeatured },
    });
    sendSuccess(res, article);
  } catch (e) {
    next(e);
  }
}

export async function listArticleVersions(req: Request, res: Response, next: NextFunction) {
  try {
    const versions = await prisma.articleVersion.findMany({
      where: { articleId: paramString(req) },
      orderBy: { version: "desc" },
      include: { createdBy: { select: { id: true, name: true } } },
    });
    sendSuccess(res, versions);
  } catch (e) {
    next(e);
  }
}

export async function previewArticle(req: Request, res: Response, next: NextFunction) {
  try {
    const article = await prisma.article.findUnique({
      where: { id: paramString(req) },
      include: articleInclude,
    });
    if (!article) throw new AppError(404, "Məqalə tapılmadı");
    sendSuccess(res, { ...article, tags: article.tags.map((t) => t.tag), preview: true });
  } catch (e) {
    next(e);
  }
}
