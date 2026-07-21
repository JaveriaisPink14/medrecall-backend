import { Medication } from "../models/Medication.js";

// ============================
// CREATE MEDICATION
// ============================
export const createMedication = async (req, res) => {
  try {
    const userId = req.user._id;
    const medicationData = {
      ...req.body,
      userId: userId,
    };
    
    const medication = await Medication.create(medicationData);
    
    res.status(201).json({
      success: true,
      message: "Medication created successfully!",
      data: medication,
    });
    
  } catch (error) {
    console.error("❌ Create medication error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET ALL MEDICATIONS
// ============================
export const getMedications = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const medications = await Medication.find({
      userId,
      deletedAt: null,
    })
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: medications.length,
      data: medications,
    });
    
  } catch (error) {
    console.error("❌ Get medications error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET ACTIVE MEDICATIONS
// ============================
export const getActiveMedications = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const medications = await Medication.find({
      userId,
      active: true,
      deletedAt: null,
      $or: [
        { "schedule.endDate": { $exists: false } },
        { "schedule.endDate": { $gte: new Date() } },
      ],
    })
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: medications.length,
      data: medications,
    });
    
  } catch (error) {
    console.error("❌ Get active medications error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET MEDICATION BY ID
// ============================
export const getMedicationById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    
    const medication = await Medication.findOne({
      _id: id,
      userId,
      deletedAt: null,
    });
    
    if (!medication) {
      return res.status(404).json({
        success: false,
        message: "Medication not found",
      });
    }
    
    res.status(200).json({
      success: true,
      data: medication,
    });
    
  } catch (error) {
    console.error("❌ Get medication error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// UPDATE MEDICATION
// ============================
export const updateMedication = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const updateData = req.body;
    
    // Remove fields that shouldn't be updated
    delete updateData._id;
    delete updateData.userId;
    delete updateData.createdAt;
    delete updateData.updatedAt;
    
    const medication = await Medication.findOneAndUpdate(
      { _id: id, userId, deletedAt: null },
      { $set: updateData },
      { new: true, runValidators: true }
    );
    
    if (!medication) {
      return res.status(404).json({
        success: false,
        message: "Medication not found",
      });
    }
    
    res.status(200).json({
      success: true,
      message: "Medication updated successfully!",
      data: medication,
    });
    
  } catch (error) {
    console.error("❌ Update medication error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// DELETE MEDICATION (Soft Delete)
// ============================
export const deleteMedication = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    
    const medication = await Medication.findOneAndUpdate(
      { _id: id, userId },
      {
        $set: {
          active: false,
          deletedAt: new Date(),
        },
      },
      { new: true }
    );
    
    if (!medication) {
      return res.status(404).json({
        success: false,
        message: "Medication not found",
      });
    }
    
    res.status(200).json({
      success: true,
      message: "Medication deleted successfully",
      data: medication,
    });
    
  } catch (error) {
    console.error("❌ Delete medication error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// RESTORE MEDICATION
// ============================
export const restoreMedication = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    
    const medication = await Medication.findOneAndUpdate(
      { _id: id, userId },
      {
        $set: {
          active: true,
          deletedAt: null,
        },
      },
      { new: true }
    );
    
    if (!medication) {
      return res.status(404).json({
        success: false,
        message: "Medication not found",
      });
    }
    
    res.status(200).json({
      success: true,
      message: "Medication restored successfully",
      data: medication,
    });
    
  } catch (error) {
    console.error("❌ Restore medication error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};