import { Router } from "express";
import { StaffController } from "./controller";

const router = Router();

/**
 * ==========================================
 * STAFF ROUTES
 * Base Route: /api/erp/staff
 * ==========================================
 */

router.get("/", StaffController.getAll);
router.get("/:id", StaffController.getOne);
router.post("/", StaffController.create);
router.put("/:id", StaffController.update);
router.delete("/:id", StaffController.delete);

export default router;
