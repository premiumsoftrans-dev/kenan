import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { sendSuccess } from "../utils/apiResponse";
import {
  generateTags,
  generateSeoSuggestions,
  generateContentAssistant,
  aiSearchExpand,
} from "../services/ai.service";
import { prisma } from "../utils/prisma";

const contentSchema = z.object({
  title: z.string().optional().default(""),
  content: z.string().optional().default(""),
  excerpt: z.string().optional(),
  prompt: z.string().optional(),
});

export async function aiTags(req: Request, res: Response, next: NextFunction) {
  try {
    const body = contentSchema.parse(req.body);
    const tags = generateTags(body.title, body.content);
    sendSuccess(res, { tags });
  } catch (e) {
    next(e);
  }
}

export async function aiSeo(req: Request, res: Response, next: NextFunction) {
  try {
    const body = contentSchema.parse(req.body);
    const result = generateSeoSuggestions(body.title, body.content, body.excerpt);
    sendSuccess(res, result);
  } catch (e) {
    next(e);
  }
}

export async function aiAssistant(req: Request, res: Response, next: NextFunction) {
  try {
    const body = contentSchema.parse(req.body);
    const result = generateContentAssistant(body.prompt || body.title, body.title);
    sendSuccess(res, result);
  } catch (e) {
    next(e);
  }
}

export async function aiSearch(req: Request, res: Response, next: NextFunction) {
  try {
    const q = z.string().min(1).parse(req.query.q);
    const expansions = aiSearchExpand(q);
    const orFilters = expansions.flatMap((term) => [
      { title: { contains: term } },
      { excerpt: { contains: term } },
      { content: { contains: term } },
    ]);

    const articles = await prisma.article.findMany({
      where: {
        status: "PUBLISHED",
        OR: orFilters.length ? orFilters : [{ title: { contains: q } }],
      },
      take: 12,
      orderBy: [{ viewCount: "desc" }, { publishedAt: "desc" }],
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    });

    sendSuccess(res, { query: q, expansions, articles });
  } catch (e) {
    next(e);
  }
}
