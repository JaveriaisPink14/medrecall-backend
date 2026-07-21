import express from "express";
import {
  getLabTrends,
  getSingleTestTrend,
} from "../controllers/labTrendController.js";
import { protect } from "../middlewares/auth.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// GET /api/lab-trends - Get all trends (with date filter)
router.get("/", getLabTrends);

// GET /api/lab-trends/:testName - Get trend for specific test
router.get("/:testName", getSingleTestTrend);

export default router;