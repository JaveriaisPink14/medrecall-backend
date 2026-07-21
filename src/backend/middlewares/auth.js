import { verifyToken } from "../utils/jwt.js";
import { User } from "../models/Users.js";

// ============================
// PROTECT - Verify User is Authenticated
// ============================
export const protect = async (req, res, next) => {
  try {
    let token;

    // 1. Check if token exists in headers
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer")) {
      token = authHeader.split(" ")[1];
    }

    // 2. If no token, return error
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login first.",
      });
    }

    // 3. Verify token
    const result = verifyToken(token);
    if (!result.valid) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token. Please login again.",
        error: result.error,
      });
    }

    // 4. Find user from database
    const user = await User.findById(result.decoded.id)
      .select("-password")
      .lean();

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found. Invalid token.",
      });
    }

    // 5. Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Your account is deactivated. Contact support.",
      });
    }

    // 6. Attach user to request object
    req.user = user;
    next();

  } catch (error) {
    console.error("❌ Auth middleware error:", error);
    res.status(500).json({
      success: false,
      message: "Authentication error",
      error: error.message,
    });
  }
};

// ============================
// AUTHORIZE - Check User Role
// ============================
export const authorize = (...roles) => {
  return (req, res, next) => {
    try {
      // 1. Check if user exists
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not authenticated",
        });
      }

      // 2. Check if user role is authorized
      if (!roles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: `Role "${req.user.role}" is not authorized to access this route`,
          requiredRoles: roles,
        });
      }

      next();
    } catch (error) {
      console.error("❌ Authorization error:", error);
      res.status(500).json({
        success: false,
        message: "Authorization error",
        error: error.message,
      });
    }
  };
};

// ============================
// AUTHORIZE PATIENT
// ============================
export const isPatient = authorize("patient");

// ============================
// AUTHORIZE CAREGIVER
// ============================
// ============================
// AUTHORIZE DOCTOR
// ============================
export const isDoctor = authorize("doctor");

// ============================
// CHECK IF USER IS PATIENT
// ============================
export const checkPatient = (req, res, next) => {
  if (req.user.role !== "patient") {
    return res.status(403).json({
      success: false,
      message: "Only patients can access this route",
    });
  }
  next();
};

// ============================
// CHECK IF USER IS DOCTOR
// ============================
export const checkDoctor = (req, res, next) => {
  if (req.user.role !== "doctor") {
    return res.status(403).json({
      success: false,
      message: "Only doctors can access this route",
    });
  }
  next();
};



// ============================
// CHECK IF USER OWNS THE RESOURCE
// ============================
export const checkOwnership = (model, paramName = "id") => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params[paramName];
      const resource = await model.findById(resourceId);

      if (!resource) {
        return res.status(404).json({
          success: false,
          message: "Resource not found",
        });
      }

      // Check if user owns this resource
      const userId = req.user._id.toString();
      const resourceUserId = resource.userId.toString() || resource.patientId?.toString();

      if (userId !== resourceUserId) {
        return res.status(403).json({
          success: false,
          message: "You don't have permission to access this resource",
        });
      }

      req.resource = resource;
      next();
    } catch (error) {
      console.error("❌ Ownership check error:", error);
      res.status(500).json({
        success: false,
        message: "Error checking ownership",
        error: error.message,
      });
    }
  };
};