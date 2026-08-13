import { Router } from "express";
import { StudentController } from "./controller";

const router = Router();

/**
 * ==========================================
 * STUDENT ROUTES
 * Base Route: /api/erp/student
 * ==========================================
 */

// Get all students (with search, filter, pagination, sorting)
router.get("/", StudentController.getAll);

// Get single student
router.get("/:id", StudentController.getOne);

// Create student
router.post("/", StudentController.create);

// Update student
router.put("/:id", StudentController.update);

// Bulk update credentials for batch
router.post("/bulk/credentials", StudentController.bulkUpdateCredentials);

// Soft delete student
router.delete("/:id", StudentController.delete);

export default router;
