import { Router } from "express";
import { CoursesController } from "./controller";

const router = Router();

router.get("/", CoursesController.getAll);
router.post("/", CoursesController.createOrUpdate);
router.post("/:courseId/interest", CoursesController.markInterest);
router.get("/:courseId/interests", CoursesController.getCourseInterests);
router.delete("/:id", CoursesController.delete);

export default router;
