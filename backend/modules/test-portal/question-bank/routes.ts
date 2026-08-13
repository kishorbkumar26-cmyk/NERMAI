import { Router } from "express";
import { QuestionBankController } from "./controller";

const router = Router();

/**
 * Question Bank Routes
 */

/**
 * GET
 * Fetch all questions
 */
router.get("/", QuestionBankController.getAll);

/**
 * GET
 * Search questions
 *
 * Example:
 * /question-bank/search?keyword=india
 */
router.get("/search", QuestionBankController.search);

/**
 * GET
 * Fetch single question
 */
router.get("/:id", QuestionBankController.getOne);

/**
 * POST
 * Create question
 */
router.post("/", QuestionBankController.create);

/**
 * PUT
 * Update question
 */
router.put("/:id", QuestionBankController.update);

/**
 * DELETE
 * Soft delete question
 */
router.delete("/:id", QuestionBankController.delete);

export default router;