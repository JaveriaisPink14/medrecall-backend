import express from "express";
import {
  generateDoses,
  getTodayDoses,
  getUpcomingDoses,
  getDosesByMedication,
  markDoseTaken,
  markDoseMissed,
  markDoseSkipped,
  getAdherenceRate,
  getDoseById,
  deleteDose,
} from "../controllers/doseController.js";
import { protect } from "../middlewares/auth.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// ============================
// DOSE GENERATION
// ============================
router.post("/generate", generateDoses);

// ============================
// GET DOSES
// ============================
router.get("/today", getTodayDoses);
router.get("/upcoming", getUpcomingDoses);
router.get("/adherence", getAdherenceRate);
router.get("/medication/:medicationId", getDosesByMedication);
router.get("/:id", getDoseById);

// ============================
// MARK DOSES
// ============================
router.patch("/:id/taken", markDoseTaken);
router.patch("/:id/missed", markDoseMissed);
router.patch("/:id/skip", markDoseSkipped);

// ============================
// DELETE DOSE
// ============================
router.delete("/:id", deleteDose);

export default router;