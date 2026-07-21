import mongoose from "mongoose";

const LabResultSchema = new mongoose.Schema(
  {
    // ============================
    // USER REFERENCE
    // ============================
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },

    // ============================
    // TEST DETAILS
    // ============================
    testName: {
      type: String,
      required: [true, "Test name is required"],
      trim: true,
      maxlength: [200, "Test name cannot exceed 200 characters"],
    },

    value: {
      type: Number,
      required: [true, "Test value is required"],
    },

    unit: {
      type: String,
      required: [true, "Unit is required"],
      trim: true,
      maxlength: [50, "Unit cannot exceed 50 characters"],
      enum: {
        values: [
          "mg/dL", "mmol/L", "µg/dL", "ng/mL", "pg/mL",
          "g/dL", "g/L", "mg/L", "IU/L", "U/L",
          "mL/min", "mmHg", "cm", "kg", "kg/m²",
          "%", "ratio", "cells/µL", "x10³/µL", "x10⁶/µL",
          "fl", "pg", "g", "L", "mEq/L", "mcg/mL",
          "ng/dL", "U/mL", "mIU/L", "µIU/mL",
          "mg/g", "g/mol", "µmol/L", "nm", "m",
          "mL", "dL", "µL", "nmol/L", "pmol/L"
        ],
        message: "Please provide a valid unit",
      },
    },

    // ============================
    // REFERENCE RANGE
    // ============================
    referenceRange: {
      min: {
        type: Number,
        required: [true, "Minimum reference range is required"],
      },
      max: {
        type: Number,
        required: [true, "Maximum reference range is required"],
      },
      customText: {
        type: String,
        trim: true,
        maxlength: [200, "Custom reference text cannot exceed 200 characters"],
      },
    },

    // ============================
    // CATEGORY & STATUS
    // ============================
    category: {
      type: String,
      enum: [
        "blood", "urine", "hormone", "lipid", "liver",
        "kidney", "thyroid", "cardiac", "inflammation",
        "nutrition", "infection", "genetic", "other"
      ],
      default: "other",
    },

    status: {
      type: String,
      enum: ["normal", "high", "low", "critical"],
      default: "normal",
    },

    // ============================
    // DATE
    // ============================
    testDate: {
      type: Date,
      required: [true, "Test date is required"],
      default: Date.now,
      validate: {
        validator: function(v) {
          return v <= new Date();
        },
        message: "Test date cannot be in the future",
      },
    },

    // ============================
    // ADDITIONAL INFO
    // ============================
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
    },

    // ============================
    // LAB INFO
    // ============================
    labName: {
      type: String,
      trim: true,
      maxlength: [200, "Lab name cannot exceed 200 characters"],
    },
    labAddress: {
      type: String,
      trim: true,
      maxlength: [500, "Lab address cannot exceed 500 characters"],
    },
    labPhone: {
      type: String,
      trim: true,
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
LabResultSchema.index({ userId: 1, testDate: -1 });
LabResultSchema.index({ userId: 1, category: 1 });
LabResultSchema.index({ userId: 1, status: 1 });
LabResultSchema.index({ testName: 1 });
LabResultSchema.index({ deletedAt: 1 });

// ============================
// MIDDLEWARE
// ============================

// Auto-calculate status before save
LabResultSchema.pre("save", function(next) {
  if (this.referenceRange) {
    const { min, max } = this.referenceRange;
    
    if (this.value < min) {
      this.status = "low";
    } else if (this.value > max) {
      this.status = "high";
    } else {
      this.status = "normal";
    }
    
    // Critical values (very high or very low)
    const criticalThreshold = (max - min) * 0.5;
    if (this.value > max + criticalThreshold) {
      this.status = "critical";
    } else if (this.value < min - criticalThreshold) {
      this.status = "critical";
    }
  }
  next();
});

// ============================
// VIRTUALS
// ============================
LabResultSchema.virtual("statusColor").get(function() {
  const colors = {
    normal: "#22C55E",   // Green
    high: "#EF4444",     // Red
    low: "#F59E0B",      // Yellow
    critical: "#DC2626", // Dark Red
  };
  return colors[this.status] || "#6B7280";
});

LabResultSchema.virtual("isAbnormal").get(function() {
  return this.status !== "normal";
});

LabResultSchema.virtual("isCritical").get(function() {
  return this.status === "critical";
});

LabResultSchema.virtual("referenceRangeText").get(function() {
  if (this.referenceRange.customText) {
    return this.referenceRange.customText;
  }
  const { min, max } = this.referenceRange;
  return `${min} - ${max} ${this.unit}`;
});

// ============================
// INSTANCE METHODS
// ============================
LabResultSchema.methods.updateStatus = function() {
  if (this.referenceRange) {
    const { min, max } = this.referenceRange;
    
    if (this.value < min) {
      this.status = "low";
    } else if (this.value > max) {
      this.status = "high";
    } else {
      this.status = "normal";
    }
  }
  return this;
};

// ============================
// STATIC METHODS
// ============================
LabResultSchema.statics.getUserResults = async function(userId, limit = 50) {
  return this.find({
    userId,
    isActive: true,
    deletedAt: null,
  })
    .sort({ testDate: -1 })
    .limit(limit);
};

LabResultSchema.statics.getAbnormalResults = async function(userId) {
  return this.find({
    userId,
    isActive: true,
    deletedAt: null,
    status: { $ne: "normal" },
  })
    .sort({ testDate: -1 });
};

LabResultSchema.statics.getStatusStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { userId, isActive: true, deletedAt: null } },
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);
  
  const result = {
    normal: 0,
    high: 0,
    low: 0,
    critical: 0,
    total: 0,
  };
  
  stats.forEach(s => {
    result[s._id] = s.count;
    result.total += s.count;
  });
  
  return result;
};

// ============================
// EXPORT
// ============================
export const LabResult = mongoose.model("LabResult", LabResultSchema);