import { Router } from "express";
import { LeadsController } from "./controller";

const router = Router();

router.post("/guest-login", LeadsController.guestLogin);
router.post("/notify", LeadsController.sendNotification);
router.post("/", LeadsController.create);
router.get("/", LeadsController.getAll);
router.patch("/:id", LeadsController.updateStatus);
router.post("/:leadId/interest", LeadsController.addCourseInterest);
router.get("/:leadId/notifications", LeadsController.getLeadNotifications);

export default router;
