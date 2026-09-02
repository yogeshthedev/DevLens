import { Router } from "express";
import {
  getEnvironments,
  createEnvironment,
  updateEnvironment,
  deleteEnvironment,
  syncEnvironments,
} from "../controllers/environment.controller.js";
import { verifyToken } from "../middleware/auth.js";

const router = Router();

router.use(verifyToken);

router.get("/", getEnvironments);
router.post("/", createEnvironment);
router.post("/sync", syncEnvironments);
router.put("/:id", updateEnvironment);
router.delete("/:id", deleteEnvironment);

export default router;
