import { Router } from "express";
import { EvaluationController } from "./controller";

const router = Router();

/**
 * ==========================================
 * EVALUATION ROUTES
 * Base Route:
 * /api/test-portal/evaluation
 * ==========================================
 */

/**
 * Evaluate a submitted attempt
 */
router.post("/evaluate/:attemptId", EvaluationController.evaluateAttempt);

/**
 * Get evaluation result
 */
router.get("/result/:attemptId", EvaluationController.getResult);

/**
 * Get student result by test
 */
router.get(
    "/student/:studentId/test/:testId",
    EvaluationController.getStudentResult
);

/**
 * Get all results of a student
 */
router.get(
    "/student/:studentId",
    EvaluationController.getStudentAllResults
);

/**
 * Get all results of a test
 */
router.get(
    "/test/:testId",
    EvaluationController.getTestResults
);

/**
 * Recalculate result
 */
router.post(
    "/recalculate/:attemptId",
    EvaluationController.recalculateResult
);

/**
 * Delete Result
 */
router.delete(
    "/result/:resultId",
    EvaluationController.deleteResult
);

export default router;