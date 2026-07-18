import { Request, Response, NextFunction } from "express";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { sendSuccess, sendPaginated, AppError } from "../utils/apiResponse";
import { parsePagination } from "../utils/pagination";
import { hashPassword } from "../services/auth.service";
import { logActivity } from "../services/activityLog.service";
import { paramString } from "../utils/params";

const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  role: z.nativeEnum(Role).optional(),
  bio: z.string().optional(),
  avatar: z.string().optional(),
  isVerified: z.boolean().optional(),
  password: z.string().min(8).optional(),
});

export async function listUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = parsePagination(req.query as { page?: string; limit?: string });
    const role = req.query.role as Role | undefined;
    const where = role ? { role } : {};
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          avatar: true,
          isVerified: true,
          lastLogin: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.count({ where }),
    ]);
    sendPaginated(res, users, total, page, limit);
  } catch (e) {
    next(e);
  }
}

export async function getUser(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: paramString(req) },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        bio: true,
        isVerified: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { articles: true, comments: true } },
      },
    });
    if (!user) throw new AppError(404, "İstifadəçi tapılmadı");
    sendSuccess(res, user);
  } catch (e) {
    next(e);
  }
}

export async function createUser(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      email: z.string().email(),
      password: z.string().min(8),
      name: z.string().min(2),
      role: z.nativeEnum(Role).default(Role.STUDENT),
    });
    const body = schema.parse(req.body);
    const hashed = await hashPassword(body.password);
    const user = await prisma.user.create({
      data: { ...body, password: hashed },
      select: { id: true, email: true, name: true, role: true },
    });
    await logActivity({
      userId: req.user?.id,
      action: "CREATE_USER",
      entity: "User",
      entityId: user.id,
      ip: req.ip,
    });
    sendSuccess(res, user, "İstifadəçi yaradıldı", 201);
  } catch (e) {
    next(e);
  }
}

export async function updateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const body = updateUserSchema.parse(req.body);
    const data: Record<string, unknown> = { ...body };
    if (body.password) {
      data.password = await hashPassword(body.password);
    }
    const user = await prisma.user.update({
      where: { id: paramString(req) },
      data,
      select: { id: true, email: true, name: true, role: true, avatar: true, bio: true },
    });
    await logActivity({
      userId: req.user?.id,
      action: "UPDATE_USER",
      entity: "User",
      entityId: user.id,
      ip: req.ip,
    });
    sendSuccess(res, user, "İstifadəçi yeniləndi");
  } catch (e) {
    next(e);
  }
}

export async function deleteUser(req: Request, res: Response, next: NextFunction) {
  try {
    const id = paramString(req);
    if (id === req.user?.id) {
      throw new AppError(400, "Öz hesabınızı silə bilməzsiniz");
    }
    await prisma.user.delete({ where: { id } });
    await logActivity({
      userId: req.user?.id,
      action: "DELETE_USER",
      entity: "User",
      entityId: id,
      ip: req.ip,
    });
    sendSuccess(res, null, "İstifadəçi silindi");
  } catch (e) {
    next(e);
  }
}
