import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { sendSuccess, sendPaginated, AppError } from "../utils/apiResponse";
import { parsePagination } from "../utils/pagination";
import { uniqueSlug } from "../utils/slug";
import { paramString } from "../utils/params";

const schema = z.object({
  name: z.string().min(2),
  slug: z.string().optional(),
  description: z.string().optional(),
  icon: z.string().optional(),
  color: z.string().optional(),
  image: z.string().optional(),
  parentId: z.string().optional().nullable(),
  sortOrder: z.number().int().optional(),
  isVisible: z.boolean().optional(),
});

export async function listCategories(_req: Request, res: Response, next: NextFunction) {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { articles: true } } },
    });
    sendSuccess(res, categories);
  } catch (e) {
    next(e);
  }
}

export async function getCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const id = paramString(req);
    const category = await prisma.category.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        children: true,
        articles: {
          where: { status: "PUBLISHED" },
          take: 10,
          orderBy: { publishedAt: "desc" },
        },
      },
    });
    if (!category) throw new AppError(404, "Kateqoriya tapılmadı");
    sendSuccess(res, category);
  } catch (e) {
    next(e);
  }
}

export async function createCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const body = schema.parse(req.body);
    const slug = body.slug || (await uniqueSlug("category", body.name));
    const category = await prisma.category.create({
      data: { ...body, slug },
    });
    sendSuccess(res, category, "Kateqoriya yaradıldı", 201);
  } catch (e) {
    next(e);
  }
}

export async function updateCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const body = schema.partial().parse(req.body);
    const slug =
      body.name && !body.slug
        ? await uniqueSlug("category", body.name, paramString(req))
        : body.slug;
    const category = await prisma.category.update({
      where: { id: paramString(req) },
      data: { ...body, slug },
    });
    sendSuccess(res, category, "Kateqoriya yeniləndi");
  } catch (e) {
    next(e);
  }
}

export async function deleteCategory(req: Request, res: Response, next: NextFunction) {
  try {
    await prisma.category.delete({ where: { id: paramString(req) } });
    sendSuccess(res, null, "Kateqoriya silindi");
  } catch (e) {
    next(e);
  }
}
