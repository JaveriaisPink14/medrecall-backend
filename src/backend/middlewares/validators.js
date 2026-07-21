import { body, param, query, validationResult } from "express-validator";

// ============================
// VALIDATION RESULT HANDLER
// ============================
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  const extractedErrors = errors.array().map(err => ({
    field: err.path,
    message: err.msg,
  }));

  return res.status(400).json({
    success: false,
    message: "Validation failed",
    errors: extractedErrors,
  });
};

// ============================
// USER REGISTRATION VALIDATION
// ============================
export const validateRegister = [
  body("firstName")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("First name must be between 2 and 50 characters")
    .escape(),

  body("lastName")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Last name must be between 2 and 50 characters")
    .escape(),

  body("email")
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage("Please enter a valid email address"),

  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number"),

  body("role")
    .optional()
    .isIn(["patient", "caregiver", "doctor"])
    .withMessage("Role must be patient, caregiver, or doctor"),

  body("phone")
    .optional()
    .trim()
    .isMobilePhone()
    .withMessage("Please enter a valid phone number"),

  validate,
];

// ============================
// LOGIN VALIDATION
// ============================
export const validateLogin = [
  body("email")
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage("Please enter a valid email address"),

  body("password")
    .notEmpty()
    .withMessage("Password is required"),

  validate,
];

// ============================
// SYMPTOM LOG VALIDATION
// ============================
export const validateSymptom = [
  body("symptomName")
    .trim()
    .notEmpty()
    .withMessage("Symptom name is required")
    .isLength({ max: 100 })
    .withMessage("Symptom name cannot exceed 100 characters")
    .escape(),

  body("severity")
    .optional()
    .isIn(["low", "medium", "high", "critical"])
    .withMessage("Severity must be low, medium, high, or critical"),

  body("intensity")
    .optional()
    .isInt({ min: 0, max: 10 })
    .withMessage("Intensity must be between 0 and 10"),

  body("freeTextNotes")
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Notes cannot exceed 2000 characters")
    .escape(),

  body("tags")
    .optional()
    .isArray()
    .withMessage("Tags must be an array")
    .custom((value) => value.length <= 10)
    .withMessage("Maximum 10 tags allowed"),

  validate,
];

// ============================
// MEDICATION VALIDATION
// ============================
export const validateMedication = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Medication name is required")
    .isLength({ max: 200 })
    .withMessage("Medication name cannot exceed 200 characters")
    .escape(),

  body("dosage.amount")
    .isNumeric()
    .withMessage("Dosage amount must be a number")
    .custom((value) => value > 0)
    .withMessage("Dosage amount must be greater than 0"),

  body("dosage.unit")
    .notEmpty()
    .withMessage("Dosage unit is required"),

  body("schedule.times")
    .isArray()
    .withMessage("Schedule times must be an array")
    .custom((value) => value.length > 0)
    .withMessage("At least one schedule time is required"),

  body("schedule.frequency")
    .isIn(["once-daily", "twice-daily", "three-times-daily", "four-times-daily", "every-other-day", "weekly", "monthly", "as-needed", "custom"])
    .withMessage("Invalid frequency"),

  validate,
];

// ============================
// DOSE VALIDATION
// ============================
export const validateDose = [
  param("id")
    .isMongoId()
    .withMessage("Invalid dose ID"),

  body("effectiveness")
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage("Effectiveness must be between 1 and 10"),

  body("notes")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Notes cannot exceed 500 characters")
    .escape(),

  validate,
];

// ============================
// DATE RANGE VALIDATION
// ============================
export const validateDateRange = [
  query("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be a valid date"),

  query("endDate")
    .optional()
    .isISO8601()
    .withMessage("End date must be a valid date")
    .custom((value, { req }) => {
      if (req.query.startDate && new Date(value) < new Date(req.query.startDate)) {
        throw new Error("End date must be after start date");
      }
      return true;
    }),

  validate,
];

// ============================
// PAGINATION VALIDATION
// ============================
export const validatePagination = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100")
    .toInt(),

  validate,
];