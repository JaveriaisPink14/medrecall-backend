import express from "express";
import {
  createSymptomLog,
  getSymptoms,
  getSymptomById,
  updateSymptomLog,
  deleteSymptomLog,
  getSymptomAnalytics,
  getSymptomsByDateRange,
} from "../controllers/symptomController.js";
import { protect } from "../middlewares/auth.js";

const router = express.Router();

// ============================
// MIDDLEWARE
// ============================
// All routes require authentication
router.use(protect);

// ============================
// CRUD ROUTES
// ============================

// 1. CREATE - Add new symptom
// POST /api/symptoms
// Body: { symptomName, severity, intensity, freeTextNotes, tags, lifestyleFactors, ... }
router.post("/", createSymptomLog);

// 2. READ - Get all symptoms (with pagination, filtering, search)
// GET /api/symptoms?page=1&limit=10&startDate=2026-07-01&endDate=2026-07-31&search=headache&severity=high
router.get("/", getSymptoms);

// 3. READ - Get symptom analytics
// GET /api/symptoms/analytics?startDate=2026-07-01&endDate=2026-07-31
router.get("/analytics", getSymptomAnalytics);

// 4. READ - Get symptoms by date range (DEPRECATED)
// Use GET /api/symptoms with startDate and endDate instead
// GET /api/symptoms/date-range?startDate=2026-07-01&endDate=2026-07-31
router.get("/date-range", getSymptomsByDateRange);

// 5. READ - Get single symptom by ID
// GET /api/symptoms/:id
router.get("/:id", getSymptomById);

// 6. UPDATE - Update symptom by ID
// PUT /api/symptoms/:id
// Body: { severity, intensity, freeTextNotes, ... }
router.put("/:id", updateSymptomLog);

// 7. DELETE - Delete symptom by ID (soft delete)
// DELETE /api/symptoms/:id
router.delete("/:id", deleteSymptomLog);

export default router;