import { SymptomLog } from "../models/SymptomLog.js";

// ============================
// CREATE SYMPTOM LOG
// ============================
export const createSymptomLog = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const symptomData = {
      ...req.body,
      userId: userId,
      loggedAt: req.body.loggedAt || new Date(),
    };

    // Validate severity
    if (symptomData.severity && !["low", "medium", "high", "critical"].includes(symptomData.severity)) {
      return res.status(400).json({
        success: false,
        message: "severity must be: low, medium, high, or critical",
      });
    }

    // Validate tags (max 10 tags)
    if (symptomData.tags && symptomData.tags.length > 10) {
      return res.status(400).json({
        success: false,
        message: "Maximum 10 tags allowed",
      });
    }

    const symptom = await SymptomLog.create(symptomData);

    res.status(201).json({
      success: true,
      message: "Symptom logged successfully!",
      data: symptom,
    });

  } catch (error) {
    console.error("❌ Create symptom error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET ALL SYMPTOMS (with Pagination, Filtering, Search)
// ============================
export const getSymptoms = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // ============================
    // 1. EXTRACT QUERY PARAMETERS
    // ============================
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;
    const search = req.query.search;
    const severity = req.query.severity;
    const sortBy = req.query.sortBy || "loggedAt";
    const sortOrder = req.query.sortOrder || "desc";
    
    // Validate page and limit
    if (page < 1) {
      return res.status(400).json({
        success: false,
        message: "Page must be greater than 0",
      });
    }
    
    if (limit < 1 || limit > 100) {
      return res.status(400).json({
        success: false,
        message: "Limit must be between 1 and 100",
      });
    }
    
    // ============================
    // 2. BUILD FILTER QUERY
    // ============================
    const filter = {
      userId,
      isActive: true,
      deletedAt: null,
    };
    
    // Date range filter
    if (startDate) {
      filter.loggedAt = { $gte: new Date(startDate) };
    }
    if (endDate) {
      filter.loggedAt = {
        ...filter.loggedAt,
        $lte: new Date(endDate),
      };
    }
    
    // Severity filter
    if (severity && ["low", "medium", "high", "critical"].includes(severity)) {
      filter.severity = severity;
    }
    
    // Search filter
    if (search) {
      filter.$or = [
        { symptomName: { $regex: search, $options: "i" } },
        { symptom: { $regex: search, $options: "i" } },
        { freeTextNotes: { $regex: search, $options: "i" } },
        { tags: { $regex: search, $options: "i" } },
      ];
    }
    
    // ============================
    // 3. BUILD SORT
    // ============================
    const sort = {};
    sort[sortBy] = sortOrder === "asc" ? 1 : -1;
    
    // ============================
    // 4. EXECUTE QUERY WITH PAGINATION
    // ============================
    const skip = (page - 1) * limit;
    
    const [symptoms, total] = await Promise.all([
      SymptomLog.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      SymptomLog.countDocuments(filter),
    ]);
    
    // ============================
    // 5. BUILD PAGINATION METADATA
    // ============================
    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;
    
    // ============================
    // 6. SEND RESPONSE
    // ============================
    res.status(200).json({
      success: true,
      data: symptoms,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
        nextPage: hasNext ? page + 1 : null,
        prevPage: hasPrev ? page - 1 : null,
      },
      filters: {
        startDate: startDate || null,
        endDate: endDate || null,
        search: search || null,
        severity: severity || null,
        sortBy,
        sortOrder,
      },
    });

  } catch (error) {
    console.error("❌ Get symptoms error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET SYMPTOM BY ID
// ============================
export const getSymptomById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const symptom = await SymptomLog.findOne({
      _id: id,
      userId,
      isActive: true,
      deletedAt: null,
    });

    if (!symptom) {
      return res.status(404).json({
        success: false,
        message: "Symptom not found",
      });
    }

    res.status(200).json({
      success: true,
      data: symptom,
    });

  } catch (error) {
    console.error("❌ Get symptom error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// UPDATE SYMPTOM LOG
// ============================
export const updateSymptomLog = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const updateData = req.body;

    // Remove fields that shouldn't be updated
    delete updateData._id;
    delete updateData.userId;
    delete updateData.createdAt;
    delete updateData.updatedAt;

    // Validate severity
    if (updateData.severity && !["low", "medium", "high", "critical"].includes(updateData.severity)) {
      return res.status(400).json({
        success: false,
        message: "severity must be: low, medium, high, or critical",
      });
    }

    // Validate tags
    if (updateData.tags && updateData.tags.length > 10) {
      return res.status(400).json({
        success: false,
        message: "Maximum 10 tags allowed",
      });
    }

    const symptom = await SymptomLog.findOneAndUpdate(
      { _id: id, userId, isActive: true, deletedAt: null },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!symptom) {
      return res.status(404).json({
        success: false,
        message: "Symptom not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Symptom updated successfully!",
      data: symptom,
    });

  } catch (error) {
    console.error("❌ Update symptom error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// DELETE SYMPTOM LOG (Soft Delete)
// ============================
export const deleteSymptomLog = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const symptom = await SymptomLog.findOneAndUpdate(
      { _id: id, userId },
      {
        $set: {
          isActive: false,
          deletedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!symptom) {
      return res.status(404).json({
        success: false,
        message: "Symptom not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Symptom deleted successfully",
    });

  } catch (error) {
    console.error("❌ Delete symptom error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET SYMPTOM ANALYTICS (with Date Filter)
// ============================
export const getSymptomAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;
    
    // Build filter for analytics
    const filter = {
      userId,
      isActive: true,
      deletedAt: null,
    };
    
    if (startDate) {
      filter.loggedAt = { $gte: new Date(startDate) };
    }
    if (endDate) {
      filter.loggedAt = {
        ...filter.loggedAt,
        $lte: new Date(endDate),
      };
    }
    
    const symptoms = await SymptomLog.find(filter);

    if (symptoms.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          total: 0,
          averageIntensity: 0,
          mostFrequentSymptom: null,
          uniqueSymptoms: 0,
          dateRange: {
            startDate: startDate || null,
            endDate: endDate || null,
          },
        },
      });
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

    res.status(200).json({
      success: true,
      data: {
        total: symptoms.length,
        averageIntensity: Math.round(avgIntensity * 10) / 10,
        mostFrequentSymptom: mostFrequent,
        mostFrequentCount: maxCount,
        uniqueSymptoms: Object.keys(symptomCounts).length,
        dateRange: {
          startDate: startDate || null,
          endDate: endDate || null,
        },
      },
    });

  } catch (error) {
    console.error("❌ Get analytics error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET SYMPTOMS BY DATE RANGE (DEPRECATED - Use getSymptoms with date filters)
// ============================
export const getSymptomsByDateRange = async (req, res) => {
  try {
    const userId = req.user._id;
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "startDate and endDate are required",
      });
    }

    const symptoms = await SymptomLog.getSymptomsByDateRange(
      userId,
      new Date(startDate),
      new Date(endDate)
    );

    res.status(200).json({
      success: true,
      count: symptoms.length,
      data: symptoms,
    });

  } catch (error) {
    console.error("❌ Get symptoms by date range error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};