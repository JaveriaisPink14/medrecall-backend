import express from "express";
import { generateVisitSummary } from "../controllers/summaryController.js";
import { protect } from "../middlewares/auth.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// Generate visit summary
router.get("/", generateVisitSummary);

export default router;