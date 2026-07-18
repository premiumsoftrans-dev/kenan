import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { sendSuccess, AppError } from "../utils/apiResponse";
import { uniqueSlug } from "../utils/slug";
import { paramString } from "../utils/params";

const schema = z.object({
  title: z.string().min(2),
  slug: z.string().optional(),
  content: z.string(),
  template: z.string().optional(),
  isPublished: z.boolean().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  seoKeywords: z.string().optional(),
  showInMenu: z.boolean().optional(),
  menuOrder: z.number().int().optional(),
});

export async function listPages(req: Request, res: Response, next: NextFunction) {
  try {
    const publishedOnly = req.query.published === "true";
    const pages = await prisma.page.findMany({
      where: publishedOnly ? { isPublished: true } : undefined,
      orderBy: { menuOrder: "asc" },
    });
    sendSuccess(res, pages);
  } catch (e) {
    next(e);
  }
}

export async function getPage(req: Request, res: Response, next: NextFunction) {
  try {
    const id = paramString(req);
    const page = await prisma.page.findFirst({
      where: { OR: [{ id }, { slug: id }] },
    });
    if (!page) throw new AppError(404, "Səhifə tapılmadı");
    if (!page.isPublished && !req.user) throw new AppError(404, "Səhifə tapılmadı");
    sendSuccess(res, page);
  } catch (e) {
    next(e);
  }
}

export async function createPage(req: Request, res: Response, next: NextFunction) {
  try {
    const body = schema.parse(req.body);
    const slug = body.slug || (await uniqueSlug("page", body.title));
    const page = await prisma.page.create({ data: { ...body, slug } });
    sendSuccess(res, page, "Səhifə yaradıldı", 201);
  } catch (e) {
    next(e);
  }
}

export async function updatePage(req: Request, res: Response, next: NextFunction) {
  try {
    const body = schema.partial().parse(req.body);
    const slug =
      body.title && !body.slug
        ? await uniqueSlug("page", body.title, paramString(req))
        : body.slug;
    const page = await prisma.page.update({
      where: { id: paramString(req) },
      data: { ...body, slug },
    });
    sendSuccess(res, page, "Səhifə yeniləndi");
  } catch (e) {
    next(e);
  }
}

export async function deletePage(req: Request, res: Response, next: NextFunction) {
  try {
    await prisma.page.delete({ where: { id: paramString(req) } });
    sendSuccess(res, null, "Səhifə silindi");
  } catch (e) {
    next(e);
  }
}
