import { User } from "../models/Users.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  generateRandomToken,
  generateOTP,
} from "../utils/tokens.js";
import {
  sendVerificationOTP,
  sendPasswordResetLink,
} from "../utils/email.js";
import bcrypt from "bcryptjs";
import {
  ValidationError,
  UnauthorizedError,
  ConflictError,
  NotFoundError,
  ForbiddenError,
} from "../utils/errors.js";

// ============================
// 1. REGISTER WITH EMAIL VERIFICATION
// ============================
export const register = async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      role,
      phone,
      dateOfBirth,
      gender,
      address,
      emergencyContact,
      medicalHistory,
      preferences,
    } = req.body;

    // Check existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ConflictError("User already exists with this email");
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create user
    const userData = {
      firstName,
      lastName,
      email,
      password,
      role: role || "patient",
      phone,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : new Date("1990-01-01"),
      gender: gender || "prefer-not-to-say",
      address: address || {},
      emergencyContact: emergencyContact || {},
      medicalHistory: medicalHistory || { conditions: [], allergies: [], surgeries: [] },
      preferences: preferences || {
        language: "en",
        timezone: "Asia/Karachi",
        reminderPrefs: { email: true, sms: false, push: true },
      },
      isActive: true,
      emailVerificationToken: otp,
      emailVerificationExpiry: otpExpiry,
      isEmailVerified: false,
    };

    const user = await User.create(userData);

    // Try to send OTP email (don't fail if email fails)
    let emailSent = false;
    try {
      await sendVerificationOTP(email, otp);
      emailSent = true;
      console.log("✅ OTP email sent to:", email);
      console.log("📝 OTP:", otp);
    } catch (emailError) {
      console.error("❌ Email send failed:", emailError.message);
      console.log("📝 OTP (check console):", otp);
      // Don't stop registration if email fails
    }

    // Remove sensitive data
    const userResponse = user.toObject();
    delete userResponse.password;
    delete userResponse.emailVerificationToken;
    delete userResponse.emailVerificationExpiry;

    // Generate token for auto-login
    const token = generateAccessToken(user);

    res.status(201).json({
      success: true,
      message: emailSent 
        ? "User registered! Check your email for OTP."
        : "User registered! Please use the OTP from response (email send failed).",
      data: userResponse,
      otp: otp,
      emailSent: emailSent,
      token: token,
    });

  } catch (error) {
    next(error);
  }
};

// ============================
// 2. VERIFY EMAIL (OTP)
// ============================
export const verifyEmail = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    console.log("🔍 VERIFY EMAIL DEBUG:");
    console.log("📧 Email:", email);
    console.log("🔑 OTP:", otp);

    if (!email || !otp) {
      throw new ValidationError("Email and OTP are required");
    }

    const user = await User.findOne({
      email,
      isActive: true,
      deletedAt: null,
    });

    if (!user) {
      throw new NotFoundError("User");
    }

    console.log("📝 Database OTP:", user.emailVerificationToken);
    console.log("⏰ OTP Expiry:", user.emailVerificationExpiry);
    console.log("✅ isEmailVerified:", user.isEmailVerified);

    // Check if already verified
    if (user.isEmailVerified) {
      throw new ConflictError("Email already verified");
    }

    // Check OTP expiry
    if (user.emailVerificationExpiry < new Date()) {
      throw new ValidationError("OTP has expired. Request a new one.");
    }

    // Check OTP match
    const trimmedOtp = otp.trim();
    if (user.emailVerificationToken !== trimmedOtp) {
      console.log("❌ OTP mismatch! Expected:", user.emailVerificationToken, "Got:", trimmedOtp);
      throw new ValidationError("Invalid OTP");
    }

    // Verify email
    user.isEmailVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationExpiry = null;
    await user.save();

    console.log("✅ Email verified for:", user.email);

    res.status(200).json({
      success: true,
      message: "Email verified successfully!",
    });

  } catch (error) {
    next(error);
  }
};

// ============================
// 3. RESEND OTP
// ============================
export const resendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      throw new ValidationError("Email is required");
    }

    const user = await User.findOne({
      email,
      isActive: true,
      deletedAt: null,
    });

    if (!user) {
      throw new NotFoundError("User");
    }

    if (user.isEmailVerified) {
      throw new ConflictError("Email already verified");
    }

    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    user.emailVerificationToken = otp;
    user.emailVerificationExpiry = otpExpiry;
    await user.save();

    // Try to send email
    let emailSent = false;
    try {
      await sendVerificationOTP(email, otp);
      emailSent = true;
      console.log("✅ New OTP sent to:", email);
    } catch (emailError) {
      console.error("❌ Email send failed:", emailError.message);
    }

    res.status(200).json({
      success: true,
      message: emailSent 
        ? "New OTP sent to your email"
        : "New OTP generated (email send failed)",
      otp: otp,
      emailSent: emailSent,
    });

  } catch (error) {
    next(error);
  }
};

// ============================
// 4. LOGIN WITH TOKENS
// ============================
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new ValidationError("Email and password are required");
    }

    // Find user with password
    const user = await User.findOne({
      email,
      isActive: true,
      deletedAt: null,
    }).select("+password");

    if (!user) {
      throw new UnauthorizedError("Invalid credentials");
    }

    // Check if email is verified
    if (!user.isEmailVerified) {
      throw new ForbiddenError("Please verify your email first. Check your inbox for OTP.");
    }

    // Check login attempts
    if (user.lockUntil && user.lockUntil > new Date()) {
      const minutesRemaining = Math.ceil((user.lockUntil - new Date()) / 1000 / 60);
      throw new ForbiddenError(`Account locked. Try again after ${minutesRemaining} minutes.`);
    }

    // Compare password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      // Increment login attempts
      user.loginAttempts += 1;
      if (user.loginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 mins
      }
      await user.save();
      throw new UnauthorizedError("Invalid credentials");
    }

    // Reset login attempts
    user.loginAttempts = 0;
    user.lockUntil = null;
    user.lastLogin = new Date();

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save refresh token
    user.refreshToken = refreshToken;
    await user.save();

    // Remove sensitive data
    const userResponse = user.toObject();
    delete userResponse.password;
    delete userResponse.refreshToken;
    delete userResponse.emailVerificationToken;
    delete userResponse.emailVerificationExpiry;
    delete userResponse.resetPasswordToken;
    delete userResponse.resetPasswordExpiry;

    res.status(200).json({
      success: true,
      message: "Login successful!",
      accessToken,
      refreshToken,
      user: userResponse,
    });

  } catch (error) {
    next(error);
  }
};

// ============================
// 5. REFRESH ACCESS TOKEN
// ============================
export const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new ValidationError("Refresh token required");
    }

    // Verify refresh token
    const result = verifyRefreshToken(refreshToken);
    if (!result.valid) {
      throw new UnauthorizedError("Invalid or expired refresh token");
    }

    // Find user with this refresh token
    const user = await User.findOne({
      _id: result.decoded.id,
      refreshToken: refreshToken,
      isActive: true,
      deletedAt: null,
    });

    if (!user) {
      throw new UnauthorizedError("Invalid refresh token");
    }

    // Generate new access token
    const newAccessToken = generateAccessToken(user);

    // Generate new refresh token (rotation)
    const newRefreshToken = generateRefreshToken(user);
    user.refreshToken = newRefreshToken;
    await user.save();

    res.status(200).json({
      success: true,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });

  } catch (error) {
    next(error);
  }
};

// ============================
// 6. LOGOUT
// ============================
export const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      // Remove refresh token from database
      const user = await User.findOne({ refreshToken });
      if (user) {
        user.refreshToken = null;
        await user.save();
      }
    }

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });

  } catch (error) {
    next(error);
  }
};

// ============================
// 7. GET CURRENT USER
// ============================
export const getCurrentUser = async (req, res, next) => {
  try {
    // req.user is set by protect middleware
    res.status(200).json({
      success: true,
      data: req.user,
    });
  } catch (error) {
    next(error);
  }
};

// ============================
// 8. FORGOT PASSWORD
// ============================
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      throw new ValidationError("Email is required");
    }

    const user = await User.findOne({
      email,
      isActive: true,
      deletedAt: null,
    });

    if (!user) {
      throw new NotFoundError("User");
    }

    // Generate reset token
    const resetToken = generateRandomToken();
    const resetExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpiry = resetExpiry;
    await user.save();

    // Send reset email
    let emailSent = false;
    try {
      await sendPasswordResetLink(email, resetToken);
      emailSent = true;
      console.log("✅ Reset link sent to:", email);
    } catch (emailError) {
      console.error("❌ Email send failed:", emailError.message);
    }

    res.status(200).json({
      success: true,
      message: emailSent 
        ? "Password reset link sent to your email"
        : "Password reset link generated (email send failed)",
      resetToken: process.env.NODE_ENV === "development" ? resetToken : undefined,
      emailSent: emailSent,
    });

  } catch (error) {
    next(error);
  }
};

// ============================
// 9. RESET PASSWORD
// ============================
export const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      throw new ValidationError("Token and new password required");
    }

    if (newPassword.length < 8) {
      throw new ValidationError("Password must be at least 8 characters");
    }

    // Find user with valid reset token
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpiry: { $gt: new Date() },
      isActive: true,
      deletedAt: null,
    });

    if (!user) {
      throw new ValidationError("Invalid or expired reset token");
    }

    // Update password (pre-save hook will hash it)
    user.password = newPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpiry = null;
    user.refreshToken = null; // Invalidate all sessions
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password reset successfully! You can now login with your new password.",
    });

  } catch (error) {
    next(error);
  }
};

// ============================
// 10. CHANGE PASSWORD (Authenticated)
// ============================
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user._id;

    if (!currentPassword || !newPassword) {
      throw new ValidationError("Current password and new password are required");
    }

    if (newPassword.length < 8) {
      throw new ValidationError("New password must be at least 8 characters");
    }

    // Find user with password
    const user = await User.findById(userId).select("+password");

    if (!user) {
      throw new NotFoundError("User");
    }

    // Verify current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new UnauthorizedError("Current password is incorrect");
    }

    // Update password
    user.password = newPassword;
    user.refreshToken = null; // Invalidate all sessions
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully!",
    });

  } catch (error) {
    next(error);
  }
};

// ============================
// 11. VERIFY EMAIL DIRECTLY (TEST ONLY)
// ============================
export const verifyEmailDirect = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      throw new ValidationError("Email is required");
    }

    const user = await User.findOne({ email });
    if (!user) {
      throw new NotFoundError("User");
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationExpiry = null;
    await user.save();

    console.log("✅ Direct email verified for:", email);

    res.status(200).json({
      success: true,
      message: "✅ Email verified directly (TEST MODE)",
    });

  } catch (error) {
    next(error);
  }
};

// ============================
// 12. GET OTP (TEST ONLY)
// ============================
export const getOTP = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      throw new ValidationError("Email is required");
    }

    const user = await User.findOne({ email });
    if (!user) {
      throw new NotFoundError("User");
    }

    res.status(200).json({
      success: true,
      email: user.email,
      isEmailVerified: user.isEmailVerified,
      otp: user.emailVerificationToken,
      otpExpiry: user.emailVerificationExpiry,
    });

  } catch (error) {
    next(error);
  }
};