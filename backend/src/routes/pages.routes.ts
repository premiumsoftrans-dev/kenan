import { Router } from "express";
import * as ctrl from "../controllers/pages.controller";
import { authenticate, optionalAuth, requireRoles, contentRoles, adminRoles } from "../middleware/auth";

const router = Router();

router.get("/", ctrl.listPages);
router.get("/:id", optionalAuth, ctrl.getPage);
router.post("/", authenticate, requireRoles(...contentRoles), ctrl.createPage);
router.put("/:id", authenticate, requireRoles(...contentRoles), ctrl.updatePage);
router.delete("/:id", authenticate, requireRoles(...adminRoles), ctrl.deletePage);

export default router;
