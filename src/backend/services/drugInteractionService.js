// ✅ No import needed - fetch is built-in in Node.js 18+

// ============================
// INTERACTION DATA SOURCE - RxCheck (Free)
// ============================
const RXCHECK_API = "https://rxcheck.dev/api";

/**
 * Check drug interactions for a list of medications
 * @param {Array} medications - List of medication names
 * @returns {Object} - Interaction results
 */
export const checkDrugInteractions = async (medications) => {
  try {
    const results = {
      totalDrugs: medications.length,
      pairs: [],
      summary: {
        high: 0,
        moderate: 0,
        low: 0,
        none: 0,
      },
      warnings: [],
    };

    // Generate all unique pairs
    const pairs = [];
    for (let i = 0; i < medications.length; i++) {
      for (let j = i + 1; j < medications.length; j++) {
        pairs.push({
          drugA: medications[i],
          drugB: medications[j],
        });
      }
    }

    // Check each pair
    for (const pair of pairs) {
      const interaction = await checkPairInteraction(pair.drugA, pair.drugB);
      
      const result = {
        drugA: pair.drugA,
        drugB: pair.drugB,
        severity: interaction.severity || "none",
        description: interaction.description || "No known interactions",
        management: interaction.management || "No special precautions needed",
        canTakeTogether: interaction.canTakeTogether !== false,
      };

      results.pairs.push(result);

      // Update summary
      if (result.severity === "high") {
        results.summary.high++;
        results.warnings.push({
          type: "high",
          message: `🔴 HIGH: ${result.drugA} + ${result.drugB} - ${result.description}`,
          pair: result,
        });
      } else if (result.severity === "moderate") {
        results.summary.moderate++;
        results.warnings.push({
          type: "moderate",
          message: `⚠️ MODERATE: ${result.drugA} + ${result.drugB} - ${result.description}`,
          pair: result,
        });
      } else if (result.severity === "low") {
        results.summary.low++;
      } else {
        results.summary.none++;
      }
    }

    return results;

  } catch (error) {
    console.error("❌ Drug interaction check error:", error);
    throw error;
  }
};

// ============================
// CHECK PAIR INTERACTION USING RXCHECK
// ============================
const checkPairInteraction = async (drugA, drugB) => {
  try {
    // Normalize drug names
    const normalizedA = normalizeDrugName(drugA);
    const normalizedB = normalizeDrugName(drugB);

    // Query RxCheck API using built-in fetch
    const response = await fetch(
      `${RXCHECK_API}/interaction?drug1=${encodeURIComponent(normalizedA)}&drug2=${encodeURIComponent(normalizedB)}`
    );

    if (!response.ok) {
      // Fallback to local database if API fails
      return getLocalInteraction(normalizedA, normalizedB);
    }

    const data = await response.json();

    return {
      severity: data.severity || "none",
      description: data.description || "No interaction found",
      management: data.management || "No special precautions",
      canTakeTogether: data.canTakeTogether !== false,
    };

  } catch (error) {
    console.log("⚠️ API fallback, using local database");
    return getLocalInteraction(drugA, drugB);
  }
};

// ============================
// NORMALIZE DRUG NAME
// ============================
const normalizeDrugName = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s*\([^)]*\)/g, '') // Remove (ER), (XR), etc.
    .replace(/\s+/g, ' ')
    .trim();
};

// ============================
// LOCAL INTERACTION DATABASE (Fallback)
// ============================
const getLocalInteraction = (drugA, drugB) => {
  const normalizedA = normalizeDrugName(drugA);
  const normalizedB = normalizeDrugName(drugB);

  const interactions = {
    "warfarin:aspirin": {
      severity: "high",
      description: "Increased bleeding risk due to combined anticoagulant effects",
      management: "Avoid combination or monitor INR closely",
      canTakeTogether: false,
    },
    "warfarin:metformin": {
      severity: "moderate",
      description: "May increase anticoagulant effect",
      management: "Monitor INR levels regularly",
      canTakeTogether: true,
    },
    "warfarin:ibuprofen": {
      severity: "high",
      description: "Increased bleeding risk",
      management: "Avoid NSAIDs with warfarin",
      canTakeTogether: false,
    },
    "metformin:aspirin": {
      severity: "none",
      description: "No known interactions",
      management: "No special precautions needed",
      canTakeTogether: true,
    },
    "aspirin:ibuprofen": {
      severity: "moderate",
      description: "Increased risk of gastrointestinal bleeding",
      management: "Avoid concurrent use",
      canTakeTogether: false,
    },
    "lisinopril:spironolactone": {
      severity: "moderate",
      description: "Increased risk of hyperkalemia",
      management: "Monitor potassium levels",
      canTakeTogether: true,
    },
    "digoxin:furosemide": {
      severity: "moderate",
      description: "May increase digoxin toxicity risk",
      management: "Monitor digoxin levels",
      canTakeTogether: true,
    },
  };

  const key1 = `${normalizedA}:${normalizedB}`;
  const key2 = `${normalizedB}:${normalizedA}`;

  const interaction = interactions[key1] || interactions[key2];

  if (interaction) {
    return interaction;
  }

  return {
    severity: "none",
    description: "No known interactions found",
    management: "No special precautions needed",
    canTakeTogether: true,
  };
};

// ============================
// GET DRUG INTERACTION SUMMARY
// ============================
export const getInteractionSummary = async (medications) => {
  const results = await checkDrugInteractions(medications);

  return {
    summary: results.summary,
    warnings: results.warnings,
    pairs: results.pairs,
  };
};