import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { Role } from "@prisma/client";
import { prisma } from "../utils/prisma";
import { sendSuccess, AppError } from "../utils/apiResponse";
import {
  hashPassword,
  comparePassword,
  signAccessToken,
  signRefreshToken,
  storeRefreshToken,
  revokeRefreshToken,
  revokeAllUserRefreshTokens,
  generateSecureToken,
} from "../services/auth.service";
import { logActivity } from "../services/activityLog.service";
import { env } from "../config/env";

const registerSchema = z.object({
  email: z.string().email("Düzgün e-poçt daxil edin"),
  password: z.string().min(8, "Şifrə ən azı 8 simvol olmalıdır"),
  name: z.string().min(2, "Ad ən azı 2 simvol olmalıdır"),
  role: z.nativeEnum(Role).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function setTokenCookies(res: Response, accessToken: string, refreshToken: string) {
  const isProd = env.nodeEnv === "production";
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    maxAge: 15 * 60 * 1000,
  });
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/api/auth",
  });
}

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const body = registerSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { email: body.email } });
    if (existing) throw new AppError(409, "Bu e-poçt artıq qeydiyyatdadır");

    const role =
      body.role === Role.ADMIN || body.role === Role.SUPER_ADMIN
        ? Role.STUDENT
        : body.role ?? Role.STUDENT;

    const hashed = await hashPassword(body.password);
    const user = await prisma.user.create({
      data: {
        email: body.email,
        password: hashed,
        name: body.name,
        role,
      },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });

    const verifyToken = generateSecureToken();
    await prisma.emailVerificationToken.create({
      data: {
        email: user.email,
        token: verifyToken,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    await logActivity({
      userId: user.id,
      action: "REGISTER",
      entity: "User",
      entityId: user.id,
      ip: req.ip,
    });

    sendSuccess(
      res,
      { user, verifyToken: env.nodeEnv === "development" ? verifyToken : undefined },
      "Qeydiyyat uğurla tamamlandı",
      201
    );
  } catch (e) {
    next(e);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const body = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user) throw new AppError(401, "E-poçt və ya şifrə yanlışdır");

    const ok = await comparePassword(body.password, user.password);
    if (!ok) throw new AppError(401, "E-poçt və ya şifrə yanlışdır");

    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);
    await storeRefreshToken(user.id, refreshToken);

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    setTokenCookies(res, accessToken, refreshToken);

    await logActivity({
      userId: user.id,
      action: "LOGIN",
      entity: "User",
      entityId: user.id,
      ip: req.ip,
    });

    sendSuccess(res, {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        isVerified: user.isVerified,
      },
      accessToken,
      refreshToken,
    }, "Giriş uğurludur");
  } catch (e) {
    next(e);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const token =
      req.body.refreshToken || req.cookies?.refreshToken;
    if (!token) throw new AppError(401, "Yeniləmə tokeni tələb olunur");

    const { verifyRefreshToken } = await import("../services/auth.service");
    const payload = verifyRefreshToken(token);

    const stored = await prisma.refreshToken.findUnique({ where: { token } });
    if (!stored || stored.expiresAt < new Date()) {
      throw new AppError(401, "Token etibarsızdır");
    }

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) throw new AppError(401, "İstifadəçi tapılmadı");

    await revokeRefreshToken(token);

    const newPayload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = signAccessToken(newPayload);
    const refreshToken = signRefreshToken(newPayload);
    await storeRefreshToken(user.id, refreshToken);

    setTokenCookies(res, accessToken, refreshToken);

    sendSuccess(res, { accessToken, refreshToken }, "Token yeniləndi");
  } catch (e) {
    next(e);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.body.refreshToken || req.cookies?.refreshToken;
    if (token) await revokeRefreshToken(token);
    if (req.user) {
      await logActivity({
        userId: req.user.id,
        action: "LOGOUT",
        ip: req.ip,
      });
    }
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken", { path: "/api/auth" });
    sendSuccess(res, null, "Çıxış edildi");
  } catch (e) {
    next(e);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError(401, "Giriş tələb olunur");
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        bio: true,
        role: true,
        isVerified: true,
        twoFactorEnabled: true,
        lastLogin: true,
        createdAt: true,
      },
    });
    sendSuccess(res, user);
  } catch (e) {
    next(e);
  }
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const email = z.string().email().parse(req.body.email);
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      const token = generateSecureToken();
      await prisma.passwordResetToken.deleteMany({ where: { email } });
      await prisma.passwordResetToken.create({
        data: {
          email,
          token,
          expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        },
      });
      sendSuccess(
        res,
        env.nodeEnv === "development" ? { resetToken: token } : {},
        "Şifrə bərpa linki e-poçtunuza göndərildi"
      );
    } else {
      sendSuccess(res, {}, "Şifrə bərpa linki e-poçtunuza göndərildi");
    }
  } catch (e) {
    next(e);
  }
}

export async function verifyEmail(req: Request, res: Response, next: NextFunction) {
  try {
    const token = z.string().min(1).parse(req.body.token);
    const record = await prisma.emailVerificationToken.findUnique({
      where: { token },
    });
    if (!record || record.expiresAt < new Date()) {
      throw new AppError(400, "Doğrulama tokeni etibarsızdır");
    }
    await prisma.user.update({
      where: { email: record.email },
      data: { isVerified: true },
    });
    await prisma.emailVerificationToken.delete({ where: { token } });
    sendSuccess(res, null, "E-poçt uğurla doğrulandı");
  } catch (e) {
    next(e);
  }
}

export async function resetPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      token: z.string(),
      password: z.string().min(8),
    });
    const { token, password } = schema.parse(req.body);
    const record = await prisma.passwordResetToken.findUnique({ where: { token } });
    if (!record || record.expiresAt < new Date()) {
      throw new AppError(400, "Bərpa tokeni etibarsızdır");
    }
    const hashed = await hashPassword(password);
    await prisma.user.update({
      where: { email: record.email },
      data: { password: hashed },
    });
    await prisma.passwordResetToken.delete({ where: { token } });
    const user = await prisma.user.findUnique({ where: { email: record.email } });
    if (user) await revokeAllUserRefreshTokens(user.id);
    sendSuccess(res, null, "Şifrə yeniləndi");
  } catch (e) {
    next(e);
  }
}
