// ============================
// BASE ERROR CLASS
// ============================
export class AppError extends Error {
  constructor(message, statusCode, code, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code || "INTERNAL_ERROR";
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// ============================
// 400 - BAD REQUEST ERRORS
// ============================
export class ValidationError extends AppError {
  constructor(message, details = null) {
    super(message, 400, "VALIDATION_ERROR", details);
  }
}

export class BadRequestError extends AppError {
  constructor(message, details = null) {
    super(message, 400, "BAD_REQUEST", details);
  }
}

// ============================
// 401 - UNAUTHORIZED ERRORS
// ============================
export class UnauthorizedError extends AppError {
  constructor(message = "Not authorized") {
    super(message, 401, "UNAUTHORIZED");
  }
}

export class TokenExpiredError extends AppError {
  constructor(message = "Token expired") {
    super(message, 401, "TOKEN_EXPIRED");
  }
}

// ============================
// 403 - FORBIDDEN ERRORS
// ============================
export class ForbiddenError extends AppError {
  constructor(message = "Forbidden") {
    super(message, 403, "FORBIDDEN");
  }
}

// ============================
// 404 - NOT FOUND ERRORS
// ============================
export class NotFoundError extends AppError {
  constructor(resource = "Resource") {
    super(`${resource} not found`, 404, "NOT_FOUND");
  }
}

// ============================
// 409 - CONFLICT ERRORS
// ============================
export class ConflictError extends AppError {
  constructor(message = "Resource already exists") {
    super(message, 409, "CONFLICT");
  }
}

// ============================
// 429 - TOO MANY REQUESTS
// ============================
export class RateLimitError extends AppError {
  constructor(message = "Too many requests") {
    super(message, 429, "RATE_LIMIT_EXCEEDED");
  }
}

// ============================
// 500 - INTERNAL SERVER ERROR
// ============================
export class InternalServerError extends AppError {
  constructor(message = "Internal server error") {
    super(message, 500, "INTERNAL_SERVER_ERROR");
  }
}