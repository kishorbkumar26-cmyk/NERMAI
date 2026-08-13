import { Router } from "express";
import { AlumniFeedbackController } from "./controller";

const router = Router();
router.post("/", AlumniFeedbackController.create);
router.get("/", AlumniFeedbackController.getAll);
export default router;
