import express from "express";
import {
  register,
  login,
  verifyEmail,
  resendOTP,
  refreshToken,
  getCurrentUser,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  verifyEmailDirect,
  getOTP,
} from "../controllers/authController.js";
import { protect, authorize } from "../middlewares/auth.js";

const router = express.Router();

// ============================
// PUBLIC ROUTES (No Authentication)
// ============================

// 1. Registration & Email Verification
router.post("/register", register);
router.post("/verify-email", verifyEmail);
router.post("/resend-otp", resendOTP);

// 2. Authentication
router.post("/login", login);
router.post("/refresh", refreshToken);

// 3. Password Management
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// 4. ✅ TEST ROUTES (For Development)
router.post("/verify-direct", verifyEmailDirect);
router.post("/get-otp", getOTP);

// ============================
// PROTECTED ROUTES (Authentication Required)
// ============================

// 5. User Profile
router.get("/me", protect, getCurrentUser);

// 6. Logout
router.post("/logout", protect, logout);

// 7. Change Password
router.post("/change-password", protect, changePassword);

// ============================
// ROLE-BASED ROUTES (Authentication + Authorization Required)
// ============================

// Patient only route
router.get("/patient-only", protect, authorize("patient"), (req, res) => {
  res.json({
    success: true,
    message: "Patient only route - Access granted!",
    user: {
      id: req.user._id,
      firstName: req.user.firstName,
      lastName: req.user.lastName,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

// Doctor only route
router.get("/doctor-only", protect, authorize("doctor"), (req, res) => {
  res.json({
    success: true,
    message: "Doctor only route - Access granted!",
    user: {
      id: req.user._id,
      firstName: req.user.firstName,
      lastName: req.user.lastName,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

// Caregiver only route
router.get("/caregiver-only", protect, authorize("caregiver"), (req, res) => {
  res.json({
    success: true,
    message: "Caregiver only route - Access granted!",
    user: {
      id: req.user._id,
      firstName: req.user.firstName,
      lastName: req.user.lastName,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

export default router;