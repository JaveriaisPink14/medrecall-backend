import { checkDrugInteractions } from "../services/drugInteractionService.js";
import { Medication } from "../models/Medication.js";

// ============================
// CHECK INTERACTIONS FOR USER'S MEDICATIONS
// ============================
export const checkUserInteractions = async (req, res) => {
  try {
    const userId = req.user._id;

    const medications = await Medication.find({
      userId,
      active: true,
      status: "active",
      deletedAt: null,
    });

    if (medications.length < 2) {
      return res.status(200).json({
        success: true,
        message: "Need at least 2 medications to check interactions",
        data: {
          totalDrugs: medications.length,
          pairs: [],
          summary: { high: 0, moderate: 0, low: 0, none: 0 },
          warnings: [],
        },
      });
    }

    const drugNames = medications.map(m => m.name);
    const results = await checkDrugInteractions(drugNames);

    const medicationDetails = medications.map(m => ({
      id: m._id,
      name: m.name,
      genericName: m.genericName,
      dosage: m.dosage,
      schedule: m.schedule,
    }));

    res.status(200).json({
      success: true,
      data: {
        ...results,
        medications: medicationDetails,
      },
    });

  } catch (error) {
    console.error("❌ Check user interactions error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// CHECK INTERACTIONS FOR CUSTOM DRUG LIST
// ============================
export const checkCustomInteractions = async (req, res) => {
  try {
    const { drugs } = req.body;

    if (!drugs || !Array.isArray(drugs) || drugs.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least 2 drugs as an array",
      });
    }

    const results = await checkDrugInteractions(drugs);

    res.status(200).json({
      success: true,
      data: results,
    });

  } catch (error) {
    console.error("❌ Check custom interactions error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// ✅ GET USER INTERACTION SUMMARY
// ============================
export const getUserInteractionSummary = async (req, res) => {
  try {
    const userId = req.user._id;

    const medications = await Medication.find({
      userId,
      active: true,
      status: "active",
      deletedAt: null,
    });

    if (medications.length < 2) {
      return res.status(200).json({
        success: true,
        data: {
          hasInteractions: false,
          summary: { high: 0, moderate: 0, low: 0, none: 0 },
          warnings: [],
        },
      });
    }

    const drugNames = medications.map(m => m.name);
    const summaryResult = await checkDrugInteractions(drugNames);

    res.status(200).json({
      success: true,
      data: {
        hasInteractions: summaryResult.summary.high > 0 || summaryResult.summary.moderate > 0,
        summary: summaryResult.summary,
        warnings: summaryResult.warnings,
        pairs: summaryResult.pairs,
      },
    });

  } catch (error) {
    console.error("❌ Get interaction summary error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};