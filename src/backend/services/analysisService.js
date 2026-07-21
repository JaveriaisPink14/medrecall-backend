import { Dose } from "../models/Doseschema.js";
import { SymptomLog } from "../models/SymptomLog.js";
import { Medication } from "../models/Medication.js";

// ============================
// ANALYZE MEDICATION TIMING
// ============================
export const analyzeMedicationTiming = async (userId, medicationId, proposedTiming) => {
  try {
    // 1. Get medication details
    const medication = await Medication.findById(medicationId);
    if (!medication) {
      throw new Error("Medication not found");
    }
    
    // 2. Get all dose logs for this medication
const doses = await Dose.find({
      userId,
      medicationId,
      status: "taken"
    }).sort({ scheduledTime: -1 });
    
    if (doses.length < 5) {
      return {
        canAnalyze: false,
        message: "Not enough data. Need at least 5 doses to analyze.",
        dataPoints: doses.length,
      };
    }
    
    // 3. Group doses by time of day
    const morningDoses = doses.filter(d => {
      const hour = new Date(d.scheduledTime).getHours();
      return hour >= 6 && hour < 12;
    });
    
    const afternoonDoses = doses.filter(d => {
      const hour = new Date(d.scheduledTime).getHours();
      return hour >= 12 && hour < 17;
    });
    
    const eveningDoses = doses.filter(d => {
      const hour = new Date(d.scheduledTime).getHours();
      return hour >= 17 && hour < 22;
    });
    
    const nightDoses = doses.filter(d => {
      const hour = new Date(d.scheduledTime).getHours();
      return hour >= 22 || hour < 6;
    });
    
    // 4. Calculate effectiveness by time
    const getAvgEffectiveness = (doseArray) => {
      if (doseArray.length === 0) return null;
      const total = doseArray.reduce((sum, d) => sum + (d.response?.effectiveness || 0), 0);
      return total / doseArray.length;
    };
    
    const morningEffectiveness = getAvgEffectiveness(morningDoses);
    const afternoonEffectiveness = getAvgEffectiveness(afternoonDoses);
    const eveningEffectiveness = getAvgEffectiveness(eveningDoses);
    const nightEffectiveness = getAvgEffectiveness(nightDoses);
    
    // 5. Find best time
    const timeSlots = [
      { name: "Morning (6-12)", value: morningEffectiveness, count: morningDoses.length },
      { name: "Afternoon (12-5)", value: afternoonEffectiveness, count: afternoonDoses.length },
      { name: "Evening (5-10)", value: eveningEffectiveness, count: eveningDoses.length },
      { name: "Night (10-6)", value: nightEffectiveness, count: nightDoses.length },
    ];
    
    const validSlots = timeSlots.filter(s => s.value !== null && s.count >= 2);
    
    if (validSlots.length < 2) {
      return {
        canAnalyze: false,
        message: "Need more data for comparison. Try taking medication at different times.",
        dataPoints: doses.length,
      };
    }
    
    const bestSlot = validSlots.reduce((a, b) => (a.value > b.value) ? a : b);
    
    // 6. Generate recommendation
    const currentHour = new Date().getHours();
    let recommendedTime = "";
    
    if (bestSlot.name === "Morning (6-12)") recommendedTime = "06:00";
    else if (bestSlot.name === "Afternoon (12-5)") recommendedTime = "14:00";
    else if (bestSlot.name === "Evening (5-10)") recommendedTime = "20:00";
    else if (bestSlot.name === "Night (10-6)") recommendedTime = "22:00";
    
    // 7. Create prediction
    const proposedEffectiveness = bestSlot.value;
    const currentEffectiveness = validSlots[0].value; // current default
    
    const improvement = ((proposedEffectiveness - currentEffectiveness) / currentEffectiveness) * 100;
    
    return {
      canAnalyze: true,
      dataPoints: doses.length,
      currentEffectiveness: Math.round(currentEffectiveness * 10) / 10,
      proposedEffectiveness: Math.round(proposedEffectiveness * 10) / 10,
      improvement: Math.round(improvement * 10) / 10,
      recommendedTime: recommendedTime,
      recommendation: `Based on ${doses.length} past doses, taking medication at ${recommendedTime} showed ${Math.round(improvement)}% better effectiveness.`,
      riskLevel: improvement > 30 ? "high" : improvement > 10 ? "medium" : "low",
      confidence: Math.min(100, Math.round((doses.length / 10) * 100)),
    };
    
  } catch (error) {
    console.error("❌ Analyze medication timing error:", error);
    throw error;
  }
};

// ============================
// ANALYZE LIFESTYLE FACTOR
// ============================
export const analyzeLifestyleFactor = async (userId, factor, currentValue, proposedValue) => {
  try {
    // Get symptom logs with lifestyle data
    const symptoms = await SymptomLog.find({
      userId,
      "lifestyleFactors": { $exists: true },
    }).sort({ timestamp: -1 });
    
    if (symptoms.length < 10) {
      return {
        canAnalyze: false,
        message: "Not enough data. Need at least 10 symptom logs to analyze.",
        dataPoints: symptoms.length,
      };
    }
    
    // Filter by factor
    const factorMap = {
      "sleep": "sleepHours",
      "stress": "stressLevel",
      "exercise": "exercise",
      "diet": "diet.foodQuality",
      "mood": "mood",
    };
    
    const factorKey = factorMap[factor];
    if (!factorKey) {
      throw new Error(`Invalid factor: ${factor}`);
    }
    
    // Split data into two groups
    const currentGroup = [];
    const proposedGroup = [];
    
    symptoms.forEach(symptom => {
      const value = getNestedValue(symptom.lifestyleFactors, factorKey);
      if (value === null || value === undefined) return;
      
      if (factor === "sleep") {
        // Sleep: currentValue = less sleep, proposedValue = more sleep
        if (value <= parseInt(currentValue)) {
          currentGroup.push(symptom);
        } else if (value >= parseInt(proposedValue)) {
          proposedGroup.push(symptom);
        }
      } else if (factor === "stress") {
        // Stress: currentValue = high stress, proposedValue = low stress
        if (value >= parseInt(currentValue)) {
          currentGroup.push(symptom);
        } else if (value <= parseInt(proposedValue)) {
          proposedGroup.push(symptom);
        }
      } else {
        // For other factors
        if (value <= parseInt(currentValue)) {
          currentGroup.push(symptom);
        } else if (value >= parseInt(proposedValue)) {
          proposedGroup.push(symptom);
        }
      }
    });
    
    if (currentGroup.length < 3 || proposedGroup.length < 3) {
      return {
        canAnalyze: false,
        message: "Need more data for comparison. Current group: ${currentGroup.length}, Proposed group: ${proposedGroup.length}",
        dataPoints: symptoms.length,
      };
    }
    
    // Calculate average severity
    const avgSeverity = (group) => {
      const total = group.reduce((sum, s) => sum + s.severity, 0);
      return total / group.length;
    };
    
    const currentAvg = avgSeverity(currentGroup);
    const proposedAvg = avgSeverity(proposedGroup);
    const improvement = ((currentAvg - proposedAvg) / currentAvg) * 100;
    
    return {
      canAnalyze: true,
      dataPoints: symptoms.length,
      currentSeverity: Math.round(currentAvg * 10) / 10,
      proposedSeverity: Math.round(proposedAvg * 10) / 10,
      improvement: Math.round(improvement * 10) / 10,
      recommendation: `Based on ${symptoms.length} symptom logs, ${factor} improvement showed ${Math.round(improvement)}% reduction in symptoms.`,
      riskLevel: improvement > 30 ? "high" : improvement > 10 ? "medium" : "low",
      confidence: Math.min(100, Math.round((symptoms.length / 20) * 100)),
    };
    
  } catch (error) {
    console.error("❌ Analyze lifestyle factor error:", error);
    throw error;
  }
};

// ============================
// GET NESTED VALUE
// ============================
const getNestedValue = (obj, path) => {
  const parts = path.split('.');
  let current = obj;
  for (const part of parts) {
    if (current === null || current === undefined) return null;
    current = current[part];
  }
  return current;
};

// ============================
// RUN FULL SIMULATION
// ============================
export const runSimulation = async (userId, simulationData) => {
  try {
    const { type, medicationId, proposedTiming, factor, currentValue, proposedValue } = simulationData;
    
    let result;
    
    if (type === "medication-timing") {
      result = await analyzeMedicationTiming(userId, medicationId, proposedTiming);
    } else if (type === "lifestyle-change") {
      result = await analyzeLifestyleFactor(userId, factor, currentValue, proposedValue);
    } else {
      throw new Error(`Unknown simulation type: ${type}`);
    }
    
    return result;
    
  } catch (error) {
    console.error("❌ Run simulation error:", error);
    throw error;
  }
};