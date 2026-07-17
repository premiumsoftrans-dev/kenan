import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/apiResponse";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
    });
  }

  if (err && typeof err === "object" && "code" in err) {
    const prismaErr = err as { code?: string; meta?: { target?: string } };
    if (prismaErr.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Bu məlumat artıq mövcuddur",
      });
    }
    if (prismaErr.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Qeyd tapılmadı",
      });
    }
  }

  console.error(err);
  return res.status(500).json({
    success: false,
    message: "Daxili server xətası",
  });
}

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({
    success: false,
    message: "Endpoint tapılmadı",
  });
}
