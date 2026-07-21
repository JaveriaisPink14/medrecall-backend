import mongoose from "mongoose";

const DoseSchema = new mongoose.Schema(
  {
    // ============================
    // REFERENCES
    // ============================
    medicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Medication",
      required: [true, "medicationId is required"],
      validate: {
        validator: (v) => mongoose.Types.ObjectId.isValid(v),
        message: "medicationId must be a valid ObjectId",
      },
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "userId is required"],
      validate: {
        validator: (v) => mongoose.Types.ObjectId.isValid(v),
        message: "userId must be a valid ObjectId",
      },
    },

    // ============================
    // DOSE DETAILS
    // ============================
    amount: {
      type: Number,
      required: [true, "amount is required"],
      min: [0.000001, "amount must be > 0"],
      max: [999999, "amount cannot exceed 999999"],
    },
    unit: {
      type: String,
      enum: ["mg", "mcg", "g", "kg", "mL", "L", "IU", "tablet", "capsule", "drop", "patch", "inhalation", "spray", "suppository", "other"],
      required: [true, "unit is required"],
      default: "mg",
    },

    notes: {
      type: String,
      trim: true,
      maxlength: [500, "notes too long"],
      default: "",
    },

    // ============================
    // SCHEDULE & STATUS
    // ============================
    scheduledAt: {
      type: Date,
      required: [true, "scheduledAt is required"],
      validate: {
        validator: (v) => v instanceof Date && !isNaN(v),
        message: "scheduledAt must be a valid date",
      },
    },

    takenAt: {
      type: Date,
      default: null,
      validate: {
        validator: function(v) {
          if (v === null) return true;
          return v instanceof Date && !isNaN(v);
        },
        message: "takenAt must be a valid date or null",
      },
    },

    status: {
      type: String,
      enum: ["scheduled", "taken", "missed", "skipped", "delayed", "partial"],
      default: "scheduled",
      required: true,
    },

    // ============================
    // DOSAGE TAKEN
    // ============================
    dosageTaken: {
      amount: {
        type: Number,
        min: 0,
        max: 999999,
      },
      unit: {
        type: String,
        enum: ["mg", "mcg", "g", "kg", "mL", "L", "IU", "tablet", "capsule", "drop", "patch", "inhalation", "spray", "suppository", "other"],
      },
    },

    // ============================
    // RESPONSE
    // ============================
    response: {
      effectiveness: {
        type: Number,
        min: 1,
        max: 10,
        validate: {
          validator: (v) => Number.isInteger(v) || v === null,
          message: "Effectiveness must be an integer between 1-10 or null",
        },
      },
      sideEffects: [{
        name: {
          type: String,
          required: true,
          trim: true,
          maxlength: [200, "Side effect name cannot exceed 200 characters"],
        },
        severity: {
          type: Number,
          min: 1,
          max: 10,
        },
        description: {
          type: String,
          trim: true,
          maxlength: [500, "Description cannot exceed 500 characters"],
        },
        duration: {
          type: Number,
          min: 0,
        },
      }],
      symptomsBefore: [{
        name: {
          type: String,
          required: true,
          trim: true,
        },
        severity: {
          type: Number,
          min: 1,
          max: 10,
        },
      }],
      symptomsAfter: [{
        name: {
          type: String,
          required: true,
          trim: true,
        },
        severity: {
          type: Number,
          min: 1,
          max: 10,
        },
      }],
      notes: {
        type: String,
        trim: true,
        maxlength: [1000, "Response notes cannot exceed 1000 characters"],
      },
    },

    // ============================
    // SOURCE
    // ============================
    source: {
      type: String,
      enum: ["user", "caregiver", "automatic", "manual", "api", "system", "auto-generated"],
      default: "user",
    },
    sourceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      validate: {
        validator: (v) => v === null || mongoose.Types.ObjectId.isValid(v),
        message: "sourceId must be a valid ObjectId or null",
      },
    },

    // ============================
    // REMINDER TRACKING
    // ============================
    reminder: {
      sent: {
        type: Boolean,
        default: false,
      },
      sentAt: {
        type: Date,
        default: null,
      },
      type: {
        type: String,
        enum: ["email", "sms", "push", "in-app"],
        default: "push",
      },
      responses: [{
        type: {
          type: String,
          enum: ["read", "dismissed", "snoozed", "actioned"],
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      }],
      snoozedUntil: {
        type: Date,
        default: null,
      },
    },

    // ============================
    // LOCATION
    // ============================
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        index: "2dsphere",
        validate: {
          validator: (v) => v.length === 2,
          message: "Coordinates must be [longitude, latitude]",
        },
      },
      placeName: {
        type: String,
        trim: true,
        maxlength: [200, "Place name cannot exceed 200 characters"],
      },
    },

    // ============================
    // METADATA
    // ============================
    metadata: {
      device: {
        type: String,
        trim: true,
        maxlength: [200, "Device name cannot exceed 200 characters"],
      },
      appVersion: {
        type: String,
        trim: true,
        maxlength: [50, "App version cannot exceed 50 characters"],
      },
      platform: {
        type: String,
        enum: ["ios", "android", "web", "api", "other"],
      },
      ipAddress: {
        type: String,
        validate: {
          validator: (v) => {
            if (!v) return true;
            return /^(\d{1,3}\.){3}\d{1,3}$/.test(v) || /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/.test(v);
          },
          message: "IP address must be valid",
        },
      },
    },

    // ============================
    // AUDIT TRAIL
    // ============================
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

    // ============================
    // SOFT DELETE
    // ============================
    deletedAt: {
      type: Date,
      default: null,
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
DoseSchema.index({ medicationId: 1, scheduledAt: 1 });
DoseSchema.index({ userId: 1, scheduledAt: -1 });
DoseSchema.index({ userId: 1, status: 1 });
DoseSchema.index({ scheduledAt: 1, status: 1 });
DoseSchema.index({ takenAt: 1 });
DoseSchema.index({ "location.coordinates": "2dsphere" });
DoseSchema.index({ deletedAt: 1 });
DoseSchema.index({ "reminder.sent": 1, "reminder.sentAt": -1 });
DoseSchema.index({ userId: 1, takenAt: -1 });

// ============================
// MIDDLEWARE
// ============================

DoseSchema.pre("save", function(next) {
  const now = new Date();
  
  if (this.takenAt && this.status !== "skipped") {
    if (this.status === "scheduled") {
      this.status = "taken";
    }
  }
  
  if (this.scheduledAt && this.scheduledAt < now && this.status === "scheduled") {
    this.status = "missed";
  }
  
  if (this.amount && !this.unit) {
    this.unit = "mg";
  }
  
  if (this.dosageTaken && this.dosageTaken.amount && !this.dosageTaken.unit) {
    this.dosageTaken.unit = this.unit;
  }
  
  next();
});

DoseSchema.post("save", async function() {
  try {
    const Medication = mongoose.model("Medication");
    const medication = await Medication.findById(this.medicationId);
    if (medication) {
      if (this.status === "taken") {
        medication.adherence.lastTaken = this.takenAt || this.scheduledAt;
      }
      
      if (this.status === "missed") {
        medication.adherence.missedCount = (medication.adherence.missedCount || 0) + 1;
      }
      
      const nextDose = medication.getNextDoseTime?.();
      if (nextDose) {
        medication.adherence.nextDue = nextDose;
      }
      
      await medication.save();
    }
  } catch (error) {
    console.error("Error updating medication adherence:", error);
  }
});

// ============================
// ✅ INSTANCE METHODS - Consistent with Controller
// ============================

// Mark dose as taken (alias for take)
DoseSchema.methods.markTaken = async function(takenAt, response) {
  this.status = "taken";
  this.takenAt = takenAt || new Date();
  
  if (response) {
    if (response.effectiveness !== undefined) {
      this.response.effectiveness = response.effectiveness;
    }
    if (response.sideEffects) {
      this.response.sideEffects = response.sideEffects;
    }
    if (response.notes) {
      this.response.notes = response.notes;
    }
  }
  
  return await this.save();
};

// Mark dose as taken (original method)
DoseSchema.methods.take = async function(takenAt, effectiveness, sideEffects) {
  this.status = "taken";
  this.takenAt = takenAt || new Date();
  
  if (effectiveness) {
    this.response.effectiveness = effectiveness;
  }
  
  if (sideEffects) {
    this.response.sideEffects = sideEffects;
  }
  
  return await this.save();
};

// Mark dose as missed
DoseSchema.methods.markMissed = async function() {
  this.status = "missed";
  return await this.save();
};

// Mark dose as missed (original method)
DoseSchema.methods.miss = async function() {
  this.status = "missed";
  return await this.save();
};

// Mark dose as skipped
DoseSchema.methods.markSkipped = async function(reason) {
  this.status = "skipped";
  this.notes = reason || "Skipped";
  return await this.save();
};

// Mark dose as skipped (original method)
DoseSchema.methods.skip = async function(reason) {
  this.status = "skipped";
  this.notes = reason || "Skipped";
  return await this.save();
};

// Mark dose as delayed
DoseSchema.methods.delay = async function(delayMinutes, reason) {
  this.status = "delayed";
  this.notes = reason || `Delayed by ${delayMinutes} minutes`;
  return await this.save();
};

// Record response
DoseSchema.methods.recordResponse = async function(responseData) {
  if (responseData.effectiveness) {
    this.response.effectiveness = responseData.effectiveness;
  }
  if (responseData.sideEffects) {
    this.response.sideEffects = responseData.sideEffects;
  }
  if (responseData.symptomsBefore) {
    this.response.symptomsBefore = responseData.symptomsBefore;
  }
  if (responseData.symptomsAfter) {
    this.response.symptomsAfter = responseData.symptomsAfter;
  }
  if (responseData.notes) {
    this.response.notes = responseData.notes;
  }
  return await this.save();
};

// Check if dose is due (scheduled within last 30 minutes)
DoseSchema.methods.isDue = function() {
  const now = new Date();
  const scheduled = new Date(this.scheduledAt);
  const diffMinutes = (now - scheduled) / (1000 * 60);
  return this.status === "scheduled" && diffMinutes >= 0 && diffMinutes <= 30;
};

// Check if dose is overdue
DoseSchema.methods.isOverdue = function() {
  const now = new Date();
  const scheduled = new Date(this.scheduledAt);
  const diffMinutes = (now - scheduled) / (1000 * 60);
  return this.status === "scheduled" && diffMinutes > 30;
};

// Get time deviation
DoseSchema.methods.getTimeDeviation = function() {
  if (!this.takenAt) return null;
  const scheduled = new Date(this.scheduledAt);
  const taken = new Date(this.takenAt);
  return (taken - scheduled) / (1000 * 60);
};

// Check if taken on time (within 30 minutes)
DoseSchema.methods.isOnTime = function() {
  const deviation = this.getTimeDeviation();
  if (deviation === null) return false;
  return Math.abs(deviation) <= 30;
};

// Soft delete
DoseSchema.methods.softDelete = async function() {
  this.deletedAt = new Date();
  return await this.save();
};

// Restore
DoseSchema.methods.restore = async function() {
  this.deletedAt = null;
  return await this.save();
};

// ============================
// STATIC METHODS
// ============================

// Get doses for a patient
DoseSchema.statics.getForPatient = function(userId, dateRange) {
  const query = { userId, deletedAt: null };
  
  if (dateRange) {
    if (dateRange.start) {
      query.scheduledAt = { ...query.scheduledAt, $gte: dateRange.start };
    }
    if (dateRange.end) {
      query.scheduledAt = { ...query.scheduledAt, $lte: dateRange.end };
    }
  }
  
  return this.find(query).sort({ scheduledAt: -1 });
};

// Get today's doses
DoseSchema.statics.getTodayDoses = function(userId) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);
  
  return this.getForPatient(userId, { start: startOfDay, end: endOfDay });
};

// Get upcoming doses
DoseSchema.statics.getUpcomingDoses = function(userId, limit = 10) {
  const now = new Date();
  return this.find({
    userId,
    status: "scheduled",
    scheduledAt: { $gte: now },
    deletedAt: null,
  })
    .sort({ scheduledAt: 1 })
    .limit(limit);
};

// Get missed doses
DoseSchema.statics.getMissedDoses = function(userId, dateRange) {
  const query = { userId, status: "missed", deletedAt: null };
  
  if (dateRange) {
    if (dateRange.start) {
      query.scheduledAt = { ...query.scheduledAt, $gte: dateRange.start };
    }
    if (dateRange.end) {
      query.scheduledAt = { ...query.scheduledAt, $lte: dateRange.end };
    }
  }
  
  return this.find(query).sort({ scheduledAt: -1 });
};

// Calculate adherence rate
DoseSchema.statics.calculateAdherence = async function(userId, dateRange) {
  const query = { userId, deletedAt: null };
  
  if (dateRange) {
    if (dateRange.start) {
      query.scheduledAt = { ...query.scheduledAt, $gte: dateRange.start };
    }
    if (dateRange.end) {
      query.scheduledAt = { ...query.scheduledAt, $lte: dateRange.end };
    }
  }
  
  const totalDoses = await this.countDocuments(query);
  const takenDoses = await this.countDocuments({
    ...query,
    status: "taken",
  });
  
  if (totalDoses === 0) return 0;
  return Math.round((takenDoses / totalDoses) * 10000) / 100;
};

// Get adherence by medication
DoseSchema.statics.getAdherenceByMedication = async function(userId, medicationId, dateRange) {
  const query = { userId, medicationId, deletedAt: null };
  
  if (dateRange) {
    if (dateRange.start) {
      query.scheduledAt = { ...query.scheduledAt, $gte: dateRange.start };
    }
    if (dateRange.end) {
      query.scheduledAt = { ...query.scheduledAt, $lte: dateRange.end };
    }
  }
  
  const totalDoses = await this.countDocuments(query);
  const takenDoses = await this.countDocuments({
    ...query,
    status: "taken",
  });
  
  if (totalDoses === 0) return 0;
  return Math.round((takenDoses / totalDoses) * 10000) / 100;
};

// Get doses by status
DoseSchema.statics.getDosesByStatus = async function(userId, status, dateRange) {
  const query = { userId, status, deletedAt: null };
  
  if (dateRange) {
    if (dateRange.start) {
      query.scheduledAt = { ...query.scheduledAt, $gte: dateRange.start };
    }
    if (dateRange.end) {
      query.scheduledAt = { ...query.scheduledAt, $lte: dateRange.end };
    }
  }
  
  return this.find(query).sort({ scheduledAt: -1 });
};

// Get adherence rate with breakdown
DoseSchema.statics.getAdherenceWithBreakdown = async function(userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const query = {
    userId,
    deletedAt: null,
    scheduledAt: { $gte: startDate },
  };
  
  const total = await this.countDocuments(query);
  const taken = await this.countDocuments({ ...query, status: "taken" });
  const missed = await this.countDocuments({ ...query, status: "missed" });
  const skipped = await this.countDocuments({ ...query, status: "skipped" });
  const delayed = await this.countDocuments({ ...query, status: "delayed" });
  
  const weeklyData = [];
  for (let i = 0; i < 4; i++) {
    const weekStart = new Date(startDate);
    weekStart.setDate(weekStart.getDate() + (i * 7));
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);
    
    const weekTotal = await this.countDocuments({
      ...query,
      scheduledAt: { $gte: weekStart, $lt: weekEnd },
    });
    const weekTaken = await this.countDocuments({
      ...query,
      status: "taken",
      scheduledAt: { $gte: weekStart, $lt: weekEnd },
    });
    
    weeklyData.push({
      week: i + 1,
      total: weekTotal,
      taken: weekTaken,
      rate: weekTotal > 0 ? Math.round((weekTaken / weekTotal) * 100) : 0,
    });
  }
  
  return {
    total,
    taken,
    missed,
    skipped,
    delayed,
    adherenceRate: total > 0 ? Math.round((taken / total) * 100) : 0,
    weeklyBreakdown: weeklyData,
    days,
  };
};

// ============================
// VIRTUALS
// ============================

DoseSchema.virtual("timeDeviation").get(function() {
  if (!this.takenAt) return null;
  return this.getTimeDeviation();
});

DoseSchema.virtual("onTime").get(function() {
  return this.isOnTime();
});

DoseSchema.virtual("overdue").get(function() {
  return this.isOverdue();
});

DoseSchema.virtual("due").get(function() {
  return this.isDue();
});

DoseSchema.virtual("timeSinceScheduled").get(function() {
  const now = new Date();
  const scheduled = new Date(this.scheduledAt);
  return (now - scheduled) / (1000 * 60);
});

DoseSchema.virtual("displayName").get(function() {
  return `${this.amount}${this.unit}`;
});

DoseSchema.virtual("statusColor").get(function() {
  const colors = {
    scheduled: "#3B82F6",
    taken: "#22C55E",
    missed: "#EF4444",
    skipped: "#F59E0B",
    delayed: "#8B5CF6",
    partial: "#EC4899",
  };
  return colors[this.status] || "#6B7280";
});

DoseSchema.virtual("statusLabel").get(function() {
  const labels = {
    scheduled: "Scheduled",
    taken: "Taken",
    missed: " Missed",
    skipped: " Skipped",
    delayed: " Delayed",
    partial: " Partial",
  };
  return labels[this.status] || this.status;
});

// ============================
// EXPORT
// ============================
export const Dose = mongoose.model("Dose", DoseSchema);