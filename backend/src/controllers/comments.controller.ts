import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { sendSuccess, AppError } from "../utils/apiResponse";
import { paramString } from "../utils/params";

const schema = z.object({
  content: z.string().min(1),
  articleId: z.string(),
  parentId: z.string().optional().nullable(),
});

export async function listComments(req: Request, res: Response, next: NextFunction) {
  try {
    const articleId = req.query.articleId as string | undefined;
    const comments = await prisma.comment.findMany({
      where: {
        ...(articleId ? { articleId } : {}),
        parentId: null,
      },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
        replies: {
          include: { user: { select: { id: true, name: true, avatar: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    sendSuccess(res, comments);
  } catch (e) {
    next(e);
  }
}

export async function createComment(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError(401, "Giriş tələb olunur");
    const body = schema.parse(req.body);
    const comment = await prisma.comment.create({
      data: {
        content: body.content,
        articleId: body.articleId,
        parentId: body.parentId,
        userId: req.user.id,
      },
      include: { user: { select: { id: true, name: true, avatar: true } } },
    });
    sendSuccess(res, comment, "Şərh əlavə edildi", 201);
  } catch (e) {
    next(e);
  }
}

export async function updateComment(req: Request, res: Response, next: NextFunction) {
  try {
    const content = z.object({ content: z.string().min(1) }).parse(req.body);
    const id = paramString(req);
    const existing = await prisma.comment.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, "Şərh tapılmadı");
    if (req.user?.id !== existing.userId && !["ADMIN", "SUPER_ADMIN", "EDITOR"].includes(req.user?.role || "")) {
      throw new AppError(403, "İcazə yoxdur");
    }
    const comment = await prisma.comment.update({
      where: { id: paramString(req) },
      data: content,
    });
    sendSuccess(res, comment, "Şərh yeniləndi");
  } catch (e) {
    next(e);
  }
}

export async function deleteComment(req: Request, res: Response, next: NextFunction) {
  try {
    const id = paramString(req);
    const existing = await prisma.comment.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, "Şərh tapılmadı");
    if (req.user?.id !== existing.userId && !["ADMIN", "SUPER_ADMIN", "EDITOR"].includes(req.user?.role || "")) {
      throw new AppError(403, "İcazə yoxdur");
    }
    await prisma.comment.delete({ where: { id: paramString(req) } });
    sendSuccess(res, null, "Şərh silindi");
  } catch (e) {
    next(e);
  }
}

export async function likeComment(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError(401, "Giriş tələb olunur");
    const commentId = paramString(req);
    const existing = await prisma.commentLike.findUnique({
      where: { userId_commentId: { userId: req.user.id, commentId } },
    });
    if (existing) {
      await prisma.commentLike.delete({
        where: { userId_commentId: { userId: req.user.id, commentId } },
      });
      await prisma.comment.update({
        where: { id: commentId },
        data: { likeCount: { decrement: 1 } },
      });
      return sendSuccess(res, { liked: false }, "Bəyənmə götürüldü");
    }
    await prisma.commentLike.create({
      data: { userId: req.user.id, commentId },
    });
    await prisma.comment.update({
      where: { id: commentId },
      data: { likeCount: { increment: 1 } },
    });
    sendSuccess(res, { liked: true }, "Bəyənildi");
  } catch (e) {
    next(e);
  }
}

export async function approveComment(req: Request, res: Response, next: NextFunction) {
  try {
    const isApproved = z.boolean().parse(req.body.isApproved ?? true);
    const comment = await prisma.comment.update({
      where: { id: paramString(req) },
      data: { isApproved },
    });
    sendSuccess(res, comment);
  } catch (e) {
    next(e);
  }
}
