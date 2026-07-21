import express from "express";
import {
  createMedication,
  getMedications,
  getActiveMedications,
  getMedicationById,
  updateMedication,
  deleteMedication,
  restoreMedication,
} from "../controllers/medicationController.js";
import { protect } from "../middlewares/auth.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// ============================
// CRUD ROUTES
// ============================

// Create medication
router.post("/", createMedication);

// Get all medications
router.get("/", getMedications);

// Get active medications
router.get("/active", getActiveMedications);

// Get medication by ID
router.get("/:id", getMedicationById);

// Update medication
router.put("/:id", updateMedication);

// Delete medication (soft delete)
router.delete("/:id", deleteMedication);

// Restore medication
router.patch("/:id/restore", restoreMedication);

export default router;