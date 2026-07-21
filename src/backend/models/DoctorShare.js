import mongoose from "mongoose";

const DoctorShareSchema = new mongoose.Schema(
  {
    // ============================
    // REFERENCES
    // ============================
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Patient ID is required"],
      validate: {
        validator: (v) => mongoose.Types.ObjectId.isValid(v),
        message: "patientId must be a valid ObjectId",
      },
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      validate: {
        validator: (v) => v === null || mongoose.Types.ObjectId.isValid(v),
        message: "doctorId must be a valid ObjectId or null",
      },
    },

    // ============================
    // SHARE DETAILS
    // ============================
    shareToken: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    doctorEmail: {
      type: String,
      required: [true, "Doctor email is required"],
      trim: true,
      lowercase: true,
    },
    doctorName: {
      type: String,
      trim: true,
    },

    // ============================
    // PERMISSIONS
    // ============================
    permissions: {
      viewSymptoms: { type: Boolean, default: true },
      viewMedications: { type: Boolean, default: true },
      viewLogs: { type: Boolean, default: true },
      viewSummary: { type: Boolean, default: true },
      viewAdherence: { type: Boolean, default: true },
      viewVitals: { type: Boolean, default: true },
      viewLifestyle: { type: Boolean, default: true },
      viewCorrelations: { type: Boolean, default: true },
      addNotes: { type: Boolean, default: false },
      exportData: { type: Boolean, default: false },
    },

    // ============================
    // ACCESS TYPE
    // ============================
    accessType: {
      type: String,
      enum: ["read-only", "read-write", "full-access"],
      default: "read-only",
    },

    // ============================
    // EXPIRY & LIMITS
    // ============================
    expiresAt: {
      type: Date,
      required: [true, "Expiry date is required"],
      validate: {
        validator: function(value) {
          return value > new Date();
        },
        message: "Expiry date must be in the future",
      },
    },
    maxViews: {
      type: Number,
      default: 10,
      min: 1,
    },
    viewCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ============================
    // STATUS
    // ============================
    isActive: {
      type: Boolean,
      default: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },

    // ============================
    // ✅ FIXED AUDIT TRAIL
    // ============================
    auditTrail: [{
      doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },
      doctorName: {
        type: String,
        trim: true,
        default: "Unknown Doctor",
      },
      doctorEmail: {
        type: String,
        trim: true,
        lowercase: true,
        default: "unknown",
      },
      viewedAt: {
        type: Date,
        default: Date.now,
      },
      ipAddress: {
        type: String,
        trim: true,
        default: "0.0.0.0",  // ✅ Default IP
        // ✅ NO VALIDATOR - optional
      },
      userAgent: {
        type: String,
        trim: true,
        maxlength: [500, "User agent string cannot exceed 500 characters"],
        default: "Unknown Browser",
      },
      referer: {
        type: String,
        trim: true,
        default: "",
      },
      action: {
        type: String,
        enum: ["view", "download", "export", "note-add", "note-edit", "login", "logout"],
        default: "view",
      },
      details: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
      },
    }],

    // ============================
    // SHARED DATA CONFIG
    // ============================
    sharedData: {
      dateRange: {
        start: {
          type: Date,
          validate: {
            validator: function(v) {
              if (!v) return true;
              return v <= new Date();
            },
            message: "Start date cannot be in the future",
          },
        },
        end: {
          type: Date,
          validate: {
            validator: function(v) {
              if (!v) return true;
              if (this.sharedData && this.sharedData.dateRange && this.sharedData.dateRange.start) {
                return v >= this.sharedData.dateRange.start;
              }
              return true;
            },
            message: "End date must be after start date",
          },
        },
      },
      dataTypes: [{
        type: String,
        enum: ["symptoms", "medications", "logs", "vitals", "lifestyle", "summary", "all"],
        default: "all",
      }],
    },

    // ============================
    // AUDIT / NOTES
    // ============================
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      validate: {
        validator: (v) => v === null || mongoose.Types.ObjectId.isValid(v),
        message: "createdBy must be a valid ObjectId or null",
      },
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      validate: {
        validator: (v) => v === null || mongoose.Types.ObjectId.isValid(v),
        message: "updatedBy must be a valid ObjectId or null",
      },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ============================
// INDEXES
// ============================
DoctorShareSchema.index({ shareToken: 1 }, { unique: true });
DoctorShareSchema.index({ patientId: 1, createdAt: -1 });
DoctorShareSchema.index({ expiresAt: 1 });
DoctorShareSchema.index({ doctorEmail: 1 });
DoctorShareSchema.index({ isActive: 1, expiresAt: 1 });
DoctorShareSchema.index({ deletedAt: 1 });

// ============================
// MIDDLEWARE
// ============================
DoctorShareSchema.pre("save", function(next) {
  if (!this.shareToken) {
    const crypto = require('crypto');
    this.shareToken = crypto.randomBytes(32).toString('hex');
  }

  if (this.permissions.exportData && this.permissions.addNotes && this.permissions.viewSymptoms) {
    this.accessType = "full-access";
  } else if (this.permissions.addNotes) {
    this.accessType = "read-write";
  } else {
    this.accessType = "read-only";
  }

  next();
});

// ============================
// VIRTUALS
// ============================
DoctorShareSchema.virtual("isExpired").get(function() {
  return this.expiresAt && new Date() > this.expiresAt;
});

DoctorShareSchema.virtual("isViewLimitReached").get(function() {
  return this.viewCount >= this.maxViews;
});

DoctorShareSchema.virtual("isAccessible").get(function() {
  return this.isActive &&
         !this.isExpired &&
         !this.isViewLimitReached &&
         !this.deletedAt;
});

DoctorShareSchema.virtual("remainingViews").get(function() {
  return Math.max(0, this.maxViews - this.viewCount);
});

DoctorShareSchema.virtual("daysRemaining").get(function() {
  if (!this.expiresAt) return null;
  const remaining = (this.expiresAt - new Date()) / (1000 * 60 * 60 * 24);
  return Math.max(0, Math.round(remaining * 10) / 10);
});

DoctorShareSchema.virtual("accessTypeDescription").get(function() {
  const descriptions = {
    "read-only": "Can only view data",
    "read-write": "Can view and add notes",
    "full-access": "Full access including export",
  };
  return descriptions[this.accessType] || "Unknown access type";
});

DoctorShareSchema.virtual("status").get(function() {
  if (this.deletedAt) return "deleted";
  if (!this.isActive) return "inactive";
  if (this.isExpired) return "expired";
  if (this.isViewLimitReached) return "exhausted";
  return "active";
});

// ============================
// INSTANCE METHODS
// ============================
DoctorShareSchema.methods.isShareActive = function() {
  if (!this.isActive) return false;
  if (this.deletedAt) return false;
  if (this.expiresAt && new Date() > this.expiresAt) return false;
  if (this.maxViews && this.viewCount >= this.maxViews) return false;
  return true;
};

DoctorShareSchema.methods.isShareExpired = function() {
  return this.expiresAt && new Date() > this.expiresAt;
};

DoctorShareSchema.methods.logAccess = async function(action, ipAddress, userAgent, details) {
  this.viewCount += 1;

  this.auditTrail.push({
    action: action || "view",
    timestamp: new Date(),
    ipAddress: ipAddress || "0.0.0.0",
    userAgent: userAgent || "Unknown Browser",
    details: details || {},
  });

  return await this.save();
};

DoctorShareSchema.methods.updatePermissions = async function(permissions) {
  this.permissions = { ...this.permissions, ...permissions };
  return await this.save();
};

DoctorShareSchema.methods.extendExpiry = async function(newExpiryDate) {
  if (newExpiryDate <= new Date()) {
    throw new Error("New expiry date must be in the future");
  }
  this.expiresAt = newExpiryDate;
  return await this.save();
};

DoctorShareSchema.methods.softDelete = async function() {
  this.deletedAt = new Date();
  this.isActive = false;
  return await this.save();
};

DoctorShareSchema.methods.restore = async function() {
  this.deletedAt = null;
  this.isActive = true;
  return await this.save();
};

// ============================
// STATIC METHODS
// ============================
DoctorShareSchema.statics.getActiveForPatient = function(patientId) {
  return this.find({
    patientId,
    isActive: true,
    deletedAt: null,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });
};

DoctorShareSchema.statics.getActiveForDoctor = function(doctorId) {
  return this.find({
    doctorId,
    isActive: true,
    deletedAt: null,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });
};

DoctorShareSchema.statics.findByToken = function(token) {
  return this.findOne({
    shareToken: token,
    isActive: true,
    deletedAt: null,
    expiresAt: { $gt: new Date() },
  });
};

DoctorShareSchema.statics.getPatientShares = function(patientId) {
  return this.find({
    patientId,
    deletedAt: null,
  })
    .sort({ createdAt: -1 });
};

DoctorShareSchema.statics.getExpiredShares = function() {
  return this.find({
    isActive: true,
    deletedAt: null,
    expiresAt: { $lt: new Date() },
  });
};

DoctorShareSchema.statics.getExpiringSoon = function() {
  const sevenDaysFromNow = new Date();
  sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

  return this.find({
    isActive: true,
    deletedAt: null,
    expiresAt: {
      $gte: new Date(),
      $lte: sevenDaysFromNow,
    },
  });
};

DoctorShareSchema.statics.search = function(query) {
  return this.find({
    $or: [
      { "notes": { $regex: query, $options: "i" } },
      { "shareToken": { $regex: query, $options: "i" } },
      { "doctorEmail": { $regex: query, $options: "i" } },
      { "doctorName": { $regex: query, $options: "i" } },
    ],
    deletedAt: null,
  });
};

DoctorShareSchema.statics.getAccessStats = async function(patientId) {
  const shares = await this.find({
    patientId,
    deletedAt: null,
  });

  const totalShares = shares.length;
  const activeShares = shares.filter(s => s.isShareActive()).length;
  const totalAccess = shares.reduce((sum, s) => sum + (s.viewCount || 0), 0);

  return {
    totalShares,
    activeShares,
    totalAccess,
    averageAccess: totalShares > 0 ? totalAccess / totalShares : 0,
  };
};

// ============================
// EXPORT
// ============================
export const DoctorShare = mongoose.model("DoctorShare", DoctorShareSchema);