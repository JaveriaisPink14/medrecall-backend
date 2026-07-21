import mongoose from "mongoose";

const TriggerSimulationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  
  // What the user wants to test
  hypothesis: {
    type: String,
    required: true,
    trim: true,
    maxlength: [500, "Hypothesis cannot exceed 500 characters"],
  },
  
  // Parameters being tested
  parameters: {
    type: {
      type: String,
      enum: ["medication-timing", "medication-dose", "lifestyle-change", "food-elimination"],
      required: true,
    },
    medicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Medication",
    },
    medicationName: {
      type: String,
      trim: true,
    },
    currentTiming: {
      type: String, // "08:00"
    },
    proposedTiming: {
      type: String, // "06:00"
    },
    currentDose: {
      type: Number,
    },
    proposedDose: {
      type: Number,
    },
    lifestyleFactor: {
      type: String,
      enum: ["sleep", "stress", "exercise", "diet", "caffeine", "alcohol"],
    },
    currentValue: {
      type: String,
    },
    proposedValue: {
      type: String,
    },
  },
  
  // Symptoms being tracked
  targetSymptoms: [{
    name: {
      type: String,
      required: true,
    },
    currentSeverity: {
      type: Number,
      min: 0,
      max: 10,
    },
    predictedSeverity: {
      type: Number,
      min: 0,
      max: 10,
    },
    improvement: {
      type: Number,
      min: -100,
      max: 100,
    },
  }],
  
  // Analysis results
  analysis: {
    dataPoints: {
      type: Number,
      default: 0,
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100,
    },
    recommendation: {
      type: String,
      trim: true,
    },
    riskLevel: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    caveats: [{
      type: String,
      trim: true,
    }],
  },
  
  // Prediction status
  status: {
    type: String,
    enum: ["pending", "analyzing", "completed", "failed"],
    default: "pending",
  },
  
  // User feedback
  feedback: {
    helpful: {
      type: Boolean,
      default: null,
    },
    comments: {
      type: String,
      trim: true,
    },
    applied: {
      type: Boolean,
      default: false,
    },
  },
  
  isActive: {
    type: Boolean,
    default: true,
  },
  
}, {
  timestamps: true,
});

// Indexes
TriggerSimulationSchema.index({ userId: 1, createdAt: -1 });
TriggerSimulationSchema.index({ userId: 1, status: 1 });
TriggerSimulationSchema.index({ "parameters.medicationId": 1 });

export const TriggerSimulation = mongoose.model("TriggerSimulation", TriggerSimulationSchema);