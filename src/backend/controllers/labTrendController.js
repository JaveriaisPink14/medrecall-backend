import { LabResult } from "../models/LabResult.js";

// ============================
// GET LAB TRENDS (Time-Series Aggregation)
// ============================
export const getLabTrends = async (req, res) => {
  try {
    const userId = req.user._id;
    const { startDate, endDate, testName, category } = req.query;

    // Build filter
    const filter = {
      userId,
      isActive: true,
      deletedAt: null,
    };

    if (startDate) {
      filter.testDate = { $gte: new Date(startDate) };
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.testDate = { ...filter.testDate, $lte: end };
    }
    if (testName) {
      filter.testName = { $regex: testName, $options: "i" };
    }
    if (category) {
      filter.category = category;
    }

    // Fetch all lab results
    const results = await LabResult.find(filter)
      .sort({ testDate: 1 }); // Chronological order

    if (results.length === 0) {
      return res.status(200).json({
        success: true,
        data: [],
        summary: {
          totalTests: 0,
          totalDataPoints: 0,
          abnormalTests: 0,
          trendingTests: 0,
        },
      });
    }

    // ============================
    // GROUP BY TEST NAME
    // ============================
    const groupedData = {};

    results.forEach(result => {
      const key = result.testName;
      if (!groupedData[key]) {
        groupedData[key] = {
          testName: result.testName,
          unit: result.unit,
          category: result.category,
          referenceRange: result.referenceRange,
          data: [],
        };
      }
      groupedData[key].data.push({
        date: result.testDate,
        value: result.value,
        status: result.status,
        id: result._id,
      });
    });

    // ============================
    // CALCULATE STATISTICS & TREND
    // ============================
    const trendData = [];
    let totalDataPoints = 0;
    let abnormalTests = 0;
    let trendingTests = 0;

    for (const [testName, group] of Object.entries(groupedData)) {
      const data = group.data;
      const dataPoints = data.length;
      totalDataPoints += dataPoints;

      // Calculate statistics
      const values = data.map(d => d.value);
      const min = Math.min(...values);
      const max = Math.max(...values);
      const avg = values.reduce((a, b) => a + b, 0) / values.length;
      const latest = values[values.length - 1];

      // Determine trend
      let trend = "stable";
      if (dataPoints >= 2) {
        const firstHalf = values.slice(0, Math.floor(values.length / 2));
        const secondHalf = values.slice(Math.floor(values.length / 2));
        const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
        
        if (secondAvg < firstAvg * 0.95) {
          trend = "improving";
          trendingTests++;
        } else if (secondAvg > firstAvg * 1.05) {
          trend = "worsening";
          trendingTests++;
        } else {
          trend = "stable";
        }
      }

      // Check if latest result is abnormal
      const latestStatus = data[data.length - 1].status;
      if (latestStatus !== "normal") {
        abnormalTests++;
      }

      trendData.push({
        testName: group.testName,
        unit: group.unit,
        category: group.category,
        referenceRange: group.referenceRange,
        dataPoints,
        data,
        statistics: {
          min,
          max,
          avg: Math.round(avg * 10) / 10,
          latest,
          trend,
        },
        status: latestStatus,
      });
    }

    // Sort by latest date (most recent first)
    trendData.sort((a, b) => {
      const aLatest = a.data[a.data.length - 1]?.date || new Date(0);
      const bLatest = b.data[b.data.length - 1]?.date || new Date(0);
      return bLatest - aLatest;
    });

    // ============================
    // SEND RESPONSE
    // ============================
    res.status(200).json({
      success: true,
      data: trendData,
      summary: {
        totalTests: trendData.length,
        totalDataPoints,
        abnormalTests,
        trendingTests,
        dateRange: {
          start: startDate || null,
          end: endDate || null,
        },
      },
    });

  } catch (error) {
    console.error("❌ Get lab trends error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET SINGLE TEST TREND
// ============================
export const getSingleTestTrend = async (req, res) => {
  try {
    const userId = req.user._id;
    const { testName } = req.params;
    const { startDate, endDate } = req.query;

    // Build filter
    const filter = {
      userId,
      testName: { $regex: testName, $options: "i" },
      isActive: true,
      deletedAt: null,
    };

    if (startDate) {
      filter.testDate = { $gte: new Date(startDate) };
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.testDate = { ...filter.testDate, $lte: end };
    }

    const results = await LabResult.find(filter)
      .sort({ testDate: 1 });

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No results found for this test",
      });
    }

    // Build data
    const data = results.map(r => ({
      date: r.testDate,
      value: r.value,
      status: r.status,
      id: r._id,
    }));

    const values = data.map(d => d.value);

    res.status(200).json({
      success: true,
      data: {
        testName: results[0].testName,
        unit: results[0].unit,
        category: results[0].category,
        referenceRange: results[0].referenceRange,
        dataPoints: data.length,
        data,
        statistics: {
          min: Math.min(...values),
          max: Math.max(...values),
          avg: Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10,
          latest: values[values.length - 1],
        },
      },
    });

  } catch (error) {
    console.error("❌ Get single test trend error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};