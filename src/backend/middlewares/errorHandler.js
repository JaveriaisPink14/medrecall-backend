import { AppError } from "../utils/errors.js";

// ============================
// NOT FOUND HANDLER
// ============================
export const notFoundHandler = (req, res, next) => {
  const error = new AppError(
    `Route ${req.originalUrl} not found`,
    404,
    "ROUTE_NOT_FOUND"
  );
  next(error);
};

// ============================
// CENTRALIZED ERROR HANDLER
// ============================
export const errorHandler = (err, req, res, next) => {
  // Log error
  console.error("❌ Error:", {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    ip: req.ip,
  });

  // Default error
  let error = err;

  // Handle Mongoose validation errors
  if (err.name === "ValidationError") {
    const details = Object.values(err.errors).map(e => ({
      field: e.path,
      message: e.message,
    }));
    error = new AppError(
      "Validation failed",
      400,
      "VALIDATION_ERROR",
      details
    );
  }

  // Handle Mongoose duplicate key errors
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    const value = err.keyValue[field];
    error = new AppError(
      `${field} "${value}" already exists`,
      409,
      "DUPLICATE_KEY",
      [{ field, value }]
    );
  }

  // Handle Mongoose cast errors
  if (err.name === "CastError") {
    error = new AppError(
      `Invalid ${err.path}: ${err.value}`,
      400,
      "INVALID_ID",
      [{ field: err.path, value: err.value }]
    );
  }

  // Handle JWT errors
  if (err.name === "JsonWebTokenError") {
    error = new AppError("Invalid token", 401, "INVALID_TOKEN");
  }

  if (err.name === "TokenExpiredError") {
    error = new AppError("Token expired", 401, "TOKEN_EXPIRED");
  }

  // Ensure error is an AppError
  if (!(error instanceof AppError)) {
    error = new AppError(
      error.message || "Internal server error",
      error.statusCode || 500,
      "INTERNAL_ERROR"
    );
  }

  // Send response
  const response = {
    success: false,
    error: {
      code: error.code,
      message: error.message,
      timestamp: new Date().toISOString(),
      path: req.path,
    },
  };

  // Add details if present
  if (error.details) {
    response.error.details = error.details;
  }

  // Add stack trace in development
  if (process.env.NODE_ENV === "development") {
    response.error.stack = error.stack;
  }

  res.status(error.statusCode).json(response);
};