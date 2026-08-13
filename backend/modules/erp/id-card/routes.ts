import { Router } from "express";
import { IDCardController } from "./controller";

const router = Router();

/**
 * ==========================================
 * ID CARD ROUTES
 * Base Route: /api/erp/id-card
 * ==========================================
 */

router.post("/", IDCardController.generate);
router.get("/", IDCardController.getAll);
router.get("/user/:userId", IDCardController.getByUser);

export default router;
