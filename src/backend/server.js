import express from "express";
import dotenv from "dotenv";

// ============================
// LOAD ENV FIRST
// ============================
dotenv.config();

// ============================
// 🔥 TEMPORARY FIX - Hardcode encryption keys
// ============================
process.env.ENCRYPTION_KEY = "8a8c3c7e2d43e8c733f8cbe91454e80ec33a64e361d5f1ff75aaa491a037a93e";
process.env.SIGN_KEY = "25ae67fea74074538d0936c8d26c658680e35e526f7227ef47163baddb1db685";

console.log(" ENCRYPTION_KEY set:", process.env.ENCRYPTION_KEY ? " YES" : "❌ NO");
console.log(" ENCRYPTION_KEY length:", process.env.ENCRYPTION_KEY ? process.env.ENCRYPTION_KEY.length : 0);
console.log(" SIGN_KEY set:", process.env.SIGN_KEY ? " YES" : "❌ NO");

// ============================
// THEN IMPORT EVERYTHING ELSE
// ============================
import mongoose from "mongoose";
import cors from "cors";
import bcrypt from "bcryptjs";

// ============================
// IMPORT SECURITY MIDDLEWARES
// ============================
import { securityHeaders } from "./middlewares/security.js";
import { generalLimiter, authLimiter, apiLimiter } from "./middlewares/rateLimiter.js";
import { validateRegister, validateLogin, validateSymptom, validateMedication, validateDose, validateDateRange, validatePagination } from "./middlewares/validators.js";

// ============================
// IMPORT ROUTES
// ============================
import authRoutes from "./routes/authRoutes.js";
import simulatorRoutes from "./routes/simulatorRoutes.js";
import medicationRoutes from "./routes/medicationRoutes.js";
import doseRoutes from "./routes/doseRoutes.js";
import symptomRoutes from "./routes/symptomRoutes.js";
import summaryRoutes from "./routes/summaryRoutes.js";
import doctorShareRoutes from "./routes/doctorShareRoutes.js";
import labResultRoutes from "./routes/labResultRoutes.js";
import labTrendRoutes from "./routes/labTrendRoutes.js";
import drugInteractionRoutes from "./routes/drugInteractionRoutes.js";

// ============================
// IMPORT SWAGGER & ERROR HANDLERS
// ============================
import swaggerRoutes from "./routes/swaggerRoutes.js";
import { notFoundHandler, errorHandler } from "./middlewares/errorHandler.js";

// ============================
// IMPORT USER MODEL
// ============================
import { User } from "./models/Users.js";

const app = express();
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/medrecall";

console.log("🟢 MongoDB URI used:", MONGODB_URI);

// ============================
// SECURITY MIDDLEWARES
// ============================
app.use(securityHeaders);
app.use(generalLimiter);
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/symptoms", apiLimiter);
app.use("/api/medications", apiLimiter);
app.use("/api/doses", apiLimiter);

// ============================
// REQUEST LOG SCHEMA
// ============================
const RequestLogSchema = new mongoose.Schema({
  method: { type: String, required: true },
  path: { type: String, required: true },
  body: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });

const RequestLog = mongoose.model("RequestLog", RequestLogSchema);

// ============================
// DATABASE CONNECTION
// ============================
mongoose.connection.on("connected", () => {
  console.log(" MongoDB Connected Successfully!");
  console.log(` Database: ${mongoose.connection.db.databaseName}`);
});

mongoose.connection.on("error", (err) => {
  console.error("❌ MongoDB Connection Error:", err);
});

// ============================
// LOGGING MIDDLEWARE
// ============================
app.use((req, res, next) => {
  console.log(`📥 ${req.method} ${req.path}`);
  next();
});

// ============================
// 1. HEALTH CHECK ROUTE
// ============================
app.get("/api/health", async (_req, res) => {
  const dbStatus = mongoose.connection.readyState;
  const statusMap = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting"
  };
  
  res.status(200).json({
    status: "ok",
    mongodb: statusMap[dbStatus] || "unknown",
    database: mongoose.connection?.db?.databaseName || "Not connected",
    timestamp: new Date().toISOString()
  });
});

// ============================
// ALL ROUTES
// ============================
app.use("/api/auth", authRoutes);
app.use("/api/medications", medicationRoutes);
app.use("/api/simulator", simulatorRoutes);
app.use("/api/doses", doseRoutes);
app.use("/api/symptoms", symptomRoutes);
app.use("/api/summary", summaryRoutes);
app.use("/api/doctor-shares", doctorShareRoutes);
app.use("/api/lab-results", labResultRoutes);
app.use("/api/lab-trends", labTrendRoutes);
app.use("/api/drug-interactions", drugInteractionRoutes);
app.use("/api-docs", swaggerRoutes);

// ============================
// USER CRUD ROUTES
// ============================
app.post("/api/users", async (req, res) => {
  try {
    console.log("📝 Creating user with data:", req.body);
    
    const existingUser = await User.findOne({ email: req.body.email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this email"
      });
    }
    
    const userData = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      email: req.body.email,
      password: req.body.password,
      role: req.body.role || "patient",
      dateOfBirth: req.body.dateOfBirth ? new Date(req.body.dateOfBirth) : new Date("1990-01-01"),
      phone: req.body.phone || "+92-300-1234567",
      gender: req.body.gender || "prefer-not-to-say",
      address: req.body.address || {},
      emergencyContact: req.body.emergencyContact || {},
      medicalHistory: req.body.medicalHistory || { conditions: [], allergies: [], surgeries: [] },
      preferences: req.body.preferences || {
        language: "en",
        timezone: "Asia/Karachi",
        reminderPrefs: { email: true, sms: false, push: true }
      },
      isActive: true
    };
    
    const user = await User.create(userData);
    console.log(" User created:", user._id);
    
    const userResponse = user.toObject();
    delete userResponse.password;
    
    res.status(201).json({
      success: true,
      message: "User created successfully!",
      data: userResponse
    });
    
  } catch (error) {
    console.error("❌ Create user error:", error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Email already exists"
      });
    }
    
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

app.get("/api/users", async (req, res) => {
  try {
    const users = await User.find({ deletedAt: null })
      .select("-password")
      .sort({ createdAt: -1 });
    
    console.log(` Found ${users.length} users`);
    
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
    
  } catch (error) {
    console.error("❌ Get users error:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

app.get("/api/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    
    res.status(200).json({
      success: true,
      data: user
    });
    
  } catch (error) {
    console.error("❌ Get user error:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

app.put("/api/users/:id", async (req, res) => {
  try {
    const updateData = req.body;
    delete updateData.password;
    delete updateData._id;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select("-password");
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    
    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user
    });
    
  } catch (error) {
    console.error("❌ Update user error:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

app.delete("/api/users/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          isActive: false,
          deletedAt: new Date()
        }
      },
      { new: true }
    );
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    
    res.status(200).json({
      success: true,
      message: "User deleted successfully",
      data: { id: user._id, email: user.email }
    });
    
  } catch (error) {
    console.error("❌ Delete user error:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// ============================
// ECHO ROUTE
// ============================
app.post("/api/echo", async (req, res) => {
  try {
    const saved = await RequestLog.create({
      method: req.method,
      path: req.originalUrl,
      body: req.body ?? null,
    });

    console.log("✅ Echo request saved:", saved._id);

    return res.status(200).json({
      received: req.body ?? null,
      saved: true,
      savedId: saved?._id,
      mongo: {
        connected: mongoose.connection.readyState,
        db: mongoose.connection?.db?.databaseName,
        collection: RequestLog.collection?.name,
      },
    });
  } catch (err) {
    console.error("❌ RequestLog create failed:", err?.message);
    return res.status(500).json({
      saved: false,
      error: err?.message || "RequestLog create failed",
    });
  }
});

app.get("/api/logs", async (req, res) => {
  try {
    const logs = await RequestLog.find()
      .sort({ createdAt: -1 })
      .limit(50);
    
    console.log(`✅ Found ${logs.length} logs`);
    
    res.status(200).json({
      success: true,
      count: logs.length,
      data: logs
    });
    
  } catch (error) {
    console.error("❌ Get logs error:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

app.post("/api/test/insert", async (req, res) => {
  try {
    const testUser = {
      firstName: "Test",
      lastName: `User${Date.now()}`,
      email: `test${Date.now()}@example.com`,
      password: "TestPass123!",
      role: "patient",
      dateOfBirth: new Date("1990-01-01"),
      phone: "+92-300-1234567",
      isActive: true
    };
    
    const user = await User.create(testUser);
    console.log("✅ Test user created:", user._id);
    
    res.status(201).json({
      success: true,
      message: "Test user inserted!",
      data: user
    });
    
  } catch (error) {
    console.error("❌ Test insert error:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// ============================
// ERROR HANDLERS (MUST BE AT THE END!)
// ============================
app.use(notFoundHandler);
app.use(errorHandler);

// ============================
// START SERVER
// ============================
async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("\n MongoDB connected successfully!");
    console.log(` Database: ${mongoose.connection.db.databaseName}`);
    
  } catch (err) {
    console.error("❌ MongoDB connection error:", err?.message || err);
    console.log("\n💡 Troubleshooting:");
    console.log("1. Make sure MongoDB is running: 'mongosh'");
    console.log("2. Check if port 27017 is available");
    process.exit(1);
  }

  const PORT = process.env.PORT ? Number(process.env.PORT) : 5000;
  app.listen(PORT, () => {
    console.log(`\n🚀 Server Running on http://localhost:${PORT}`);
    
    console.log(`\n🔐 AUTH ENDPOINTS:`);
    console.log(`   POST /api/auth/register      - Register new user`);
    console.log(`   POST /api/auth/login         - Login user`);
    console.log(`   POST /api/auth/verify-email  - Verify email (OTP)`);
    console.log(`   POST /api/auth/resend-otp    - Resend OTP`);
    console.log(`   POST /api/auth/refresh       - Refresh token`);
    console.log(`   GET  /api/auth/me            - Get current user (Protected)`);
    console.log(`   POST /api/auth/logout        - Logout user`);
    console.log(`   POST /api/auth/forgot-password - Forgot password`);
    console.log(`   POST /api/auth/reset-password - Reset password`);
    console.log(`   POST /api/auth/change-password - Change password`);
    console.log(`   GET  /api/auth/patient-only  - Patient only route`);
    console.log(`   GET  /api/auth/doctor-only   - Doctor only route`);
    console.log(`   GET  /api/auth/caregiver-only - Caregiver only route`);
    
    console.log(`\n💊 MEDICATION ENDPOINTS:`);
    console.log(`   POST /api/medications         - Create medication`);
    console.log(`   GET  /api/medications         - Get all medications`);
    console.log(`   GET  /api/medications/active  - Get active medications`);
    console.log(`   GET  /api/medications/:id     - Get medication by ID`);
    console.log(`   PUT  /api/medications/:id     - Update medication`);
    console.log(`   DELETE /api/medications/:id   - Delete medication`);
    console.log(`   PATCH /api/medications/:id/restore - Restore medication`);
    
    console.log(`\n💊 DOSE ENDPOINTS:`);
    console.log(`   POST /api/doses/generate      - Generate doses`);
    console.log(`   GET  /api/doses/today         - Get today's doses`);
    console.log(`   GET  /api/doses/upcoming      - Get upcoming doses`);
    console.log(`   GET  /api/doses/adherence     - Get adherence rate`);
    console.log(`   GET  /api/doses/medication/:id - Get doses by medication`);
    console.log(`   PATCH /api/doses/:id/taken    - Mark dose as taken`);
    console.log(`   PATCH /api/doses/:id/missed   - Mark dose as missed`);
    console.log(`   PATCH /api/doses/:id/skip     - Mark dose as skipped`);
    console.log(`   GET  /api/doses/:id           - Get dose by ID`);
    console.log(`   DELETE /api/doses/:id         - Delete dose`);
    
    console.log(`\n📋 SYMPTOM ENDPOINTS:`);
    console.log(`   POST /api/symptoms            - Create symptom log`);
    console.log(`   GET  /api/symptoms            - Get all symptoms`);
    console.log(`   GET  /api/symptoms/analytics  - Get symptom analytics`);
    console.log(`   GET  /api/symptoms/date-range - Get symptoms by date range`);
    console.log(`   GET  /api/symptoms/:id        - Get symptom by ID`);
    console.log(`   PUT  /api/symptoms/:id        - Update symptom`);
    console.log(`   DELETE /api/symptoms/:id      - Delete symptom`);
    
    console.log(`\n🧪 SIMULATOR ENDPOINTS:`);
    console.log(`   POST /api/simulator          - Create simulation`);
    console.log(`   GET  /api/simulator          - Get all simulations`);
    console.log(`   GET  /api/simulator/:id      - Get simulation by ID`);
    console.log(`   GET  /api/simulator/statistics - Get statistics`);
    console.log(`   POST /api/simulator/:id/feedback - Submit feedback`);
    
    console.log(`\n📋 SUMMARY ENDPOINTS:`);
    console.log(`   GET /api/summary?startDate=...&endDate=... - Generate visit summary`);
    
    console.log(`\n👨‍⚕️ DOCTOR SHARE ENDPOINTS:`);
    console.log(`   POST /api/doctor-shares          - Create share link`);
    console.log(`   GET  /api/doctor-shares          - Get all shares`);
    console.log(`   GET  /api/doctor-shares/:id/audit - Get audit trail`);
    console.log(`   GET  /api/doctor-shares/view/:token - View shared data`);
    console.log(`   DELETE /api/doctor-shares/:id    - Revoke share`);
    
    console.log(`\n🧪 LAB RESULT ENDPOINTS:`);
    console.log(`   POST /api/lab-results             - Add lab result`);
    console.log(`   GET  /api/lab-results             - Get all results`);
    console.log(`   GET  /api/lab-results/stats       - Get statistics`);
    console.log(`   GET  /api/lab-results/abnormal    - Get abnormal results`);
    console.log(`   GET  /api/lab-results/category/:category - Get by category`);
    console.log(`   GET  /api/lab-results/:id         - Get single result`);
    console.log(`   PUT  /api/lab-results/:id         - Update result`);
    console.log(`   DELETE /api/lab-results/:id       - Delete result`);
    
    console.log(`\n📈 LAB TREND ENDPOINTS:`);
    console.log(`   GET /api/lab-trends                 - Get all trends`);
    console.log(`   GET /api/lab-trends/:testName      - Get trend for specific test`);
    
    console.log(`\n💊 DRUG INTERACTION ENDPOINTS:`);
    console.log(`   GET  /api/drug-interactions         - Check user's medications`);
    console.log(`   GET  /api/drug-interactions/summary - Get interaction summary`);
    console.log(`   POST /api/drug-interactions/check   - Check custom drug list`);
    
    console.log(`\n👤 USER ENDPOINTS:`);
    console.log(`   GET  /api/health            - Check server status`);
    console.log(`   POST /api/users             - Create user`);
    console.log(`   GET  /api/users             - Get all users`);
    console.log(`   GET  /api/users/:id         - Get user by ID`);
    console.log(`   PUT  /api/users/:id         - Update user`);
    console.log(`   DELETE /api/users/:id       - Delete user`);
    
    console.log(`\n📝 LOG ENDPOINTS:`);
    console.log(`   POST /api/echo              - Echo test`);
    console.log(`   POST /api/test/insert       - Insert test user`);
    console.log(`   GET  /api/logs              - Get request logs`);
    
    console.log(`\n🛡️ SECURITY FEATURES:`);
    console.log(`    Helmet - Security headers enabled`);
    console.log(`    Rate Limiting - ${process.env.RATE_LIMIT_MAX || 50} requests per 15 minutes`);
    console.log(`    Auth Rate Limiting - 10 attempts per 15 minutes`);
    console.log(`    API Rate Limiting - 30 requests per minute`);
    console.log(`    Input Validation - express-validator enabled`);
    
    console.log(`\n API DOCUMENTATION:`);
    console.log(`   GET  http://localhost:${PORT}/api-docs - Swagger Documentation`);
    
    console.log(`\n💡 Test: POST http://localhost:${PORT}/api/auth/register\n`);
  });
}

// ============================
// ✅ START THE SERVER (THIS MUST BE THE LAST LINE!)
// ============================
start();