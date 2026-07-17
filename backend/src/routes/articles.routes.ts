import { Router } from "express";
import * as ctrl from "../controllers/articles.controller";
import * as cms from "../controllers/cms.controller";
import { authenticate, optionalAuth, requireRoles, contentRoles } from "../middleware/auth";

const router = Router();

router.get("/", optionalAuth, ctrl.listArticles);
router.get("/slug/:slug", optionalAuth, ctrl.getArticleBySlug);
router.get("/:id/preview", authenticate, requireRoles(...contentRoles), ctrl.previewArticle);
router.get("/:id/versions", authenticate, requireRoles(...contentRoles), ctrl.listArticleVersions);
router.post("/:id/publish", authenticate, requireRoles(...contentRoles), ctrl.publishArticle);
router.post("/:id/schedule", authenticate, requireRoles(...contentRoles), ctrl.scheduleArticle);
router.post("/:id/pin", authenticate, requireRoles(...contentRoles), ctrl.pinArticle);
router.post("/:id/feature", authenticate, requireRoles(...contentRoles), ctrl.featureArticle);
router.post("/:id/like", authenticate, cms.likeArticle);
router.post("/:id/bookmark", authenticate, cms.bookmarkArticle);
router.get("/:id", optionalAuth, ctrl.getArticle);
router.post("/", authenticate, requireRoles(...contentRoles), ctrl.createArticle);
router.put("/:id", authenticate, requireRoles(...contentRoles), ctrl.updateArticle);
router.delete("/:id", authenticate, requireRoles(...contentRoles), ctrl.deleteArticle);

export default router;
