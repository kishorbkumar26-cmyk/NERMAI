import { Router } from "express";
import { BatchController } from "./controller";

const router = Router();

router.get("/", BatchController.getAll);
router.post("/", BatchController.create);
router.put("/:id", BatchController.update);
router.delete("/:id", BatchController.delete);

export default router;
