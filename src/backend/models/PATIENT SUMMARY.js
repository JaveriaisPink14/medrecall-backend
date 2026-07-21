import mongoose from "mongoose";

// ============================
// 7. PATIENT SUMMARY SCHEMA
// ============================
const patientSummarySchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "Patient ID is required"],
    validate: {
      validator: (v) => mongoose.Types.ObjectId.isValid(v),
      message: "patientId must be a valid ObjectId",
    },
  },
  generatedAt: {
    type: Date,
    default: Date.now,
  },
  generatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
    validate: {
      validator: (v) => v === null || mongoose.Types.ObjectId.isValid(v),
      message: "generatedBy must be a valid ObjectId or null",
    },
  },
  dateRange: {
    start: { 
      type: Date, 
      required: [true, "Start date is required"],
      validate: {
        validator: function(v) {
          return v <= new Date();
        },
        message: "Start date cannot be in the future",
      },
    },
    end: { 
      type: Date, 
      required: [true, "End date is required"],
      validate: {
        validator: function(v) {
          if (this.dateRange && this.dateRange.start && v < this.dateRange.start) {
            return false;
          }
          return v <= new Date();
        },
        message: "End date must be after start date and cannot be in the future",
      },
    },
  },
  summaryData: {
    // Symptom Summary
    symptomSummary: {
      mostFrequent: [{
        symptom: { 
          type: String,
          trim: true,
        },
        count: { 
          type: Number, 
          min: 0 
        },
        averageSeverity: { 
          type: Number, 
          min: 0, 
          max: 10 
        },
        trend: { 
          type: String, 
          enum: ["improving", "worsening", "stable", "variable"] 
        },
        percentageChange: {
          type: Number,
          min: -100,
          max: 100,
        },
      }],
      severityTrends: {
        type: mongoose.Schema.Types.Mixed, // Flexible structure for trends
        default: {},
      },
      correlations: [{
        factors: [{
          type: String,
        }],
        strength: { 
          type: Number, 
          min: -1, 
          max: 1 
        },
        description: { 
          type: String,
          trim: true,
          maxlength: [500, "Description cannot exceed 500 characters"],
        },
        confidence: {
          type: Number,
          min: 0,
          max: 100,
        },
        sampleSize: {
          type: Number,
          min: 0,
        },
      }],
      totalSymptoms: { type: Number, min: 0 },
      averageSeverity: { type: Number, min: 0, max: 10 },
      worstSeverity: { type: Number, min: 0, max: 10 },
      bestSeverity: { type: Number, min: 0, max: 10 },
    },
    
    // Medication Summary
    medicationSummary: {
      adherenceRate: { 
        type: Number, 
        min: 0, 
        max: 100 
      },
      missedDoses: { 
        type: Number, 
        min: 0 
      },
      totalDoses: { 
        type: Number, 
        min: 0 
      },
      onTimeDoses: { 
        type: Number, 
        min: 0 
      },
      lateDoses: { 
        type: Number, 
        min: 0 
      },
      sideEffects: [{
        name: { 
          type: String,
          trim: true,
        },
        count: { 
          type: Number, 
          min: 0 
        },
        severity: { 
          type: Number, 
          min: 0, 
          max: 10 
        },
        frequency: {
          type: String,
          enum: ["rare", "occasional", "frequent", "very-frequent"],
        },
      }],
      medicationEffectiveness: [{
        medicationId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Medication",
        },
        medicationName: { type: String },
        averageEffectiveness: { type: Number, min: 0, max: 10 },
        responseTrend: { 
          type: String, 
          enum: ["improving", "stable", "worsening"] 
        },
      }],
      refillStatus: [{
        medicationId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Medication",
        },
        medicationName: { type: String },
        daysSupplyRemaining: { type: Number, min: 0 },
        refillsRemaining: { type: Number, min: 0 },
        needsRefill: { type: Boolean, default: false },
      }],
    },
    
    // Lifestyle Insights
    lifestyleInsights: {
      sleepImpact: { 
        type: String,
        trim: true,
        maxlength: [500, "Sleep impact description cannot exceed 500 characters"],
      },
      stressImpact: { 
        type: String,
        trim: true,
        maxlength: [500, "Stress impact description cannot exceed 500 characters"],
      },
      dietImpact: { 
        type: String,
        trim: true,
        maxlength: [500, "Diet impact description cannot exceed 500 characters"],
      },
      exerciseImpact: { 
        type: String,
        trim: true,
        maxlength: [500, "Exercise impact description cannot exceed 500 characters"],
      },
      moodImpact: { 
        type: String,
        trim: true,
        maxlength: [500, "Mood impact description cannot exceed 500 characters"],
      },
      correlations: [{
        factors: [String],
        description: { type: String },
        strength: { type: Number, min: -1, max: 1 },
      }],
    },
    
    // Key Findings
    keyFindings: [{
      type: {
        type: String,
        enum: ["info", "warning", "critical", "improvement"],
        required: true,
      },
      description: { 
        type: String, 
        required: true,
        trim: true,
        maxlength: [1000, "Description cannot exceed 1000 characters"],
      },
      severity: { 
        type: String, 
        enum: ["info", "warning", "critical"],
        default: "info",
      },
      category: {
        type: String,
        enum: ["symptom", "medication", "lifestyle", "general"],
        default: "general",
      },
      evidence: {
        type: String,
        trim: true,
        maxlength: [500, "Evidence cannot exceed 500 characters"],
      },
      recommendation: {
        type: String,
        trim: true,
        maxlength: [500, "Recommendation cannot exceed 500 characters"],
      },
    }],
    
    // Medication Interactions
    medicationInteractions: [{
      medications: [{
        type: String,
        trim: true,
      }],
      severity: { 
        type: String, 
        enum: ["minor", "moderate", "major", "contraindicated"],
        required: true,
      },
      description: { 
        type: String,
        required: true,
        trim: true,
        maxlength: [500, "Description cannot exceed 500 characters"],
      },
      action: {
        type: String,
        trim: true,
        maxlength: [500, "Action cannot exceed 500 characters"],
      },
    }],
    
    // Aggregated Stats
    aggregatedStats: {
      totalSymptoms: { type: Number, min: 0 },
      totalMedications: { type: Number, min: 0 },
      totalCaregivers: { type: Number, min: 0 },
      totalDoctorVisits: { type: Number, min: 0 },
      emergencyEvents: { type: Number, min: 0 },
      hospitalizations: { type: Number, min: 0 },
    },
    
    // Timeline Data (for visualizations)
    timelineData: {
      symptomTimeline: [{
        date: { type: Date },
        symptoms: [{
          name: { type: String },
          severity: { type: Number },
        }],
      }],
      medicationTimeline: [{
        date: { type: Date },
        taken: { type: Number },
        missed: { type: Number },
      }],
      moodTimeline: [{
        date: { type: Date },
        mood: { type: Number, min: 1, max: 10 },
      }],
    },
  },
  
  // Summary metadata
  format: {
    type: String,
    enum: ["clinical", "patient-friendly", "doctor-summary", "technical"],
    default: "doctor-summary",
  },
  version: {
    type: String,
    default: "1.0",
  },
  isArchived: {
    type: Boolean,
    default: false,
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [50, "Tag cannot exceed 50 characters"],
  }],
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, "Notes cannot exceed 1000 characters"],
  },
  deletedAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ============================
// INDEXES
// ============================
patientSummarySchema.index({ patientId: 1, generatedAt: -1 });
patientSummarySchema.index({ patientId: 1, "dateRange.start": 1, "dateRange.end": 1 });
patientSummarySchema.index({ patientId: 1, isArchived: 1 });
patientSummarySchema.index({ "format": 1 });
patientSummarySchema.index({ deletedAt: 1 });
patientSummarySchema.index({ generatedBy: 1 });

// ============================
// MIDDLEWARE
// ============================

// Set dateRange end if not provided
patientSummarySchema.pre("save", function(next) {
  if (!this.dateRange.end) {
    this.dateRange.end = new Date();
  }
  next();
});

// Clean up tags
patientSummarySchema.pre("save", function(next) {
  if (this.tags && this.tags.length > 0) {
    this.tags = [...new Set(this.tags)];
    this.tags = this.tags.filter(tag => tag.trim().length > 0);
  }
  next();
});

// ============================
// INSTANCE METHODS
// ============================

// Archive summary
patientSummarySchema.methods.archive = async function() {
  this.isArchived = true;
  return await this.save();
};

// Unarchive summary
patientSummarySchema.methods.unarchive = async function() {
  this.isArchived = false;
  return await this.save();
};

// Add key finding
patientSummarySchema.methods.addKeyFinding = async function(type, description, severity, category, evidence, recommendation) {
  this.summaryData.keyFindings.push({
    type,
    description,
    severity: severity || "info",
    category: category || "general",
    evidence,
    recommendation,
  });
  return await this.save();
};

// Add medication interaction
patientSummarySchema.methods.addMedicationInteraction = async function(medications, severity, description, action) {
  this.summaryData.medicationInteractions.push({
    medications,
    severity,
    description,
    action,
  });
  return await this.save();
};

// Soft delete
patientSummarySchema.methods.softDelete = async function() {
  this.deletedAt = new Date();
  return await this.save();
};

// Restore soft deleted summary
patientSummarySchema.methods.restore = async function() {
  this.deletedAt = null;
  return await this.save();
};

// ============================
// STATIC METHODS
// ============================

// Get latest summary for patient
patientSummarySchema.statics.getLatest = function(patientId, format) {
  const query = { 
    patientId, 
    deletedAt: null 
  };
  if (format) {
    query.format = format;
  }
  return this.findOne(query).sort({ generatedAt: -1 });
};

// Get summaries for date range
patientSummarySchema.statics.getForDateRange = function(patientId, startDate, endDate) {
  return this.find({
    patientId,
    deletedAt: null,
    "dateRange.start": { $gte: startDate },
    "dateRange.end": { $lte: endDate },
  }).sort({ generatedAt: -1 });
};

// Get summaries by format
patientSummarySchema.statics.getByFormat = function(patientId, format) {
  return this.find({
    patientId,
    format,
    deletedAt: null,
  }).sort({ generatedAt: -1 });
};

// Get archived summaries
patientSummarySchema.statics.getArchived = function(patientId) {
  return this.find({
    patientId,
    isArchived: true,
    deletedAt: null,
  }).sort({ generatedAt: -1 });
};

// Search summaries
patientSummarySchema.statics.search = function(patientId, query) {
  return this.find({
    patientId,
    $or: [
      { "summaryData.keyFindings.description": { $regex: query, $options: "i" } },
      { "summaryData.symptomSummary.mostFrequent.symptom": { $regex: query, $options: "i" } },
      { "notes": { $regex: query, $options: "i" } },
      { "tags": { $regex: query, $options: "i" } },
    ],
    deletedAt: null,
  }).sort({ generatedAt: -1 });
};

// Delete old summaries (older than specified days)
patientSummarySchema.statics.deleteOld = async function(patientId, daysOld) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);
  
  return this.deleteMany({
    patientId,
    generatedAt: { $lt: cutoffDate },
    isArchived: false,
  });
};

// Get summary statistics
patientSummarySchema.statics.getStatistics = async function(patientId) {
  const total = await this.countDocuments({ patientId, deletedAt: null });
  const archived = await this.countDocuments({ patientId, isArchived: true, deletedAt: null });
  const byFormat = await this.aggregate([
    { $match: { patientId, deletedAt: null } },
    { $group: { _id: "$format", count: { $sum: 1 } } },
  ]);
  
  return {
    total,
    archived,
    byFormat,
    latest: await this.getLatest(patientId),
  };
};

// ============================
// VIRTUALS
// ============================

// Summary age in days
patientSummarySchema.virtual("ageInDays").get(function() {
  const age = (new Date() - this.generatedAt) / (1000 * 60 * 60 * 24);
  return Math.round(age * 10) / 10;
});

// Is summary recent (within 30 days)
patientSummarySchema.virtual("isRecent").get(function() {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  return this.generatedAt >= thirtyDaysAgo;
});

// Summary title
patientSummarySchema.virtual("title").get(function() {
  const start = this.dateRange.start ? new Date(this.dateRange.start) : null;
  const end = this.dateRange.end ? new Date(this.dateRange.end) : null;
  
  let title = "Patient Summary";
  if (start && end) {
    title = `Summary ${start.toLocaleDateString()} - ${end.toLocaleDateString()}`;
  }
  return title;
});

// Format description
patientSummarySchema.virtual("formatDescription").get(function() {
  const descriptions = {
    clinical: "Detailed clinical summary for healthcare providers",
    "patient-friendly": "Simplified summary for patients",
    "doctor-summary": "Concise summary for doctor visits",
    technical: "Technical summary with raw data",
  };
  return descriptions[this.format] || "Unknown format";
});

// ============================
// EXPORT
// ============================
export const PatientSummary = mongoose.model("PatientSummary", patientSummarySchema);

// ============================
// USAGE EXAMPLE
// ============================
/*
import { PatientSummary } from "./models/PatientSummary.js";

// Create a patient summary
const summary = new PatientSummary({
  patientId: patientId,
  generatedBy: doctorId,
  dateRange: {
    start: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // 90 days ago
    end: new Date(),
  },
  summaryData: {
    symptomSummary: {
      mostFrequent: [
        {
          symptom: "Headache",
          count: 15,
          averageSeverity: 6.5,
          trend: "improving",
          percentageChange: -20,
        },
        {
          symptom: "Fatigue",
          count: 12,
          averageSeverity: 7.2,
          trend: "worsening",
          percentageChange: 15,
        },
      ],
      totalSymptoms: 45,
      averageSeverity: 5.8,
      worstSeverity: 9,
      bestSeverity: 2,
      correlations: [
        {
          factors: ["Stress", "Headache"],
          strength: 0.75,
          description: "Stress strongly correlates with headache occurrence",
          confidence: 85,
          sampleSize: 12,
        },
      ],
    },
    medicationSummary: {
      adherenceRate: 85,
      missedDoses: 5,
      totalDoses: 33,
      onTimeDoses: 28,
      lateDoses: 3,
      sideEffects: [
        {
          name: "Nausea",
          count: 3,
          severity: 4,
          frequency: "occasional",
        },
      ],
      medicationEffectiveness: [
        {
          medicationId: medicationId,
          medicationName: "Metformin",
          averageEffectiveness: 7.5,
          responseTrend: "stable",
        },
      ],
    },
    lifestyleInsights: {
      sleepImpact: "Poor sleep correlates with increased fatigue and headache severity",
      stressImpact: "Stress management shows significant improvement in symptom control",
      dietImpact: "Dietary patterns show no significant correlation with symptoms",
      exerciseImpact: "Regular exercise correlates with better mood and reduced symptoms",
    },
    keyFindings: [
      {
        type: "warning",
        description: "Medication adherence dropping below 80% in the last 30 days",
        severity: "warning",
        category: "medication",
        evidence: "Missed 5 out of 33 doses",
        recommendation: "Review medication schedule and consider reminders",
      },
    ],
    medicationInteractions: [
      {
        medications: ["Metformin", "Ibuprofen"],
        severity: "moderate",
        description: "May increase risk of gastrointestinal issues",
        action: "Monitor for GI symptoms",
      },
    ],
    aggregatedStats: {
      totalSymptoms: 45,
      totalMedications: 3,
      totalCaregivers: 2,
      totalDoctorVisits: 4,
      emergencyEvents: 0,
      hospitalizations: 0,
    },
  },
  format: "doctor-summary",
  version: "1.0",
  tags: ["quarterly", "doctor-visit", "comprehensive"],
});

// Save the summary
await summary.save();

// Get latest summary
const latest = await PatientSummary.getLatest(patientId);

// Get summaries for date range
const summaries = await PatientSummary.getForDateRange(patientId, 
  new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
  new Date()
);

// Archive summary
await summary.archive();

// Get statistics
const stats = await PatientSummary.getStatistics(patientId);
console.log("Summary statistics:", stats);

// Search summaries
const searchResults = await PatientSummary.search(patientId, "headache");
*/