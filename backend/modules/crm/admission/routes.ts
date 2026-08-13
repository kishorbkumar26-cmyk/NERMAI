import { Router } from "express";
import { AdmissionController } from "./controller";

const router = Router();

router.post("/", AdmissionController.create);
router.get("/", AdmissionController.getAll);
router.patch("/:id", AdmissionController.updateStatus);
router.delete("/:id", AdmissionController.delete);

export default router;
