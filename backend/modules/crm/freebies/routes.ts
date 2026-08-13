import { Router } from "express";
import { FreebiesController } from "./controller";

const router = Router();

/**
 * ==========================================
 * FREEBIES ROUTES
 * Base Route: /api/crm/freebies
 * ==========================================
 */

// Create/Update freebie (Admin)
router.post("/", FreebiesController.createOrUpdateFreebie);

// Get all active freebies (Public/Students)
router.get("/", FreebiesController.getFreebies);

// Get all freebies (Admin)
router.get("/admin", FreebiesController.getAdminFreebies);

// Delete freebie (Admin)
router.delete("/:id", FreebiesController.deleteFreebie);

export default router;
