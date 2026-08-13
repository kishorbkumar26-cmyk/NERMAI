import { Router } from "express";
import { FeesController } from "./controller";

const router = Router();

/**
 * ==========================================
 * FEES ROUTES
 * Base Route: /api/erp/fees
 * ==========================================
 */

// Fee Structure Routes
router.post("/structure", FeesController.createStructure);
router.get("/structures", FeesController.getStructures);

// Fee Assignment Routes
router.post("/assign", FeesController.assignToStudent);
router.get("/student/:studentId", FeesController.getStudentFees);

// Payment Routes
router.post("/payment", FeesController.recordPayment);
router.get("/payments", FeesController.getAllPayments);

export default router;
