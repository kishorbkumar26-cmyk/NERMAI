import { Router } from "express";
import { CampaignsController } from "./controller";

const router = Router();

router.post("/", CampaignsController.createOrUpdateCampaign);
router.get("/admin", CampaignsController.getAdminCampaigns);
router.get("/posters", CampaignsController.getPosters);
router.get("/", CampaignsController.getCampaigns);
router.delete("/:id", CampaignsController.deleteCampaign);

export default router;
