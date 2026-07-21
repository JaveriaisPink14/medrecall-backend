import { TriggerSimulation } from "../models/TriggerSimulation.js";
import { runSimulation } from "../services/analysisService.js";
import { SymptomLog } from "../models/SymptomLog.js";
import { Dose } from "../models/Doseschema.js";

// ============================
// CREATE SIMULATION
// ============================
export const createSimulation = async (req, res) => {
  try {
    const {
      hypothesis,
      type,
      medicationId,
      medicationName,
      proposedTiming,
      factor,
      currentValue,
      proposedValue,
      targetSymptoms,
    } = req.body;

    const userId = req.user._id;

    // Validate input
    if (!hypothesis || !type) {
      return res.status(400).json({
        success: false,
        message: "Hypothesis and type are required",
      });
    }

    // Create simulation record
    const simulation = await TriggerSimulation.create({
      userId,
      hypothesis,
      parameters: {
        type,
        medicationId,
        medicationName,
        proposedTiming,
        lifestyleFactor: factor,
        currentValue,
        proposedValue,
      },
      targetSymptoms: targetSymptoms || [],
      status: "pending",
    });

    // Run analysis in background
    runSimulation(userId, {
      type,
      medicationId,
      proposedTiming,
      factor,
      currentValue,
      proposedValue,
    })
      .then(async (result) => {
        if (result.canAnalyze) {
          // Update simulation with results
          simulation.status = "completed";
          simulation.analysis = {
            dataPoints: result.dataPoints,
            confidence: result.confidence || 50,
            recommendation: result.recommendation,
            riskLevel: result.riskLevel || "medium",
          };
          
          // Update target symptoms with predictions
          if (simulation.targetSymptoms.length > 0) {
            const improvement = result.improvement || 0;
            simulation.targetSymptoms = simulation.targetSymptoms.map(s => ({
              ...s,
              predictedSeverity: Math.max(0, s.currentSeverity - (s.currentSeverity * improvement / 100)),
              improvement: improvement,
            }));
          }
          
          await simulation.save();
        } else {
          simulation.status = "failed";
          simulation.analysis = {
            dataPoints: result.dataPoints || 0,
            recommendation: result.message || "Insufficient data for analysis",
          };
          await simulation.save();
        }
      })
      .catch(async (error) => {
        simulation.status = "failed";
        simulation.analysis = {
          recommendation: error.message || "Analysis failed",
        };
        await simulation.save();
      });

    res.status(201).json({
      success: true,
      message: "Simulation created. Analysis in progress.",
      data: simulation,
    });

  } catch (error) {
    console.error("❌ Create simulation error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET SIMULATION RESULTS
// ============================
export const getSimulation = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const simulation = await TriggerSimulation.findOne({
      _id: id,
      userId,
      isActive: true,
    });

    if (!simulation) {
      return res.status(404).json({
        success: false,
        message: "Simulation not found",
      });
    }

    res.status(200).json({
      success: true,
      data: simulation,
    });

  } catch (error) {
    console.error("❌ Get simulation error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET ALL SIMULATIONS
// ============================
export const getSimulations = async (req, res) => {
  try {
    const userId = req.user._id;

    const simulations = await TriggerSimulation.find({
      userId,
      isActive: true,
    })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: simulations.length,
      data: simulations,
    });

  } catch (error) {
    console.error("❌ Get simulations error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET STATISTICS
// ============================
export const getStatistics = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get recent symptoms
    const recentSymptoms = await SymptomLog.find({
      userId,
    })
      .sort({ timestamp: -1 })
      .limit(30);

    // Get medication adherence
const doses = await Dose.find({
      userId,
      status: "taken",
    })
      .sort({ scheduledTime: -1 })
      .limit(50);

    // Calculate stats
    const symptomStats = {
      total: recentSymptoms.length,
      averageSeverity: recentSymptoms.length > 0
        ? recentSymptoms.reduce((sum, s) => sum + s.severity, 0) / recentSymptoms.length
        : 0,
      topSymptoms: [],
    };

    // Find top symptoms
    const symptomCounts = {};
    recentSymptoms.forEach(s => {
      symptomCounts[s.symptomName] = (symptomCounts[s.symptomName] || 0) + 1;
    });
    
    const sorted = Object.entries(symptomCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    symptomStats.topSymptoms = sorted;

    const adherenceStats = {
      totalDoses: doses.length,
      averageEffectiveness: doses.length > 0
        ? doses.reduce((sum, d) => sum + (d.response?.effectiveness || 0), 0) / doses.length
        : 0,
    };

    res.status(200).json({
      success: true,
      data: {
        symptoms: symptomStats,
        adherence: adherenceStats,
        simulations: await TriggerSimulation.countDocuments({ userId, isActive: true }),
      },
    });

  } catch (error) {
    console.error("❌ Get statistics error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// SUBMIT FEEDBACK
// ============================
export const submitFeedback = async (req, res) => {
  try {
    const { id } = req.params;
    const { helpful, comments, applied } = req.body;
    const userId = req.user._id;

    const simulation = await TriggerSimulation.findOne({
      _id: id,
      userId,
      isActive: true,
    });

    if (!simulation) {
      return res.status(404).json({
        success: false,
        message: "Simulation not found",
      });
    }

    simulation.feedback = {
      helpful: helpful !== undefined ? helpful : simulation.feedback?.helpful,
      comments: comments || simulation.feedback?.comments,
      applied: applied !== undefined ? applied : simulation.feedback?.applied,
    };

    await simulation.save();

    res.status(200).json({
      success: true,
      message: "Feedback submitted successfully",
      data: simulation,
    });

  } catch (error) {
    console.error("❌ Submit feedback error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};