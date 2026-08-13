import { Router } from "express";
import { FeeRemindersController } from "./controller";

const router = Router();
router.post("/", FeeRemindersController.create);
router.get("/", FeeRemindersController.getAll);
export default router;
