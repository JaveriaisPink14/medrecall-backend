import mongoose from "mongoose";

const SymptomLogSchema = new mongoose.Schema(
  {
    // ============================
    // USER REFERENCES
    // ============================
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },

    // Who reported/logged the symptom (patient/caregiver)
    reportedById: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // ============================
    // SYMPTOM DETAILS
    // ============================
    symptomName: {
      type: String,
      required: [true, "Symptom name is required"],
      trim: true,
      minlength: [1, "Symptom name is required"],
      maxlength: [200, "Symptom name cannot exceed 200 characters"],
    },

    // Short symptom label (backward compatibility)
    symptom: {
      type: String,
      trim: true,
      maxlength: [200, "symptom too long"],
    },

    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      required: false,
      default: "medium",
    },

    // Numeric intensity (1-10)
    intensity: {
      type: Number,
      required: false,
      min: [0, "intensity must be >= 0"],
      max: [10, "intensity must be <= 10"],
    },

    // Free text notes
    freeTextNotes: {
      type: String,
      trim: true,
      maxlength: [2000, "notes too long"],
      default: "",
    },

    // Backward compatibility
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, "notes too long"],
      default: "",
    },

    // ============================
    // TAGS
    // ============================
    tags: [{
      type: String,
      trim: true,
      maxlength: [50, "Tag cannot exceed 50 characters"],
    }],

    // ============================
    // BODY LOCATION
    // ============================
    bodyLocation: {
      type: String,
      enum: [
        "head", "neck", "chest", "abdomen", "back",
        "arm-left", "arm-right", "leg-left", "leg-right",
        "joints", "muscles", "skin", "systemic", "other"
      ],
      default: "other",
    },

    // ============================
    // DURATION (in minutes)
    // ============================
    duration: {
      type: Number,
      min: 0,
      default: null,
    },

    // ============================
    // LIFESTYLE FACTORS
    // ============================
    lifestyleFactors: {
      sleepHours: {
        type: Number,
        min: 0,
        max: 24,
        default: null,
      },
      sleepQuality: {
        type: Number,
        min: 1,
        max: 10,
        default: null,
      },
      dietNotes: {
        type: String,
        trim: true,
        maxlength: [500, "Diet notes cannot exceed 500 characters"],
      },
      exercise: {
        type: Number,
        min: 0,
        max: 1440,
        default: null,
      },
      stressLevel: {
        type: Number,
        min: 1,
        max: 10,
        default: null,
      },
      waterIntake: {
        type: Number,
        min: 0,
        default: null,
      },
      mood: {
        type: Number,
        min: 1,
        max: 10,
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
      },
      placeName: {
        type: String,
        trim: true,
        maxlength: [200, "Place name cannot exceed 200 characters"],
      },
    },

    // ============================
    // MEDICATION EFFECTIVENESS
    // ============================
    medicationEffectiveness: {
      type: Number,
      min: 1,
      max: 10,
      default: null,
    },

    // ============================
    // TIMESTAMPS
    // ============================
    symptomOnsetAt: {
      type: Date,
      default: null,
    },

    loggedAt: {
      type: Date,
      required: false,
      default: () => new Date(),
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
SymptomLogSchema.index({ userId: 1, loggedAt: -1 });
SymptomLogSchema.index({ userId: 1, severity: 1 });
SymptomLogSchema.index({ symptomName: 1 });
SymptomLogSchema.index({ tags: 1 });
SymptomLogSchema.index({ deletedAt: 1 });
SymptomLogSchema.index({ "lifestyleFactors.sleepHours": 1 });
SymptomLogSchema.index({ "lifestyleFactors.stressLevel": 1 });

// ============================
// VIRTUALS
// ============================

// Severity label based on intensity
SymptomLogSchema.virtual("severityLabel").get(function() {
  if (this.intensity <= 3) return "Mild";
  if (this.intensity <= 6) return "Moderate";
  if (this.intensity <= 8) return "Severe";
  return "Very Severe";
});

// Check if symptom is recent (within 7 days)
SymptomLogSchema.virtual("isRecent").get(function() {
  const now = new Date();
  const diff = (now - this.loggedAt) / (1000 * 60 * 60 * 24);
  return diff <= 7;
});

// Display name
SymptomLogSchema.virtual("displayName").get(function() {
  return this.symptomName || this.symptom || "Unknown Symptom";
});

// ============================
// STATIC METHODS
// ============================

// Get user symptoms
SymptomLogSchema.statics.getUserSymptoms = async function(userId, limit = 50) {
  return this.find({
    userId,
    isActive: true,
    deletedAt: null,
  })
    .sort({ loggedAt: -1 })
    .limit(limit);
};

// Get symptoms by date range
SymptomLogSchema.statics.getSymptomsByDateRange = async function(userId, startDate, endDate) {
  return this.find({
    userId,
    isActive: true,
    deletedAt: null,
    loggedAt: { $gte: startDate, $lte: endDate },
  })
    .sort({ loggedAt: -1 });
};

// Get symptom analytics
SymptomLogSchema.statics.getSymptomAnalytics = async function(userId) {
  const symptoms = await this.find({
    userId,
    isActive: true,
    deletedAt: null,
  });

  if (symptoms.length === 0) {
    return {
      total: 0,
      averageIntensity: 0,
      mostFrequentSymptom: null,
      uniqueSymptoms: 0,
    };
  }

  // Most frequent symptom
  const symptomCounts = {};
  symptoms.forEach(s => {
    const name = s.symptomName || s.symptom || "Unknown";
    symptomCounts[name] = (symptomCounts[name] || 0) + 1;
  });

  let mostFrequent = null;
  let maxCount = 0;
  for (const [name, count] of Object.entries(symptomCounts)) {
    if (count > maxCount) {
      maxCount = count;
      mostFrequent = name;
    }
  }

  // Average intensity
  const avgIntensity = symptoms
    .filter(s => s.intensity !== null && s.intensity !== undefined)
    .reduce((sum, s) => sum + s.intensity, 0) / (symptoms.filter(s => s.intensity !== null && s.intensity !== undefined).length || 1);

  return {
    total: symptoms.length,
    averageIntensity: Math.round(avgIntensity * 10) / 10,
    mostFrequentSymptom: mostFrequent,
    mostFrequentCount: maxCount,
    uniqueSymptoms: Object.keys(symptomCounts).length,
  };
};

// ============================
// EXPORT
// ============================
export const SymptomLog = mongoose.model("SymptomLog", SymptomLogSchema);