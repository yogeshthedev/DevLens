import { Router } from "express";
import {
  getCollections,
  createCollection,
  updateCollection,
  deleteCollection,
  syncCollections,
} from "../controllers/collection.controller.js";
import { verifyToken } from "../middleware/auth.js";

const router = Router();

router.use(verifyToken);

router.get("/", getCollections);
router.post("/", createCollection);
router.post("/sync", syncCollections);
router.put("/:id", updateCollection);
router.delete("/:id", deleteCollection);

export default router;
