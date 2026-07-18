import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { sendSuccess, AppError } from "../utils/apiResponse";
import { uniqueSlug } from "../utils/slug";
import { paramString } from "../utils/params";

const schema = z.object({
  name: z.string().min(2),
  slug: z.string().optional(),
});

export async function listTags(_req: Request, res: Response, next: NextFunction) {
  try {
    const tags = await prisma.tag.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { articles: true } } },
    });
    sendSuccess(res, tags);
  } catch (e) {
    next(e);
  }
}

export async function getTag(req: Request, res: Response, next: NextFunction) {
  try {
    const id = paramString(req);
    const tag = await prisma.tag.findFirst({
      where: { OR: [{ id }, { slug: id }] },
    });
    if (!tag) throw new AppError(404, "Teq tapılmadı");
    sendSuccess(res, tag);
  } catch (e) {
    next(e);
  }
}

export async function createTag(req: Request, res: Response, next: NextFunction) {
  try {
    const body = schema.parse(req.body);
    const slug = body.slug || (await uniqueSlug("tag", body.name));
    const tag = await prisma.tag.create({ data: { ...body, slug } });
    sendSuccess(res, tag, "Teq yaradıldı", 201);
  } catch (e) {
    next(e);
  }
}

export async function updateTag(req: Request, res: Response, next: NextFunction) {
  try {
    const body = schema.partial().parse(req.body);
    const slug =
      body.name && !body.slug
        ? await uniqueSlug("tag", body.name, paramString(req))
        : body.slug;
    const tag = await prisma.tag.update({
      where: { id: paramString(req) },
      data: { ...body, slug },
    });
    sendSuccess(res, tag, "Teq yeniləndi");
  } catch (e) {
    next(e);
  }
}

export async function deleteTag(req: Request, res: Response, next: NextFunction) {
  try {
    await prisma.tag.delete({ where: { id: paramString(req) } });
    sendSuccess(res, null, "Teq silindi");
  } catch (e) {
    next(e);
  }
}
