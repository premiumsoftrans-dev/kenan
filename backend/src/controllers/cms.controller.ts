import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { sendSuccess, AppError } from "../utils/apiResponse";
import { parsePagination } from "../utils/pagination";
import { sendPaginated } from "../utils/apiResponse";
import { paramString } from "../utils/params";

type CrudConfig = {
  model: keyof typeof prisma;
  nameAz: string;
  orderBy?: Record<string, "asc" | "desc">;
};

function getDelegate(model: string) {
  return (prisma as unknown as Record<
    string,
    {
      findMany: (args: unknown) => Promise<unknown[]>;
      findUnique: (args: unknown) => Promise<unknown>;
      create: (args: unknown) => Promise<unknown>;
      update: (args: unknown) => Promise<unknown>;
      delete: (args: unknown) => Promise<unknown>;
      count?: (args?: unknown) => Promise<number>;
    }
  >)[model];
}

export function makeCrudController(config: CrudConfig) {
  const delegate = () => getDelegate(config.model as string);

  return {
    async list(req: Request, res: Response, next: NextFunction) {
      try {
        const { page, limit, skip } = parsePagination(req.query as { page?: string; limit?: string });
        const d = delegate();
        const [items, total] = await Promise.all([
          d.findMany({
            skip,
            take: limit,
            orderBy: config.orderBy || { createdAt: "desc" },
          }),
          d.count ? d.count() : Promise.resolve(0),
        ]);
        if (d.count) sendPaginated(res, items, total as number, page, limit);
        else sendSuccess(res, items);
      } catch (e) {
        next(e);
      }
    },
    async get(req: Request, res: Response, next: NextFunction) {
      try {
        const item = await delegate().findUnique({ where: { id: paramString(req) } });
        if (!item) throw new AppError(404, `${config.nameAz} tapılmadı`);
        sendSuccess(res, item);
      } catch (e) {
        next(e);
      }
    },
    async create(req: Request, res: Response, next: NextFunction) {
      try {
        const item = await delegate().create({ data: req.body });
        sendSuccess(res, item, `${config.nameAz} yaradıldı`, 201);
      } catch (e) {
        next(e);
      }
    },
    async update(req: Request, res: Response, next: NextFunction) {
      try {
        const item = await delegate().update({
          where: { id: paramString(req) },
          data: req.body,
        });
        sendSuccess(res, item, `${config.nameAz} yeniləndi`);
      } catch (e) {
        next(e);
      }
    },
    async remove(req: Request, res: Response, next: NextFunction) {
      try {
        await delegate().delete({ where: { id: paramString(req) } });
        sendSuccess(res, null, `${config.nameAz} silindi`);
      } catch (e) {
        next(e);
      }
    },
  };
}

export const announcementsCtrl = makeCrudController({
  model: "announcement",
  nameAz: "Elan",
  orderBy: { sortOrder: "asc" },
});

export const slidersCtrl = makeCrudController({
  model: "slider",
  nameAz: "Slayder",
  orderBy: { sortOrder: "asc" },
});

export const testimonialsCtrl = makeCrudController({
  model: "testimonial",
  nameAz: "Rəy",
  orderBy: { sortOrder: "asc" },
});

export const faqsCtrl = makeCrudController({
  model: "fAQ",
  nameAz: "FAQ",
  orderBy: { sortOrder: "asc" },
});

export async function subscribeNewsletter(req: Request, res: Response, next: NextFunction) {
  try {
    const email = z.string().email("Düzgün e-poçt daxil edin").parse(req.body.email);
    const sub = await prisma.newsletterSubscriber.upsert({
      where: { email },
      create: { email },
      update: { isActive: true },
    });
    sendSuccess(res, sub, "Bülletenə abunə oldunuz", 201);
  } catch (e) {
    next(e);
  }
}

export async function dashboardStats(_req: Request, res: Response, next: NextFunction) {
  try {
    const [
      users,
      articles,
      publishedArticles,
      comments,
      courses,
      subscribers,
      views,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.article.count(),
      prisma.article.count({ where: { status: "PUBLISHED" } }),
      prisma.comment.count(),
      prisma.course.count(),
      prisma.newsletterSubscriber.count({ where: { isActive: true } }),
      prisma.article.aggregate({ _sum: { viewCount: true } }),
    ]);

    const recentArticles = await prisma.article.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, status: true, createdAt: true, viewCount: true },
    });

    sendSuccess(res, {
      users,
      articles,
      publishedArticles,
      comments,
      courses,
      subscribers,
      totalViews: views._sum.viewCount || 0,
      recentArticles,
    });
  } catch (e) {
    next(e);
  }
}

export async function search(req: Request, res: Response, next: NextFunction) {
  try {
    const q = (req.query.q as string)?.trim();
    if (!q || q.length < 2) {
      return sendSuccess(res, { articles: [], courses: [], pages: [] });
    }
    const [articles, courses, pages] = await Promise.all([
      prisma.article.findMany({
        where: {
          status: "PUBLISHED",
          OR: [
            { title: { contains: q } },
            { excerpt: { contains: q } },
            { content: { contains: q } },
          ],
        },
        take: 20,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          publishedAt: true,
        },
      }),
      prisma.course.findMany({
        where: {
          isPublished: true,
          OR: [{ title: { contains: q } }, { description: { contains: q } }],
        },
        take: 10,
        select: { id: true, title: true, slug: true, description: true },
      }),
      prisma.page.findMany({
        where: {
          isPublished: true,
          OR: [{ title: { contains: q } }, { content: { contains: q } }],
        },
        take: 10,
        select: { id: true, title: true, slug: true },
      }),
    ]);
    sendSuccess(res, { articles, courses, pages, query: q });
  } catch (e) {
    next(e);
  }
}

export async function listSettings(_req: Request, res: Response, next: NextFunction) {
  try {
    const settings = await prisma.setting.findMany();
    const map: Record<string, unknown> = {};
    for (const s of settings) {
      try {
        map[s.key] = JSON.parse(s.value);
      } catch {
        map[s.key] = s.value;
      }
    }
    sendSuccess(res, map);
  } catch (e) {
    next(e);
  }
}

export async function upsertSetting(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      key: z.string().min(1),
      value: z.unknown(),
    });
    const { key, value } = schema.parse(req.body);
    const setting = await prisma.setting.upsert({
      where: { key },
      create: { key, value: JSON.stringify(value) },
      update: { value: JSON.stringify(value) },
    });
    sendSuccess(res, setting, "Parametr saxlanıldı");
  } catch (e) {
    next(e);
  }
}

export async function updateSettingByKey(req: Request, res: Response, next: NextFunction) {
  try {
    const value = req.body.value;
    const key = paramString(req, "key");
    const setting = await prisma.setting.upsert({
      where: { key },
      create: { key, value: JSON.stringify(value) },
      update: { value: JSON.stringify(value) },
    });
    sendSuccess(res, setting);
  } catch (e) {
    next(e);
  }
}

export async function deleteSetting(req: Request, res: Response, next: NextFunction) {
  try {
    await prisma.setting.delete({ where: { key: paramString(req, "key") } });
    sendSuccess(res, null, "Parametr silindi");
  } catch (e) {
    next(e);
  }
}

export async function sitemapData(_req: Request, res: Response, next: NextFunction) {
  try {
    const [articles, pages, courses, categories] = await Promise.all([
      prisma.article.findMany({
        where: { status: "PUBLISHED" },
        select: { slug: true, updatedAt: true, publishedAt: true },
      }),
      prisma.page.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.course.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.category.findMany({
        where: { isVisible: true },
        select: { slug: true, createdAt: true },
      }),
    ]);
    sendSuccess(res, { articles, pages, courses, categories });
  } catch (e) {
    next(e);
  }
}

export async function listActivityLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = parsePagination(req.query as { page?: string; limit?: string });
    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { id: true, name: true, email: true } } },
      }),
      prisma.activityLog.count(),
    ]);
    sendPaginated(res, logs, total, page, limit);
  } catch (e) {
    next(e);
  }
}

// Additional CMS entities
export const eventsCtrl = makeCrudController({ model: "event", nameAz: "Tədbir" });
export const bannersCtrl = makeCrudController({ model: "banner", nameAz: "Banner", orderBy: { sortOrder: "asc" } });
export const adsCtrl = makeCrudController({ model: "advertisement", nameAz: "Reklam" });
export const popupsCtrl = makeCrudController({ model: "popup", nameAz: "Popup" });
export const pollsCtrl = makeCrudController({ model: "poll", nameAz: "Sorğu" });
export const surveysCtrl = makeCrudController({ model: "survey", nameAz: "Anket" });

export async function submitContact(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      name: z.string().min(2),
      email: z.string().email(),
      subject: z.string().optional(),
      message: z.string().min(5),
    });
    const msg = await prisma.contactMessage.create({ data: schema.parse(req.body) });
    sendSuccess(res, msg, "Mesajınız göndərildi", 201);
  } catch (e) {
    next(e);
  }
}

export async function listContactMessages(req: Request, res: Response, next: NextFunction) {
  try {
    const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
    sendSuccess(res, messages);
  } catch (e) {
    next(e);
  }
}

export async function submitFeedback(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      name: z.string().optional(),
      email: z.string().email().optional(),
      rating: z.number().int().min(1).max(5).optional(),
      message: z.string().min(3),
    });
    const fb = await prisma.feedback.create({ data: schema.parse(req.body) });
    sendSuccess(res, fb, "Rəyiniz üçün təşəkkür edirik", 201);
  } catch (e) {
    next(e);
  }
}

export async function likeArticle(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError(401, "Giriş tələb olunur");
    const articleId = paramString(req);
    const existing = await prisma.like.findUnique({
      where: { userId_articleId: { userId: req.user.id, articleId } },
    });
    if (existing) {
      await prisma.like.delete({
        where: { userId_articleId: { userId: req.user.id, articleId } },
      });
      await prisma.article.update({
        where: { id: articleId },
        data: { likeCount: { decrement: 1 } },
      });
      return sendSuccess(res, { liked: false });
    }
    await prisma.like.create({ data: { userId: req.user.id, articleId } });
    await prisma.article.update({
      where: { id: articleId },
      data: { likeCount: { increment: 1 } },
    });
    sendSuccess(res, { liked: true });
  } catch (e) {
    next(e);
  }
}

export async function bookmarkArticle(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError(401, "Giriş tələb olunur");
    const articleId = paramString(req);
    const existing = await prisma.bookmark.findFirst({
      where: { userId: req.user.id, articleId },
    });
    if (existing) {
      await prisma.bookmark.delete({ where: { id: existing.id } });
      return sendSuccess(res, { bookmarked: false });
    }
    await prisma.bookmark.create({ data: { userId: req.user.id, articleId } });
    sendSuccess(res, { bookmarked: true });
  } catch (e) {
    next(e);
  }
}
