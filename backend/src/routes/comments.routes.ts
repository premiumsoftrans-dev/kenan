import { Router } from "express";
import * as ctrl from "../controllers/comments.controller";
import { authenticate, requireRoles, contentRoles, adminRoles } from "../middleware/auth";

const router = Router();

router.get("/", ctrl.listComments);
router.post("/", authenticate, ctrl.createComment);
router.put("/:id", authenticate, ctrl.updateComment);
router.delete("/:id", authenticate, ctrl.deleteComment);
router.post("/:id/like", authenticate, ctrl.likeComment);
router.patch("/:id/approve", authenticate, requireRoles(...[...adminRoles, ...contentRoles]), ctrl.approveComment);

export default router;
