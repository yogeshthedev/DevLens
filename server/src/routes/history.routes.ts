import { Router } from "express";
import {
  getHistory,
  saveHistoryEntry,
  clearHistory,
} from "../controllers/history.controller.js";
import { verifyToken } from "../middleware/auth.js";

const router = Router();

router.use(verifyToken);

router.get("/", getHistory);
router.post("/", saveHistoryEntry);
router.delete("/", clearHistory);

export default router;
