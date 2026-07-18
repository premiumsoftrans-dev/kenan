import { Request, Response, NextFunction } from "express";
import { MenuItemType } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { sendSuccess, AppError } from "../utils/apiResponse";
import { slugify } from "../utils/slug";
import { paramString } from "../utils/params";

const menuSchema = z.object({
  name: z.string().min(2),
  slug: z.string().optional(),
});

const itemSchema = z.object({
  label: z.string().min(1),
  type: z.nativeEnum(MenuItemType).optional(),
  url: z.string().optional(),
  pageId: z.string().optional(),
  categoryId: z.string().optional(),
  icon: z.string().optional(),
  target: z.string().optional(),
  sortOrder: z.number().int().optional(),
  parentId: z.string().optional().nullable(),
});

export async function listMenus(_req: Request, res: Response, next: NextFunction) {
  try {
    const menus = await prisma.menu.findMany({
      include: {
        items: {
          where: { parentId: null },
          orderBy: { sortOrder: "asc" },
          include: {
            children: { orderBy: { sortOrder: "asc" } },
          },
        },
      },
    });
    sendSuccess(res, menus);
  } catch (e) {
    next(e);
  }
}

export async function getMenu(req: Request, res: Response, next: NextFunction) {
  try {
    const id = paramString(req);
    const menu = await prisma.menu.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        items: {
          where: { parentId: null },
          orderBy: { sortOrder: "asc" },
          include: { children: { orderBy: { sortOrder: "asc" } } },
        },
      },
    });
    if (!menu) throw new AppError(404, "Menyu tapılmadı");
    sendSuccess(res, menu);
  } catch (e) {
    next(e);
  }
}

export async function createMenu(req: Request, res: Response, next: NextFunction) {
  try {
    const body = menuSchema.parse(req.body);
    const slug = body.slug || slugify(body.name);
    const menu = await prisma.menu.create({ data: { name: body.name, slug } });
    sendSuccess(res, menu, "Menyu yaradıldı", 201);
  } catch (e) {
    next(e);
  }
}

export async function updateMenu(req: Request, res: Response, next: NextFunction) {
  try {
    const body = menuSchema.partial().parse(req.body);
    const menu = await prisma.menu.update({
      where: { id: paramString(req) },
      data: body,
    });
    sendSuccess(res, menu);
  } catch (e) {
    next(e);
  }
}

export async function deleteMenu(req: Request, res: Response, next: NextFunction) {
  try {
    await prisma.menu.delete({ where: { id: paramString(req) } });
    sendSuccess(res, null, "Menyu silindi");
  } catch (e) {
    next(e);
  }
}

export async function createMenuItem(req: Request, res: Response, next: NextFunction) {
  try {
    const menuId = paramString(req, "menuId") || paramString(req);
    const body = itemSchema.parse(req.body);
    const item = await prisma.menuItem.create({
      data: { ...body, menuId },
    });
    sendSuccess(res, item, "Menyu elementi əlavə edildi", 201);
  } catch (e) {
    next(e);
  }
}

export async function updateMenuItem(req: Request, res: Response, next: NextFunction) {
  try {
    const body = itemSchema.partial().parse(req.body);
    const item = await prisma.menuItem.update({
      where: { id: paramString(req, "itemId") },
      data: body,
    });
    sendSuccess(res, item);
  } catch (e) {
    next(e);
  }
}

export async function deleteMenuItem(req: Request, res: Response, next: NextFunction) {
  try {
    await prisma.menuItem.delete({ where: { id: paramString(req, "itemId") } });
    sendSuccess(res, null, "Menyu elementi silindi");
  } catch (e) {
    next(e);
  }
}
