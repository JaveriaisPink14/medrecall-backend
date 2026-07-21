import express from "express";
import {
  createSimulation,
  getSimulation,
  getSimulations,
  getStatistics,
  submitFeedback,
} from "../controllers/simulatorController.js";
import { protect } from "../middlewares/auth.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// Create simulation
router.post("/", createSimulation);

// Get all simulations
router.get("/", getSimulations);

// Get statistics
router.get("/statistics", getStatistics);

// Get single simulation
router.get("/:id", getSimulation);

// Submit feedback
router.post("/:id/feedback", submitFeedback);

export default router;