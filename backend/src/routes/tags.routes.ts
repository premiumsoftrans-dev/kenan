import { Router } from "express";
import * as ctrl from "../controllers/tags.controller";
import { authenticate, requireRoles, contentRoles } from "../middleware/auth";

const router = Router();

router.get("/", ctrl.listTags);
router.get("/:id", ctrl.getTag);
router.post("/", authenticate, requireRoles(...contentRoles), ctrl.createTag);
router.put("/:id", authenticate, requireRoles(...contentRoles), ctrl.updateTag);
router.delete("/:id", authenticate, requireRoles(...contentRoles), ctrl.deleteTag);

export default router;
