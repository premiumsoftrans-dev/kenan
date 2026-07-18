import multer from "multer";
import path from "path";
import fs from "fs";
import { env } from "../config/env";
import { AppError } from "../utils/apiResponse";

const uploadPath = path.resolve(process.cwd(), env.uploadDir);
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadPath);
  },
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${unique}${ext}`);
  },
});

const fileFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
  const allowed = /\.(jpg|jpeg|png|gif|webp|svg|pdf|mp4|webm|doc|docx)$/i;
  if (allowed.test(file.originalname) || file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new AppError(400, "Fayl formatı dəstəklənmir") as unknown as null, false);
  }
};

export const upload = multer({
  storage,
  limits: { fileSize: env.maxFileSizeMb * 1024 * 1024 },
  fileFilter,
});

export function getPublicUploadPath(filename: string): string {
  return `/${env.uploadDir}/${filename}`;
}
