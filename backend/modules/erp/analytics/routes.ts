import { Router } from "express";
import { AnalyticsController } from "./controller";

const router = Router();

/**
 * ==========================================
 * ANALYTICS ROUTES
 * Base Route: /api/erp/analytics
 * ==========================================
 */

router.get("/admin", AnalyticsController.getAdminAnalytics);
router.get("/student/:studentId", AnalyticsController.getStudentAnalytics);

export default router;
