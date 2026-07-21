import express from "express";
import {
  createDoctorShare,
  getPatientShares,
  viewShareByToken,
  getAuditTrail,
  revokeShare,
} from "../controllers/doctorShareController.js";
import { protect } from "../middlewares/auth.js";

const router = express.Router();

// ============================
// ✅ PUBLIC ROUTE (No Auth Required)
// ============================
router.get("/view/:token", viewShareByToken);

// ============================
// PROTECTED ROUTES (Patient Only)
// ============================
router.use(protect);

router.post("/", createDoctorShare);
router.get("/", getPatientShares);
router.get("/:id/audit", getAuditTrail);
router.delete("/:id", revokeShare);

export default router;