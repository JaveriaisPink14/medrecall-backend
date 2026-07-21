import jwt from "jsonwebtoken";
import crypto from "crypto";

// ============================
// JWT SECRET - MUST MATCH .env
// ============================
const JWT_SECRET = process.env.JWT_SECRET || "your_super_secret_jwt_key_medrecall_2024";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "your_refresh_secret_key_2024";
const JWT_ACCESS_EXPIRE = process.env.JWT_ACCESS_EXPIRE || "15m";
const JWT_REFRESH_EXPIRE = process.env.JWT_REFRESH_EXPIRE || "30d";

// ============================
// GENERATE ACCESS TOKEN
// ============================
export const generateAccessToken = (user) => {
  const payload = {
    id: user._id,
    email: user.email,
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_ACCESS_EXPIRE,
  });
};

// ============================
// GENERATE REFRESH TOKEN
// ============================
export const generateRefreshToken = (user) => {
  const payload = {
    id: user._id,
    type: "refresh",
  };

  return jwt.sign(payload, JWT_REFRESH_SECRET, {
    expiresIn: JWT_REFRESH_EXPIRE,
  });
};

// ============================
// VERIFY TOKEN
// ============================
export const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return { valid: true, decoded };
  } catch (error) {
    return { valid: false, error: error.message };
  }
};

// ============================
// VERIFY REFRESH TOKEN
// ============================
export const verifyRefreshToken = (token) => {
  try {
    const decoded = jwt.verify(token, JWT_REFRESH_SECRET);
    return { valid: true, decoded };
  } catch (error) {
    return { valid: false, error: error.message };
  }
};

// ============================
// DECODE TOKEN (Without Verification)
// ============================
export const decodeToken = (token) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    return null;
  }
};

// ============================
// GENERATE OTP
// ============================
export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// ============================
// GENERATE RANDOM TOKEN
// ============================
export const generateRandomToken = () => {
  return crypto.randomBytes(32).toString("hex");
};