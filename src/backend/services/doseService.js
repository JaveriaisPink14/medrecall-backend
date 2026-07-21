import { Dose } from "../models/Dose.js";
import { Medication } from "../models/Medication.js";

// ============================
// GENERATE DOSES FOR MEDICATION
// ============================
export const generateDosesForMedication = async (medicationId, days = 30) => {
  try {
    const medication = await Medication.findById(medicationId);
    if (!medication) {
      throw new Error("Medication not found");
    }
    
    // Check if medication is active
    if (!medication.active || medication.status !== "active") {
      return { generated: 0, message: "Medication is not active" };
    }
    
    // Get existing doses
    const existingDoses = await Dose.find({
      medicationId,
      deletedAt: null,
    });
    
    // Create a set of existing scheduled times
    const existingTimes = new Set(
      existingDoses.map(d => d.scheduledAt.getTime())
    );
    
    // Calculate date range
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);
    
    // Get schedule
    const times = medication.schedule.times || [];
    const daysOfWeek = medication.schedule.daysOfWeek || [0, 1, 2, 3, 4, 5, 6];
    
    if (times.length === 0) {
      return { generated: 0, message: "No scheduled times" };
    }
    
    let generated = 0;
    const dosesToCreate = [];
    
    // Loop through each day
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      // Check if dose should be generated on this day
      const dayOfWeek = d.getDay();
      if (!daysOfWeek.includes(dayOfWeek)) continue;
      
      // Check if date is within medication schedule
      if (medication.schedule.startDate && d < medication.schedule.startDate) continue;
      if (medication.schedule.endDate && d > medication.schedule.endDate) continue;
      
      // Generate dose for each time
      for (const time of times) {
        const [hours, minutes] = time.split(":").map(Number);
        const scheduledAt = new Date(d);
        scheduledAt.setHours(hours, minutes, 0, 0);
        
        // Skip if dose already exists
        if (existingTimes.has(scheduledAt.getTime())) continue;
        
        dosesToCreate.push({
          medicationId: medication._id,
          userId: medication.userId,
          scheduledAt: scheduledAt,
          status: "scheduled",
          amount: medication.dosage.amount,
          unit: medication.dosage.unit,
          source: "system",
        });
        
        generated++;
      }
    }
    
    // Bulk insert doses
    if (dosesToCreate.length > 0) {
      await Dose.insertMany(dosesToCreate);
    }
    
    return {
      generated,
      total: dosesToCreate.length,
      message: `${generated} doses generated for ${medication.name}`,
    };
    
  } catch (error) {
    console.error("❌ Generate doses error:", error);
    throw error;
  }
};

// ============================
// GENERATE DOSES FOR ALL MEDICATIONS
// ============================
export const generateDosesForAllMedications = async () => {
  try {
    const medications = await Medication.find({
      active: true,
      status: "active",
      deletedAt: null,
    });
    
    const results = [];
    for (const med of medications) {
      const result = await generateDosesForMedication(med._id);
      results.push({
        medicationName: med.name,
        ...result,
      });
    }
    
    return results;
    
  } catch (error) {
    console.error("❌ Generate doses for all error:", error);
    throw error;
  }
};

// ============================
// GENERATE DOSES FOR USER
// ============================
export const generateDosesForUser = async (userId) => {
  try {
    const medications = await Medication.find({
      userId,
      active: true,
      status: "active",
      deletedAt: null,
    });
    
    const results = [];
    for (const med of medications) {
      const result = await generateDosesForMedication(med._id);
      results.push({
        medicationName: med.name,
        ...result,
      });
    }
    
    return results;
    
  } catch (error) {
    console.error("❌ Generate doses for user error:", error);
    throw error;
  }
};