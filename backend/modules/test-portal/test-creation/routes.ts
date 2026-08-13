import { Router } from "express";
import { TestCreationController } from "./controller";

const router = Router();

/**
 * ==========================================
 * TEST CREATION ROUTES
 * Base Route: /api/test-portal/test-creation
 * ==========================================
 */

/** AI PDF Question Extraction */
router.post("/extract", TestCreationController.extractQuestionsFromPdf);

/** Get draft from AI extraction */
router.get("/draft/:draftId", TestCreationController.getDraft);

/** GET ALL TESTS */
router.get("/", TestCreationController.getAll);

/** GET SINGLE TEST */
router.get("/:id", TestCreationController.getOne);

/** GET QUESTION PAPER PDF (post-exam) */
router.get("/:id/question-paper", TestCreationController.getQuestionPaper);

/** GET ANSWER KEY PDF (post-exam) */
router.get("/:id/answer-key", TestCreationController.getAnswerKey);

/** CREATE TEST */
router.post("/", TestCreationController.create);

/** UPDATE TEST */
router.put("/:id", TestCreationController.update);

/** PUBLISH TEST */
router.patch("/:id/publish", TestCreationController.publish);

/** UNPUBLISH TEST */
router.patch("/:id/unpublish", TestCreationController.unpublish);

/** DELETE TEST (SOFT DELETE) */
router.delete("/:id", TestCreationController.delete);

/** TEST FEEDBACK ROUTING */
router.post("/feedback", TestCreationController.submitFeedback);
router.get("/feedback", TestCreationController.getFeedback);

export default router;