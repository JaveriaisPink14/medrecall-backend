import mongoose from "mongoose";

const MedicationSchema = new mongoose.Schema(
  {
    // ============================
    // USER REFERENCE
    // ============================
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
      validate: {
        validator: (v) => mongoose.Types.ObjectId.isValid(v),
        message: "userId must be a valid ObjectId",
      },
    },

    // Prescribed/managed by a caregiver or doctor
    prescribedById: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
      default: null,
      validate: {
        validator: (v) => v === null || mongoose.Types.ObjectId.isValid(v),
        message: "prescribedById must be a valid ObjectId or null",
      },
    },

    // ============================
    // MEDICATION BASIC INFO
    // ============================
    name: {
      type: String,
      required: [true, "Medication name is required"],
      trim: true,
      minlength: [1, "Medication name is required"],
      maxlength: [200, "Medication name cannot exceed 200 characters"],
    },
    genericName: {
      type: String,
      trim: true,
      maxlength: [200, "Generic name cannot exceed 200 characters"],
    },
    brandName: {
      type: String,
      trim: true,
      maxlength: [200, "Brand name cannot exceed 200 characters"],
    },

    // ============================
    // MEDICATION CLASSIFICATION
    // ============================
    type: {
      type: String,
      enum: ["prescription", "over-the-counter", "supplement", "vitamin", "herbal", "other"],
      required: [true, "Medication type is required"],
      default: "prescription",
    },
    category: {
      type: String,
      enum: [
        "analgesic", "antibiotic", "antidepressant", "antihistamine",
        "anti-inflammatory", "blood-pressure", "cholesterol", "diabetic",
        "hormonal", "immunosuppressant", "neurological", "respiratory",
        "cardiovascular", "gastrointestinal", "dermatological", "other"
      ],
      required: [true, "Medication category is required"],
      default: "other",
    },

    // ============================
    // DOSAGE INFORMATION
    // ============================
    dosage: {
      amount: {
        type: Number,
        required: [true, "Dosage amount is required"],
        min: [0, "Dosage amount cannot be negative"],
      },
      unit: {
        type: String,
        enum: ["mg", "mcg", "g", "kg", "mL", "L", "IU", "tablet", "capsule", "drop", "patch", "inhalation", "spray", "suppository", "other"],
        required: [true, "Dosage unit is required"],
        default: "mg",
      },
      instructions: {
        type: String,
        trim: true,
        maxlength: [500, "Instructions cannot exceed 500 characters"],
      },
    },

    // ============================
    // SCHEDULE INFORMATION
    // ============================
    schedule: {
      times: [{
        type: String,
        validate: {
          validator: (v) => /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v),
          message: "Please use HH:MM 24-hour format",
        },
      }],
      daysOfWeek: [{
        type: Number,
        min: 0,
        max: 6,
        validate: {
          validator: (v) => Number.isInteger(v) && v >= 0 && v <= 6,
          message: "Day of week must be between 0 (Sunday) and 6 (Saturday)",
        },
      }],
      startDate: {
        type: Date,
        required: [true, "Start date is required"],
        validate: {
          validator: (v) => v <= new Date(),
          message: "Start date cannot be in the future",
        },
      },
      endDate: {
        type: Date,
        validate: {
          validator: function(v) {
            return !v || v >= this.schedule.startDate;
          },
          message: "End date must be after start date",
        },
      },
      frequency: {
        type: String,
        enum: [
          "once-daily", "twice-daily", "three-times-daily", "four-times-daily",
          "every-other-day", "weekly", "bi-weekly", "monthly", "quarterly",
          "as-needed", "custom"
        ],
        required: [true, "Frequency is required"],
        default: "once-daily",
      },
      asNeededInstructions: {
        type: String,
        trim: true,
        maxlength: [500, "As-needed instructions cannot exceed 500 characters"],
      },
      customFrequency: {
        interval: {
          type: Number,
          min: 1,
        },
        unit: {
          type: String,
          enum: ["minutes", "hours", "days", "weeks", "months"],
        },
      },
    },

    // ============================
    // QUANTITY AND PHARMACY
    // ============================
    quantity: {
      total: {
        type: Number,
        required: [true, "Total quantity is required"],
        min: [0, "Total quantity cannot be negative"],
        default: 0,
      },
      unit: {
        type: String,
        enum: ["tablets", "capsules", "mL", "patches", "inhalers", "vials", "bottles", "packs", "other"],
        required: [true, "Quantity unit is required"],
        default: "tablets",
      },
      refillsRemaining: {
        type: Number,
        min: 0,
        default: 0,
      },
      refillLimit: {
        type: Number,
        min: 0,
        default: 0,
      },
      pharmacy: {
        name: {
          type: String,
          trim: true,
          maxlength: [200, "Pharmacy name cannot exceed 200 characters"],
        },
        phone: {
          type: String,
          trim: true,
          validate: {
            validator: (v) => v == null || v.length === 0 || v.replace(/\D/g, "").length >= 10,
            message: "Pharmacy phone must contain at least 10 digits",
          },
        },
        address: {
          type: String,
          trim: true,
          maxlength: [500, "Pharmacy address cannot exceed 500 characters"],
        },
        prescriptionNumber: {
          type: String,
          trim: true,
        },
      },
    },

    // ============================
    // SIDE EFFECTS TRACKING
    // ============================
    sideEffects: [{
      name: {
        type: String,
        required: true,
        trim: true,
        maxlength: [200, "Side effect name cannot exceed 200 characters"],
      },
      severity: {
        type: String,
        enum: ["mild", "moderate", "severe"],
        default: "mild",
      },
      experienced: {
        type: Boolean,
        default: false,
      },
      firstExperienced: {
        type: Date,
      },
      lastExperienced: {
        type: Date,
      },
      notes: {
        type: String,
        trim: true,
        maxlength: [500, "Notes cannot exceed 500 characters"],
      },
    }],

    // ============================
    // PRESCRIPTION DETAILS
    // ============================
    prescribedBy: {
      doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        validate: {
          validator: (v) => v === null || mongoose.Types.ObjectId.isValid(v),
          message: "doctorId must be a valid ObjectId or null",
        },
      },
      doctorName: {
        type: String,
        trim: true,
        maxlength: [100, "Doctor name cannot exceed 100 characters"],
      },
      date: {
        type: Date,
        validate: {
          validator: (v) => !v || v <= new Date(),
          message: "Prescription date cannot be in the future",
        },
      },
      specialty: {
        type: String,
        trim: true,
        maxlength: [100, "Specialty cannot exceed 100 characters"],
      },
      clinic: {
        type: String,
        trim: true,
        maxlength: [200, "Clinic name cannot exceed 200 characters"],
      },
      notes: {
        type: String,
        trim: true,
        maxlength: [500, "Doctor notes cannot exceed 500 characters"],
      },
    },

    // ============================
    // WARNINGS AND PRECAUTIONS
    // ============================
    warnings: [{
      type: String,
      trim: true,
      maxlength: [500, "Warning cannot exceed 500 characters"],
    }],
    precautions: [{
      type: String,
      trim: true,
      maxlength: [500, "Precaution cannot exceed 500 characters"],
    }],

    // ============================
    // DRUG INTERACTIONS
    // ============================
    interactions: [{
      withMedication: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Medication",
        validate: {
          validator: (v) => mongoose.Types.ObjectId.isValid(v),
          message: "withMedication must be a valid ObjectId",
        },
      },
      severity: {
        type: String,
        enum: ["minor", "moderate", "major", "contraindicated"],
        required: true,
        default: "moderate",
      },
      description: {
        type: String,
        required: true,
        trim: true,
        maxlength: [1000, "Description cannot exceed 1000 characters"],
      },
      action: {
        type: String,
        trim: true,
        maxlength: [500, "Action cannot exceed 500 characters"],
      },
    }],

    // ============================
    // DIETARY INSTRUCTIONS
    // ============================
    dietaryInstructions: {
      withFood: {
        type: String,
        enum: ["with-food", "without-food", "either", "empty-stomach"],
        default: "either",
      },
      avoidFoods: [{
        type: String,
        trim: true,
        maxlength: [100, "Food name cannot exceed 100 characters"],
      }],
      notes: {
        type: String,
        trim: true,
        maxlength: [500, "Dietary notes cannot exceed 500 characters"],
      },
    },

    // ============================
    // ADDITIONAL NOTES
    // ============================
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
    },

    // ============================
    // STATUS
    // ============================
    status: {
      type: String,
      enum: ["active", "paused", "completed", "cancelled", "discontinued", "on-hold"],
      default: "active",
      required: true,
    },
    active: {
      type: Boolean,
      default: true,
    },

    // ============================
    // COMPLIANCE TRACKING
    // ============================
    adherence: {
      lastTaken: {
        type: Date,
      },
      nextDue: {
        type: Date,
      },
      missedCount: {
        type: Number,
        default: 0,
      },
      adherenceRate: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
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
MedicationSchema.index({ userId: 1, name: 1 });
MedicationSchema.index({ userId: 1, status: 1 });
MedicationSchema.index({ userId: 1, active: 1 });
MedicationSchema.index({ "schedule.startDate": 1, "schedule.endDate": 1 });
MedicationSchema.index({ "prescribedBy.doctorId": 1 });
MedicationSchema.index({ category: 1 });
MedicationSchema.index({ type: 1 });
MedicationSchema.index({ deletedAt: 1 });
MedicationSchema.index({ "adherence.nextDue": 1 });
MedicationSchema.index({ "interactions.withMedication": 1 });

// ============================
// MIDDLEWARE
// ============================

// Ensure schedule times and days are unique
MedicationSchema.pre("save", function(next) {
  if (this.schedule && this.schedule.times) {
    this.schedule.times = [...new Set(this.schedule.times)];
  }
  
  if (this.schedule && this.schedule.daysOfWeek) {
    this.schedule.daysOfWeek = [...new Set(this.schedule.daysOfWeek)];
  }
  
  next();
});

// ============================
// INSTANCE METHODS
// ============================

// Check if medication is currently active
MedicationSchema.methods.checkIsActive = function() {
  const now = new Date();
  if (this.status !== "active") return false;
  if (this.deletedAt) return false;
  if (!this.active) return false;
  if (this.schedule.endDate && this.schedule.endDate < now) return false;
  if (this.schedule.startDate && this.schedule.startDate > now) return false;
  return true;
};

// Get next scheduled dose time
MedicationSchema.methods.getNextDoseTime = function() {
  if (!this.checkIsActive()) return null;
  
  const now = new Date();
  const times = this.schedule.times || [];
  const daysOfWeek = this.schedule.daysOfWeek || [0, 1, 2, 3, 4, 5, 6];
  
  for (const time of times) {
    const [hours, minutes] = time.split(":").map(Number);
    const doseTime = new Date(now);
    doseTime.setHours(hours, minutes, 0, 0);
    
    if (doseTime > now) {
      if (daysOfWeek.includes(now.getDay())) {
        return doseTime;
      }
    }
  }
  
  let nextDay = new Date(now);
  nextDay.setDate(nextDay.getDate() + 1);
  nextDay.setHours(0, 0, 0, 0);
  
  for (let i = 0; i < 7; i++) {
    const checkDay = new Date(nextDay);
    checkDay.setDate(checkDay.getDate() + i);
    
    if (daysOfWeek.includes(checkDay.getDay())) {
      const firstTime = times[0] || "08:00";
      const [hours, minutes] = firstTime.split(":").map(Number);
      checkDay.setHours(hours, minutes, 0, 0);
      return checkDay;
    }
  }
  
  return null;
};

// Calculate adherence rate
MedicationSchema.methods.calculateAdherence = function(totalDoses, takenDoses) {
  if (!totalDoses || totalDoses === 0) return 0;
  const rate = (takenDoses / totalDoses) * 100;
  this.adherence.adherenceRate = Math.round(rate * 100) / 100;
  return this.adherence.adherenceRate;
};

// Add a side effect
MedicationSchema.methods.addSideEffect = async function(name, severity, notes) {
  this.sideEffects.push({
    name,
    severity: severity || "mild",
    experienced: true,
    firstExperienced: new Date(),
    lastExperienced: new Date(),
    notes,
  });
  return await this.save();
};

// Report side effect experience
MedicationSchema.methods.reportSideEffect = async function(sideEffectName) {
  const sideEffect = this.sideEffects.find(se => se.name === sideEffectName);
  if (sideEffect) {
    sideEffect.experienced = true;
    sideEffect.lastExperienced = new Date();
    if (!sideEffect.firstExperienced) {
      sideEffect.firstExperienced = new Date();
    }
    return await this.save();
  }
  return null;
};

// Check if medication is due for refill
MedicationSchema.methods.isDueForRefill = function() {
  if (this.quantity.total <= 0) return true;
  if (this.quantity.refillsRemaining > 0) {
    const dailyDoses = this.schedule.times ? this.schedule.times.length : 1;
    const daysSupply = this.quantity.total / dailyDoses;
    return daysSupply < 7;
  }
  return false;
};

// Soft delete
MedicationSchema.methods.softDelete = async function() {
  this.deletedAt = new Date();
  this.status = "cancelled";
  this.active = false;
  return await this.save();
};

// Restore soft deleted medication
MedicationSchema.methods.restore = async function() {
  this.deletedAt = null;
  this.status = "active";
  this.active = true;
  return await this.save();
};

// ============================
// STATIC METHODS
// ============================

// Find active medications for a patient
MedicationSchema.statics.findActiveForPatient = function(userId) {
  return this.find({
    userId,
    status: "active",
    active: true,
    deletedAt: null,
    "schedule.endDate": { $gte: new Date() },
  });
};

// Find medications due for refill
MedicationSchema.statics.findDueForRefill = function() {
  return this.find({
    status: "active",
    active: true,
    deletedAt: null,
    "quantity.total": { $lt: 7 },
  });
};

// Find medications by category
MedicationSchema.statics.findByCategory = function(userId, category) {
  return this.find({
    userId,
    category,
    status: "active",
    active: true,
    deletedAt: null,
  });
};

// Find medications by type
MedicationSchema.statics.findByType = function(userId, type) {
  return this.find({
    userId,
    type,
    status: "active",
    active: true,
    deletedAt: null,
  });
};

// Search medications by name
MedicationSchema.statics.searchByName = function(userId, query) {
  return this.find({
    userId,
    $or: [
      { name: { $regex: query, $options: "i" } },
      { genericName: { $regex: query, $options: "i" } },
      { brandName: { $regex: query, $options: "i" } },
    ],
    deletedAt: null,
  });
};

// Get medication history for a patient
MedicationSchema.statics.getHistory = function(userId) {
  return this.find({
    userId,
    deletedAt: null,
  }).sort({ createdAt: -1 });
};

// ============================
// VIRTUALS
// ============================

// Full medication name (brand + generic)
MedicationSchema.virtual("fullName").get(function() {
  if (this.brandName && this.genericName) {
    return `${this.brandName} (${this.genericName})`;
  }
  return this.name;
});

// Display name
MedicationSchema.virtual("displayName").get(function() {
  return this.brandName || this.name;
});

// Days supply remaining
MedicationSchema.virtual("daysSupply").get(function() {
  if (!this.quantity.total || !this.schedule.times) return 0;
  const dailyDoses = this.schedule.times.length;
  return Math.floor(this.quantity.total / dailyDoses);
});

// Is medication expired
MedicationSchema.virtual("isExpired").get(function() {
  if (!this.schedule.endDate) return false;
  return new Date() > this.schedule.endDate;
});

// Combined active status
MedicationSchema.virtual("isActive").get(function() {
  if (this.deletedAt) return false;
  if (!this.active) return false;
  if (this.status !== "active") return false;
  if (this.schedule.endDate && this.schedule.endDate < new Date()) return false;
  return true;
});

// ============================
// EXPORT
// ============================
export const Medication = mongoose.model("Medication", MedicationSchema);