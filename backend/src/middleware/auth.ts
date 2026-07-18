import { Request, Response, NextFunction } from "express";
import { Role } from "@prisma/client";
import { verifyAccessToken } from "../services/auth.service";
import { prisma } from "../utils/prisma";
import { AppError } from "../utils/apiResponse";

export type AuthUser = {
  id: string;
  email: string;
  role: Role;
  name: string;
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization;
  const token =
    header?.startsWith("Bearer ") ? header.slice(7) : req.cookies?.accessToken;

  if (!token) {
    return next(new AppError(401, "Giriş tələb olunur"));
  }

  try {
    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true, name: true },
    });
    if (!user) {
      return next(new AppError(401, "İstifadəçi tapılmadı"));
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization;
  const token =
    header?.startsWith("Bearer ") ? header.slice(7) : req.cookies?.accessToken;

  if (!token) return next();

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    return next();
  }
  prisma.user
    .findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true, name: true },
    })
    .then((user) => {
      if (user) req.user = user;
      next();
    })
    .catch(() => next());
}

export function requireRoles(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError(401, "Giriş tələb olunur"));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, "Bu əməliyyat üçün icazəniz yoxdur"));
    }
    next();
  };
}

export const adminRoles: Role[] = [Role.SUPER_ADMIN, Role.ADMIN];
export const contentRoles: Role[] = [
  Role.SUPER_ADMIN,
  Role.ADMIN,
  Role.EDITOR,
  Role.TEACHER,
  Role.AUTHOR,
];
