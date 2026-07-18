import slugifyLib from "slugify";
import { prisma } from "./prisma";

export function slugify(text: string): string {
  return slugifyLib(text, { lower: true, strict: true, locale: "az" });
}

export async function uniqueSlug(
  model: "article" | "category" | "tag" | "page" | "course" | "event",
  base: string,
  excludeId?: string
): Promise<string> {
  let slug = slugify(base);
  let counter = 0;
  while (true) {
    const candidate = counter === 0 ? slug : `${slug}-${counter}`;
    let exists = false;
    switch (model) {
      case "article":
        exists = !!(await prisma.article.findFirst({
          where: { slug: candidate, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
        }));
        break;
      case "category":
        exists = !!(await prisma.category.findFirst({
          where: { slug: candidate, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
        }));
        break;
      case "tag":
        exists = !!(await prisma.tag.findFirst({
          where: { slug: candidate, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
        }));
        break;
      case "page":
        exists = !!(await prisma.page.findFirst({
          where: { slug: candidate, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
        }));
        break;
      case "course":
        exists = !!(await prisma.course.findFirst({
          where: { slug: candidate, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
        }));
        break;
      case "event":
        exists = !!(await prisma.event.findFirst({
          where: { slug: candidate, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
        }));
        break;
    }
    if (!exists) return candidate;
    counter++;
  }
}
