import express from "express";
import {
  checkUserInteractions,
  checkCustomInteractions,
  getUserInteractionSummary,  // ✅ Updated name
} from "../controllers/drugInteractionController.js";
import { protect } from "../middlewares/auth.js";

const router = express.Router();

router.use(protect);

router.get("/", checkUserInteractions);
router.get("/summary", getUserInteractionSummary);  // ✅ Updated
router.post("/check", checkCustomInteractions);

export default router;