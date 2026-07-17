import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import path from "path";
import fs from "fs";
import { prisma } from "../utils/prisma";
import { sendSuccess, AppError } from "../utils/apiResponse";
import { getPublicUploadPath } from "../middleware/upload";
import { uniqueSlug } from "../utils/slug";
import { env } from "../config/env";
import { paramString } from "../utils/params";

export async function listMedia(req: Request, res: Response, next: NextFunction) {
  try {
    const folderId = req.query.folderId as string | undefined;
    const media = await prisma.media.findMany({
      where: folderId ? { folderId } : {},
      orderBy: { createdAt: "desc" },
      include: {
        uploadedBy: { select: { id: true, name: true } },
        folder: true,
      },
    });
    sendSuccess(res, media);
  } catch (e) {
    next(e);
  }
}

export async function getMedia(req: Request, res: Response, next: NextFunction) {
  try {
    const item = await prisma.media.findUnique({
      where: { id: paramString(req) },
      include: { uploadedBy: { select: { id: true, name: true } } },
    });
    if (!item) throw new AppError(404, "Media tapılmadı");
    sendSuccess(res, item);
  } catch (e) {
    next(e);
  }
}

export async function uploadMedia(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError(401, "Giriş tələb olunur");
    const file = req.file;
    if (!file) throw new AppError(400, "Fayl seçilməyib");

    const folderId = req.body.folderId as string | undefined;
    const record = await prisma.media.create({
      data: {
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        path: getPublicUploadPath(file.filename),
        folderId: folderId || null,
        uploadedById: req.user.id,
      },
    });
    sendSuccess(res, record, "Fayl yükləndi", 201);
  } catch (e) {
    next(e);
  }
}

export async function deleteMedia(req: Request, res: Response, next: NextFunction) {
  try {
    const item = await prisma.media.findUnique({ where: { id: paramString(req) } });
    if (!item) throw new AppError(404, "Media tapılmadı");
    const filePath = path.join(process.cwd(), env.uploadDir, item.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await prisma.media.delete({ where: { id: paramString(req) } });
    sendSuccess(res, null, "Media silindi");
  } catch (e) {
    next(e);
  }
}

const folderSchema = z.object({
  name: z.string().min(1),
  slug: z.string().optional(),
  parentId: z.string().optional().nullable(),
});

export async function listFolders(_req: Request, res: Response, next: NextFunction) {
  try {
    const folders = await prisma.mediaFolder.findMany({
      include: { _count: { select: { media: true } } },
      orderBy: { name: "asc" },
    });
    sendSuccess(res, folders);
  } catch (e) {
    next(e);
  }
}

export async function createFolder(req: Request, res: Response, next: NextFunction) {
  try {
    const body = folderSchema.parse(req.body);
    const baseSlug = body.slug || body.name;
    let slug = baseSlug.toLowerCase().replace(/\s+/g, "-");
    let n = 0;
    while (await prisma.mediaFolder.findUnique({ where: { slug } })) {
      n++;
      slug = `${baseSlug}-${n}`;
    }
    const folder = await prisma.mediaFolder.create({
      data: { name: body.name, slug, parentId: body.parentId },
    });
    sendSuccess(res, folder, "Qovluq yaradıldı", 201);
  } catch (e) {
    next(e);
  }
}

export async function updateFolder(req: Request, res: Response, next: NextFunction) {
  try {
    const body = folderSchema.partial().parse(req.body);
    const folder = await prisma.mediaFolder.update({
      where: { id: paramString(req) },
      data: body,
    });
    sendSuccess(res, folder);
  } catch (e) {
    next(e);
  }
}

export async function deleteFolder(req: Request, res: Response, next: NextFunction) {
  try {
    await prisma.mediaFolder.delete({ where: { id: paramString(req) } });
    sendSuccess(res, null, "Qovluq silindi");
  } catch (e) {
    next(e);
  }
}
