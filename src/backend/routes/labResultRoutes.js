import express from "express";
import {
  createLabResult,
  getLabResults,
  getLabResultById,
  getResultsByCategory,
  getAbnormalResults,
  getStatusStats,
  updateLabResult,
  deleteLabResult,
} from "../controllers/labResultController.js";
import { protect } from "../middlewares/auth.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// ============================
// CREATE & GET ALL
// ============================
router.post("/", createLabResult);
router.get("/", getLabResults);

// ============================
// ANALYTICS
// ============================
router.get("/stats", getStatusStats);
router.get("/abnormal", getAbnormalResults);

// ============================
// CATEGORY FILTER
// ============================
router.get("/category/:category", getResultsByCategory);

// ============================
// SINGLE RESULT OPERATIONS
// ============================
router.get("/:id", getLabResultById);
router.put("/:id", updateLabResult);
router.delete("/:id", deleteLabResult);

export default router;