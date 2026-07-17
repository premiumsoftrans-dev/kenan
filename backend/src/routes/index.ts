import { Router } from "express";
import authRoutes from "./auth.routes";
import usersRoutes from "./users.routes";
import articlesRoutes from "./articles.routes";
import categoriesRoutes from "./categories.routes";
import tagsRoutes from "./tags.routes";
import mediaRoutes from "./media.routes";
import pagesRoutes from "./pages.routes";
import menusRoutes from "./menus.routes";
import coursesRoutes from "./courses.routes";
import commentsRoutes from "./comments.routes";
import cmsRoutes from "./cms.routes";
import aiRoutes from "./ai.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/articles", articlesRoutes);
router.use("/categories", categoriesRoutes);
router.use("/tags", tagsRoutes);
router.use("/media", mediaRoutes);
router.use("/pages", pagesRoutes);
router.use("/menus", menusRoutes);
router.use("/courses", coursesRoutes);
router.use("/comments", commentsRoutes);
router.use("/ai", aiRoutes);
router.use("/", cmsRoutes);

export default router;
