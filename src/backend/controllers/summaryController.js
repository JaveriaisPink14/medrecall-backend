import { SymptomLog } from "../models/SymptomLog.js";
import { Dose } from "../models/Dose.js";  // ✅ FIXED: Use Dose.js (not DoseSchema.js)
import { Medication } from "../models/Medication.js";
import { User } from "../models/Users.js";

// ============================
// GENERATE VISIT SUMMARY
// ============================
export const generateVisitSummary = async (req, res) => {
  try {
    const userId = req.user._id;
    const { startDate, endDate } = req.query;

    // Validate date range
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "startDate and endDate are required",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    if (start > end) {
      return res.status(400).json({
        success: false,
        message: "startDate must be before endDate",
      });
    }

    // ============================
    // 1. GET PATIENT INFO
    // ============================
    const patient = await User.findById(userId)
      .select("firstName lastName dateOfBirth gender email phone");

    // ============================
    // 2. GET SYMPTOM DATA
    // ============================
    const symptoms = await SymptomLog.find({
      userId,
      isActive: true,
      deletedAt: null,
      loggedAt: { $gte: start, $lte: end },
    }).sort({ loggedAt: 1 });

    // ============================
    // 3. GET DOSE DATA
    // ============================
    const doses = await Dose.find({
      userId,
      deletedAt: null,
      scheduledAt: { $gte: start, $lte: end },
    });

    // ============================
    // 4. GET MEDICATION DATA
    // ============================
    const medications = await Medication.find({
      userId,
      active: true,
      deletedAt: null,
    });

    // ============================
    // 5. BUILD SYMPTOM SUMMARY
    // ============================
    const symptomSummary = buildSymptomSummary(symptoms, start, end);

    // ============================
    // 6. BUILD MEDICATION SUMMARY
    // ============================
    const medicationSummary = buildMedicationSummary(medications);

    // ============================
    // 7. BUILD ADHERENCE SUMMARY
    // ============================
    const adherenceSummary = buildAdherenceSummary(doses, medications);

    // ============================
    // 8. BUILD KEY FINDINGS
    // ============================
    const keyFindings = buildKeyFindings(symptomSummary, adherenceSummary);

    // ============================
    // 9. SEND RESPONSE
    // ============================
    res.status(200).json({
      success: true,
      data: {
        patient: {
          id: patient._id,
          name: `${patient.firstName} ${patient.lastName}`,
          age: patient.getAge ? patient.getAge() : null,
          gender: patient.gender,
          email: patient.email,
          phone: patient.phone,
        },
        dateRange: {
          start: start.toISOString(),
          end: end.toISOString(),
          totalDays: Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1,
        },
        symptomSummary,
        medicationSummary,
        adherence: adherenceSummary,
        keyFindings,
        generatedAt: new Date().toISOString(),
      },
    });

  } catch (error) {
    console.error("❌ Generate summary error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// HELPER: BUILD SYMPTOM SUMMARY
// ============================
const buildSymptomSummary = (symptoms, start, end) => {
  const total = symptoms.length;

  if (total === 0) {
    return {
      totalSymptoms: 0,
      averageSeverity: 0,
      highestSeverity: 0,
      lowestSeverity: 0,
      mostFrequentSymptoms: [],
      severityTrend: "no-data",
      symptomsByWeek: [],
    };
  }

  // Calculate severity stats
  const severities = symptoms.map(s => s.intensity || s.severity || 0);
  const avgSeverity = severities.reduce((a, b) => a + b, 0) / severities.length;
  const highest = Math.max(...severities);
  const lowest = Math.min(...severities);

  // Most frequent symptoms
  const symptomCounts = {};
  symptoms.forEach(s => {
    const name = s.symptomName || s.symptom || "Unknown";
    symptomCounts[name] = symptomCounts[name] || { count: 0, totalSeverity: 0 };
    symptomCounts[name].count += 1;
    symptomCounts[name].totalSeverity += (s.intensity || s.severity || 0);
  });

  const mostFrequent = Object.entries(symptomCounts)
    .map(([name, data]) => ({
      name,
      count: data.count,
      avgSeverity: Math.round((data.totalSeverity / data.count) * 10) / 10,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Determine trend
  let trend = "stable";
  if (symptoms.length >= 2) {
    const firstHalf = symptoms.slice(0, Math.floor(symptoms.length / 2));
    const secondHalf = symptoms.slice(Math.floor(symptoms.length / 2));
    const firstAvg = firstHalf.reduce((sum, s) => sum + (s.intensity || s.severity || 0), 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, s) => sum + (s.intensity || s.severity || 0), 0) / secondHalf.length;
    
    if (secondAvg < firstAvg * 0.9) trend = "improving";
    else if (secondAvg > firstAvg * 1.1) trend = "worsening";
    else trend = "stable";
  }

  // Symptoms by week
  const weeks = [];
  const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  const numWeeks = Math.ceil(totalDays / 7);
  
  for (let i = 0; i < numWeeks; i++) {
    const weekStart = new Date(start);
    weekStart.setDate(weekStart.getDate() + i * 7);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const weekSymptoms = symptoms.filter(s => 
      s.loggedAt >= weekStart && s.loggedAt <= weekEnd
    );

    const weekCount = weekSymptoms.length;
    const weekAvg = weekCount > 0 
      ? weekSymptoms.reduce((sum, s) => sum + (s.intensity || s.severity || 0), 0) / weekCount
      : 0;

    weeks.push({
      week: i + 1,
      count: weekCount,
      avgSeverity: Math.round(weekAvg * 10) / 10,
    });
  }

  return {
    totalSymptoms: total,
    averageSeverity: Math.round(avgSeverity * 10) / 10,
    highestSeverity: highest,
    lowestSeverity: lowest,
    mostFrequentSymptoms: mostFrequent,
    severityTrend: trend,
    symptomsByWeek: weeks,
  };
};

// ============================
// HELPER: BUILD MEDICATION SUMMARY
// ============================
const buildMedicationSummary = (medications) => {
  return {
    totalMedications: medications.length,
    activeMedications: medications.filter(m => m.status === "active").length,
    medications: medications.map(m => ({
      name: m.name,
      doseAmount: m.dosage?.amount || 0,
      unit: m.dosage?.unit || "mg",
      frequency: m.schedule?.frequency || "once-daily",
      scheduleTimes: m.schedule?.times || [],
      status: m.status || "active",
    })),
  };
};

// ============================
// HELPER: BUILD ADHERENCE SUMMARY
// ============================
const buildAdherenceSummary = (doses, medications) => {
  const total = doses.length;
  const taken = doses.filter(d => d.status === "taken").length;
  const missed = doses.filter(d => d.status === "missed").length;
  const skipped = doses.filter(d => d.status === "skipped").length;

  const adherenceRate = total > 0 ? Math.round((taken / total) * 100) : 0;

  // By medication
  const byMedication = medications.map(med => {
    const medDoses = doses.filter(d => d.medicationId.toString() === med._id.toString());
    const medTotal = medDoses.length;
    const medTaken = medDoses.filter(d => d.status === "taken").length;
    
    return {
      name: med.name,
      totalDoses: medTotal,
      taken: medTaken,
      missed: medDoses.filter(d => d.status === "missed").length,
      adherenceRate: medTotal > 0 ? Math.round((medTaken / medTotal) * 100) : 0,
    };
  });

  return {
    totalDoses: total,
    taken,
    missed,
    skipped,
    adherenceRate,
    byMedication,
  };
};

// ============================
// HELPER: BUILD KEY FINDINGS
// ============================
const buildKeyFindings = (symptomSummary, adherenceSummary) => {
  const findings = [];

  // Most frequent symptom
  if (symptomSummary.mostFrequentSymptoms.length > 0) {
    const top = symptomSummary.mostFrequentSymptoms[0];
    findings.push({
      type: "info",
      description: `Most frequent symptom: "${top.name}" (${top.count} occurrences, avg severity ${top.avgSeverity}/10)`,
      severity: "medium",
    });
  }

  // High severity
  if (symptomSummary.highestSeverity >= 8) {
    findings.push({
      type: "warning",
      description: `Highest severity recorded: ${symptomSummary.highestSeverity}/10`,
      severity: "high",
    });
  }

  // Low adherence
  if (adherenceSummary.adherenceRate < 70) {
    findings.push({
      type: "warning",
      description: `Low medication adherence: ${adherenceSummary.adherenceRate}% (below 70%)`,
      severity: "high",
    });
  } else if (adherenceSummary.adherenceRate < 85) {
    findings.push({
      type: "info",
      description: `Medication adherence: ${adherenceSummary.adherenceRate}% (could be improved)`,
      severity: "medium",
    });
  } else if (adherenceSummary.adherenceRate >= 85) {
    findings.push({
      type: "improvement",
      description: `Good medication adherence: ${adherenceSummary.adherenceRate}%`,
      severity: "low",
    });
  }

  // Total symptoms
  if (symptomSummary.totalSymptoms > 30) {
    findings.push({
      type: "warning",
      description: `High number of symptoms recorded: ${symptomSummary.totalSymptoms} in this period`,
      severity: "high",
    });
  }

  // Trend
  if (symptomSummary.severityTrend === "improving") {
    findings.push({
      type: "improvement",
      description: "Symptom severity is improving over time",
      severity: "low",
    });
  } else if (symptomSummary.severityTrend === "worsening") {
    findings.push({
      type: "warning",
      description: "Symptom severity is worsening over time",
      severity: "high",
    });
  }

  return findings;
};