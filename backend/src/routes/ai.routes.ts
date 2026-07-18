import { Router } from "express";
import * as ai from "../controllers/ai.controller";
import { authenticate, requireRoles, contentRoles, adminRoles } from "../middleware/auth";

const router = Router();

router.get("/search", ai.aiSearch);
router.post("/tags", authenticate, requireRoles(...contentRoles, ...adminRoles), ai.aiTags);
router.post("/seo", authenticate, requireRoles(...contentRoles, ...adminRoles), ai.aiSeo);
router.post(
  "/assistant",
  authenticate,
  requireRoles(...contentRoles, ...adminRoles),
  ai.aiAssistant
);

export default router;
