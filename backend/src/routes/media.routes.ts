import { Router } from "express";
import * as ctrl from "../controllers/media.controller";
import { upload } from "../middleware/upload";
import { authenticate, requireRoles, contentRoles } from "../middleware/auth";

const router = Router();

router.get("/", authenticate, requireRoles(...contentRoles), ctrl.listMedia);
router.get("/folders", authenticate, requireRoles(...contentRoles), ctrl.listFolders);
router.post("/folders", authenticate, requireRoles(...contentRoles), ctrl.createFolder);
router.put("/folders/:id", authenticate, requireRoles(...contentRoles), ctrl.updateFolder);
router.delete("/folders/:id", authenticate, requireRoles(...contentRoles), ctrl.deleteFolder);
router.post("/upload", authenticate, requireRoles(...contentRoles), upload.single("file"), ctrl.uploadMedia);
router.get("/:id", authenticate, requireRoles(...contentRoles), ctrl.getMedia);
router.delete("/:id", authenticate, requireRoles(...contentRoles), ctrl.deleteMedia);

export default router;
