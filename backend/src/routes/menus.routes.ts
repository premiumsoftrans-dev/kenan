import { Router } from "express";
import * as ctrl from "../controllers/menus.controller";
import { authenticate, requireRoles, adminRoles } from "../middleware/auth";

const router = Router();

router.get("/", ctrl.listMenus);
router.get("/:id", ctrl.getMenu);
router.post("/", authenticate, requireRoles(...adminRoles), ctrl.createMenu);
router.put("/:id", authenticate, requireRoles(...adminRoles), ctrl.updateMenu);
router.delete("/:id", authenticate, requireRoles(...adminRoles), ctrl.deleteMenu);
router.post("/:menuId/items", authenticate, requireRoles(...adminRoles), ctrl.createMenuItem);
router.put("/:menuId/items/:itemId", authenticate, requireRoles(...adminRoles), ctrl.updateMenuItem);
router.delete("/:menuId/items/:itemId", authenticate, requireRoles(...adminRoles), ctrl.deleteMenuItem);

export default router;
