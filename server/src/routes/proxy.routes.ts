import { Router } from "express";
import { executeProxyRequest } from "../controllers/proxy.controller.js";

const router = Router();

// Proxy endpoint does not require auth so quick pings and tests work seamlessly
router.post("/", executeProxyRequest);

export default router;
