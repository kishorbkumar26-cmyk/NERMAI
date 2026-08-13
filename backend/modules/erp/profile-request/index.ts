import { Router } from "express";
import { ProfileRequestController } from "./controller";

const router = Router();

router.get("/", ProfileRequestController.getAll);
router.get("/student/:studentId", ProfileRequestController.getByStudent);
router.post("/", ProfileRequestController.submit);
router.put("/:id/approve", ProfileRequestController.approve);
router.put("/:id/reject", ProfileRequestController.reject);

export default router;
