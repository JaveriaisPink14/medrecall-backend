import { LabResult } from "../models/LabResult.js";

// ============================
// CREATE LAB RESULT
// ============================
export const createLabResult = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const labData = {
      ...req.body,
      userId,
      testDate: req.body.testDate || new Date(),
    };

    const labResult = await LabResult.create(labData);

    res.status(201).json({
      success: true,
      message: "Lab result added successfully!",
      data: labResult,
    });

  } catch (error) {
    console.error("❌ Create lab result error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET ALL LAB RESULTS
// ============================
export const getLabResults = async (req, res) => {
  try {
    const userId = req.user._id;
    const limit = parseInt(req.query.limit) || 50;
    
    const results = await LabResult.getUserResults(userId, limit);

    res.status(200).json({
      success: true,
      count: results.length,
      data: results,
    });

  } catch (error) {
    console.error("❌ Get lab results error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET LAB RESULT BY ID
// ============================
export const getLabResultById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const result = await LabResult.findOne({
      _id: id,
      userId,
      isActive: true,
      deletedAt: null,
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Lab result not found",
      });
    }

    res.status(200).json({
      success: true,
      data: result,
    });

  } catch (error) {
    console.error("❌ Get lab result error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET RESULTS BY CATEGORY
// ============================
export const getResultsByCategory = async (req, res) => {
  try {
    const userId = req.user._id;
    const { category } = req.params;

    const results = await LabResult.find({
      userId,
      category,
      isActive: true,
      deletedAt: null,
    })
      .sort({ testDate: -1 });

    res.status(200).json({
      success: true,
      count: results.length,
      data: results,
    });

  } catch (error) {
    console.error("❌ Get results by category error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET ABNORMAL RESULTS
// ============================
export const getAbnormalResults = async (req, res) => {
  try {
    const userId = req.user._id;
    const results = await LabResult.getAbnormalResults(userId);

    res.status(200).json({
      success: true,
      count: results.length,
      data: results,
    });

  } catch (error) {
    console.error("❌ Get abnormal results error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET STATUS STATISTICS
// ============================
export const getStatusStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const stats = await LabResult.getStatusStats(userId);

    res.status(200).json({
      success: true,
      data: stats,
    });

  } catch (error) {
    console.error("❌ Get status stats error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// UPDATE LAB RESULT
// ============================
export const updateLabResult = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const updateData = req.body;

    // Remove fields that shouldn't be updated
    delete updateData._id;
    delete updateData.userId;
    delete updateData.createdAt;
    delete updateData.updatedAt;

    const result = await LabResult.findOneAndUpdate(
      { _id: id, userId, isActive: true, deletedAt: null },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Lab result not found",
      });
    }

    // Recalculate status if value or reference range changed
    if (updateData.value !== undefined || updateData.referenceRange) {
      result.updateStatus();
      await result.save();
    }

    res.status(200).json({
      success: true,
      message: "Lab result updated successfully!",
      data: result,
    });

  } catch (error) {
    console.error("❌ Update lab result error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// DELETE LAB RESULT
// ============================
export const deleteLabResult = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const result = await LabResult.findOneAndUpdate(
      { _id: id, userId },
      {
        $set: {
          isActive: false,
          deletedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Lab result not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Lab result deleted successfully",
    });

  } catch (error) {
    console.error("❌ Delete lab result error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};