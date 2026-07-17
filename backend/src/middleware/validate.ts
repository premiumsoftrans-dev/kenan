import { Request, Response, NextFunction } from "express";
import { ZodError, ZodSchema } from "zod";
import { AppError } from "../utils/apiResponse";

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (e) {
      if (e instanceof ZodError) {
        const msg = e.errors.map((x) => x.message).join("; ") || "Yanlış məlumat";
        next(new AppError(400, msg));
      } else next(e);
    }
  };
}

export function validateQuery<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.query = schema.parse(req.query) as typeof req.query;
      next();
    } catch (e) {
      if (e instanceof ZodError) {
        const msg = e.errors.map((x) => x.message).join("; ");
        next(new AppError(400, msg));
      } else next(e);
    }
  };
}
