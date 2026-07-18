import { Router } from "express";
import * as ctrl from "../controllers/categories.controller";
import { authenticate, requireRoles, adminRoles, contentRoles } from "../middleware/auth";

const router = Router();

router.get("/", ctrl.listCategories);
router.get("/:id", ctrl.getCategory);
router.post("/", authenticate, requireRoles(...contentRoles), ctrl.createCategory);
router.put("/:id", authenticate, requireRoles(...contentRoles), ctrl.updateCategory);
router.delete("/:id", authenticate, requireRoles(...adminRoles), ctrl.deleteCategory);

export default router;
