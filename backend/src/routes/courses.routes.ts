import { Router } from "express";
import * as ctrl from "../controllers/courses.controller";
import { authenticate, optionalAuth, requireRoles, contentRoles, adminRoles } from "../middleware/auth";

const router = Router();

router.get("/", optionalAuth, ctrl.listCourses);
router.get("/:id", optionalAuth, ctrl.getCourse);
router.post("/", authenticate, requireRoles(...contentRoles), ctrl.createCourse);
router.put("/:id", authenticate, requireRoles(...contentRoles), ctrl.updateCourse);
router.delete("/:id", authenticate, requireRoles(...adminRoles), ctrl.deleteCourse);
router.get("/:courseId/lessons", ctrl.listLessons);
router.post("/:courseId/lessons", authenticate, requireRoles(...contentRoles), ctrl.createLesson);
router.put("/:courseId/lessons/:lessonId", authenticate, requireRoles(...contentRoles), ctrl.updateLesson);
router.delete("/:courseId/lessons/:lessonId", authenticate, requireRoles(...contentRoles), ctrl.deleteLesson);
router.post("/:courseId/enroll", authenticate, ctrl.enrollCourse);

export default router;
