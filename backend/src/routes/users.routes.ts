import { Router } from "express";
import * as ctrl from "../controllers/users.controller";
import { authenticate, requireRoles, adminRoles } from "../middleware/auth";

const router = Router();

router.use(authenticate, requireRoles(...adminRoles));
router.get("/", ctrl.listUsers);
router.get("/:id", ctrl.getUser);
router.post("/", ctrl.createUser);
router.put("/:id", ctrl.updateUser);
router.delete("/:id", ctrl.deleteUser);

export default router;
