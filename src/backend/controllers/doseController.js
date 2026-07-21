import { Dose } from "../models/Dose.js";
import { Medication } from "../models/Medication.js";
import { generateDosesForMedication, generateDosesForUser } from "../services/doseService.js";

// ============================
// GENERATE DOSES
// ============================
export const generateDoses = async (req, res) => {
  try {
    const { medicationId } = req.body;
    const userId = req.user._id;
    
    if (medicationId) {
      // Generate for specific medication
      const medication = await Medication.findOne({
        _id: medicationId,
        userId,
      });
      
      if (!medication) {
        return res.status(404).json({
          success: false,
          message: "Medication not found",
        });
      }
      
      const result = await generateDosesForMedication(medicationId);
      
      res.status(200).json({
        success: true,
        message: "Doses generated successfully",
        data: result,
      });
    } else {
      // Generate for all user medications
      const results = await generateDosesForUser(userId);
      
      res.status(200).json({
        success: true,
        message: "Doses generated for all medications",
        data: results,
      });
    }
    
  } catch (error) {
    console.error("❌ Generate doses error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET TODAY'S DOSES
// ============================
export const getTodayDoses = async (req, res) => {
  try {
    const userId = req.user._id;
    const doses = await Dose.getTodayDoses(userId);
    
    res.status(200).json({
      success: true,
      count: doses.length,
      data: doses,
    });
    
  } catch (error) {
    console.error("❌ Get today doses error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET UPCOMING DOSES
// ============================
export const getUpcomingDoses = async (req, res) => {
  try {
    const userId = req.user._id;
    const limit = parseInt(req.query.limit) || 10;
    const doses = await Dose.getUpcomingDoses(userId, limit);
    
    res.status(200).json({
      success: true,
      count: doses.length,
      data: doses,
    });
    
  } catch (error) {
    console.error("❌ Get upcoming doses error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET DOSES BY MEDICATION
// ============================
export const getDosesByMedication = async (req, res) => {
  try {
    const { medicationId } = req.params;
    const userId = req.user._id;
    
    const medication = await Medication.findOne({
      _id: medicationId,
      userId,
    });
    
    if (!medication) {
      return res.status(404).json({
        success: false,
        message: "Medication not found",
      });
    }
    
    const doses = await Dose.find({
      medicationId,
      userId,
      deletedAt: null,
    })
      .sort({ scheduledAt: -1 })  // ✅ FIXED: scheduledAt
      .limit(50);
    
    res.status(200).json({
      success: true,
      count: doses.length,
      data: doses,
    });
    
  } catch (error) {
    console.error("❌ Get doses by medication error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// MARK DOSE AS TAKEN
// ============================
export const markDoseTaken = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const { effectiveness, sideEffects, notes, actualTime } = req.body;
    
    const dose = await Dose.findOne({
      _id: id,
      userId,
      deletedAt: null,
    });
    
    if (!dose) {
      return res.status(404).json({
        success: false,
        message: "Dose not found",
      });
    }
    
    if (dose.status === "taken") {
      return res.status(400).json({
        success: false,
        message: "Dose already taken",
      });
    }
    
    const response = {
      effectiveness: effectiveness || null,
      sideEffects: sideEffects || [],
      notes: notes || "",
    };
    
    await dose.markTaken(actualTime ? new Date(actualTime) : null, response);
    
    res.status(200).json({
      success: true,
      message: "Dose marked as taken",
      data: dose,
    });
    
  } catch (error) {
    console.error("❌ Mark dose taken error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// MARK DOSE AS MISSED
// ============================
export const markDoseMissed = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    
    const dose = await Dose.findOne({
      _id: id,
      userId,
      deletedAt: null,
    });
    
    if (!dose) {
      return res.status(404).json({
        success: false,
        message: "Dose not found",
      });
    }
    
    if (dose.status === "taken") {
      return res.status(400).json({
        success: false,
        message: "Dose already taken. Cannot mark as missed.",
      });
    }
    
    await dose.markMissed();
    
    res.status(200).json({
      success: true,
      message: "Dose marked as missed",
      data: dose,
    });
    
  } catch (error) {
    console.error("❌ Mark dose missed error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// MARK DOSE AS SKIPPED
// ============================
export const markDoseSkipped = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const { reason } = req.body;
    
    const dose = await Dose.findOne({
      _id: id,
      userId,
      deletedAt: null,
    });
    
    if (!dose) {
      return res.status(404).json({
        success: false,
        message: "Dose not found",
      });
    }
    
    if (dose.status === "taken") {
      return res.status(400).json({
        success: false,
        message: "Dose already taken. Cannot mark as skipped.",
      });
    }
    
    await dose.markSkipped(reason);
    
    res.status(200).json({
      success: true,
      message: "Dose marked as skipped",
      data: dose,
    });
    
  } catch (error) {
    console.error("❌ Mark dose skipped error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET ADHERENCE RATE
// ============================
export const getAdherenceRate = async (req, res) => {
  try {
    const userId = req.user._id;
    const days = parseInt(req.query.days) || 30;
    
    // ✅ FIXED: Use getAdherenceWithBreakdown
    const adherenceData = await Dose.getAdherenceWithBreakdown(userId, days);
    
    res.status(200).json({
      success: true,
      data: adherenceData,
    });
    
  } catch (error) {
    console.error("❌ Get adherence rate error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET DOSE BY ID
// ============================
export const getDoseById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    
    const dose = await Dose.findOne({
      _id: id,
      userId,
      deletedAt: null,
    });
    
    if (!dose) {
      return res.status(404).json({
        success: false,
        message: "Dose not found",
      });
    }
    
    res.status(200).json({
      success: true,
      data: dose,
    });
    
  } catch (error) {
    console.error("❌ Get dose error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// DELETE DOSE
// ============================
export const deleteDose = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    
    const dose = await Dose.findOneAndUpdate(
      { _id: id, userId },
      { $set: { deletedAt: new Date() } },
      { new: true }
    );
    
    if (!dose) {
      return res.status(404).json({
        success: false,
        message: "Dose not found",
      });
    }
    
    res.status(200).json({
      success: true,
      message: "Dose deleted successfully",
    });
    
  } catch (error) {
    console.error("❌ Delete dose error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};