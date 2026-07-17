import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { sendSuccess, AppError } from "../utils/apiResponse";
import { uniqueSlug, slugify } from "../utils/slug";
import { paramString } from "../utils/params";

const courseSchema = z.object({
  title: z.string().min(3),
  slug: z.string().optional(),
  description: z.string().optional(),
  image: z.string().optional(),
  level: z.string().optional(),
  duration: z.string().optional(),
  isPublished: z.boolean().optional(),
  price: z.number().optional(),
  categoryIds: z.array(z.string()).optional(),
});

const lessonSchema = z.object({
  title: z.string().min(2),
  slug: z.string().optional(),
  content: z.string().optional(),
  videoUrl: z.string().optional(),
  duration: z.number().int().optional(),
  sortOrder: z.number().int().optional(),
  isFree: z.boolean().optional(),
});

export async function listCourses(req: Request, res: Response, next: NextFunction) {
  try {
    const publishedOnly = !req.user || !["SUPER_ADMIN", "ADMIN", "TEACHER"].includes(req.user.role);
    const courses = await prisma.course.findMany({
      where: publishedOnly ? { isPublished: true } : undefined,
      include: {
        lessons: { orderBy: { sortOrder: "asc" } },
        categories: { include: { category: true } },
        _count: { select: { enrollments: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    sendSuccess(res, courses);
  } catch (e) {
    next(e);
  }
}

export async function getCourse(req: Request, res: Response, next: NextFunction) {
  try {
    const id = paramString(req);
    const course = await prisma.course.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        lessons: { orderBy: { sortOrder: "asc" } },
        categories: { include: { category: true } },
      },
    });
    if (!course) throw new AppError(404, "Kurs tapılmadı");
    sendSuccess(res, course);
  } catch (e) {
    next(e);
  }
}

export async function createCourse(req: Request, res: Response, next: NextFunction) {
  try {
    const body = courseSchema.parse(req.body);
    const { categoryIds, ...rest } = body;
    const slug = body.slug || (await uniqueSlug("course", body.title));
    const course = await prisma.course.create({
      data: {
        ...rest,
        slug,
        categories: categoryIds?.length
          ? { create: categoryIds.map((categoryId) => ({ categoryId })) }
          : undefined,
      },
      include: { lessons: true },
    });
    sendSuccess(res, course, "Kurs yaradıldı", 201);
  } catch (e) {
    next(e);
  }
}

export async function updateCourse(req: Request, res: Response, next: NextFunction) {
  try {
    const body = courseSchema.partial().parse(req.body);
    const { categoryIds, ...rest } = body;
    const course = await prisma.course.update({
      where: { id: paramString(req) },
      data: rest,
    });
    if (categoryIds) {
      await prisma.courseCategory.deleteMany({ where: { courseId: course.id } });
      if (categoryIds.length) {
        await prisma.courseCategory.createMany({
          data: categoryIds.map((categoryId) => ({ courseId: course.id, categoryId })),
        });
      }
    }
    sendSuccess(res, course, "Kurs yeniləndi");
  } catch (e) {
    next(e);
  }
}

export async function deleteCourse(req: Request, res: Response, next: NextFunction) {
  try {
    await prisma.course.delete({ where: { id: paramString(req) } });
    sendSuccess(res, null, "Kurs silindi");
  } catch (e) {
    next(e);
  }
}

export async function listLessons(req: Request, res: Response, next: NextFunction) {
  try {
    const lessons = await prisma.lesson.findMany({
      where: { courseId: paramString(req, "courseId") },
      orderBy: { sortOrder: "asc" },
    });
    sendSuccess(res, lessons);
  } catch (e) {
    next(e);
  }
}

export async function createLesson(req: Request, res: Response, next: NextFunction) {
  try {
    const body = lessonSchema.parse(req.body);
    const slug = body.slug || slugify(body.title);
    const lesson = await prisma.lesson.create({
      data: { ...body, slug, courseId: paramString(req, "courseId") },
    });
    sendSuccess(res, lesson, "Dərs əlavə edildi", 201);
  } catch (e) {
    next(e);
  }
}

export async function updateLesson(req: Request, res: Response, next: NextFunction) {
  try {
    const body = lessonSchema.partial().parse(req.body);
    const lesson = await prisma.lesson.update({
      where: { id: paramString(req, "lessonId") },
      data: body,
    });
    sendSuccess(res, lesson);
  } catch (e) {
    next(e);
  }
}

export async function deleteLesson(req: Request, res: Response, next: NextFunction) {
  try {
    await prisma.lesson.delete({ where: { id: paramString(req, "lessonId") } });
    sendSuccess(res, null, "Dərs silindi");
  } catch (e) {
    next(e);
  }
}

export async function enrollCourse(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError(401, "Giriş tələb olunur");
    const courseId = paramString(req, "courseId");
    const enrollment = await prisma.enrollment.upsert({
      where: {
        userId_courseId: { userId: req.user.id, courseId },
      },
      create: { userId: req.user.id, courseId },
      update: {},
    });
    sendSuccess(res, enrollment, "Kursa qeydiyyat tamamlandı", 201);
  } catch (e) {
    next(e);
  }
}
