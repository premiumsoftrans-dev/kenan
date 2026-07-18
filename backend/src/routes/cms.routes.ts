import { Router } from "express";
import * as cms from "../controllers/cms.controller";
import { authenticate, requireRoles, adminRoles, contentRoles } from "../middleware/auth";

const router = Router();

function crudRoutes(
  path: string,
  ctrl: ReturnType<typeof cms.makeCrudController>,
  roles = adminRoles
) {
  const r = Router();
  r.get("/", ctrl.list);
  r.get("/:id", ctrl.get);
  r.post("/", authenticate, requireRoles(...roles), ctrl.create);
  r.put("/:id", authenticate, requireRoles(...roles), ctrl.update);
  r.delete("/:id", authenticate, requireRoles(...roles), ctrl.remove);
  router.use(path, r);
}

crudRoutes("/announcements", cms.announcementsCtrl, [...adminRoles, ...contentRoles]);
crudRoutes("/sliders", cms.slidersCtrl, [...adminRoles, ...contentRoles]);
crudRoutes("/testimonials", cms.testimonialsCtrl, [...adminRoles, ...contentRoles]);
crudRoutes("/faqs", cms.faqsCtrl, [...adminRoles, ...contentRoles]);
crudRoutes("/events", cms.eventsCtrl, [...adminRoles, ...contentRoles]);
crudRoutes("/banners", cms.bannersCtrl, adminRoles);
crudRoutes("/advertisements", cms.adsCtrl, adminRoles);
crudRoutes("/popups", cms.popupsCtrl, adminRoles);
crudRoutes("/polls", cms.pollsCtrl, adminRoles);
crudRoutes("/surveys", cms.surveysCtrl, adminRoles);

router.post("/newsletter/subscribe", cms.subscribeNewsletter);
router.post("/contact", cms.submitContact);
router.post("/feedback", cms.submitFeedback);
router.get("/contact", authenticate, requireRoles(...adminRoles), cms.listContactMessages);

router.get("/stats/dashboard", authenticate, requireRoles(...adminRoles), cms.dashboardStats);
router.get("/search", cms.search);
router.get("/sitemap", cms.sitemapData);

router.get("/settings", cms.listSettings);
router.post("/settings", authenticate, requireRoles(...adminRoles), cms.upsertSetting);
router.put("/settings/:key", authenticate, requireRoles(...adminRoles), cms.updateSettingByKey);
router.delete("/settings/:key", authenticate, requireRoles(...adminRoles), cms.deleteSetting);

router.get("/activity-logs", authenticate, requireRoles(...adminRoles), cms.listActivityLogs);

export default router;
