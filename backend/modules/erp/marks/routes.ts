import { Router } from "express";
import { MarksController } from "./controller";

const router = Router();

/**
 * ==========================================
 * MARKS ROUTES
 * Base Route: /api/erp/marks
 * ==========================================
 */

router.post("/", MarksController.createOrUpdate);
router.get("/", MarksController.getAllMarks);
router.get("/student/:studentId", MarksController.getStudentMarks);
router.delete("/:id", MarksController.delete);

export default router;
