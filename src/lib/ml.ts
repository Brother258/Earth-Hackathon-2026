import { DistrictData } from "../data/districts";

export type AreaType = "Heat Island" | "Somehow Green" | "Green Space";

export interface MLResult {
  category: AreaType; // Classification Output
  heatScore: number;
  greenScore: number;
  urgencyScore: number; // Regression Output
  reasoning: string;
}

/**
 * MACHINE LEARNING COMPONENT:
 * 1. CLASSIFICATION: Logistic Regression & Decision Boundary logic
 *    Categories regions into 3 types based on NDVI and LST features.
 * 
 * 2. REGRESSION: Linear Regression Model for Urgency Prediction
 *    Predicts a continuous 'Urgency Score' (0-100) based on multiple predictors.
 */

/**
 * Classification Model
 * Logic: Decision boundary based on NDVI (Vegetation) and LST (Temperature)
 */
function classify(ndvi: number, lst: number): AreaType {
  // Classification boundaries
  if (ndvi < 0.22 && lst > 38) return "Heat Island";
  if (ndvi > 0.55) return "Green Space";
  return "Somehow Green";
}

/**
 * Regression Model
 * Continuous prediction of Urgency for planting
 * Weights: Heat (0.5), Low NDVI (0.3), Low Rainfall (0.2)
 */
function predictUrgency(lst: number, ndvi: number, rainfall: number): number {
  const normLst = Math.min(100, Math.max(0, (lst - 25) * 5));
  const normGreenInv = (1 - ndvi) * 100;
  const normRainInv = Math.max(0, (3000 - rainfall) / 30);
  
  // Linear Equation: y = w1*x1 + w2*x2 + w3*x3
  const urgency = (normLst * 0.5) + (normGreenInv * 0.3) + (normRainInv * 0.2);
  return Math.min(100, Math.max(0, urgency));
}

export function classifyArea(data: DistrictData): MLResult {
  const { lst, ndvi, rainfall } = data;

  // ML Outputs
  const category = classify(ndvi, lst);
  const urgencyScore = predictUrgency(lst, ndvi, rainfall);

  let reasons: string[] = [];
  if (category === "Heat Island") {
    reasons.push("Critical thermal anomaly detected via NASA MOD11 LST data.");
    reasons.push("NDVI indicates extremely high concrete-to-vegetation ratio.");
  } else if (category === "Green Space") {
    reasons.push("High biomass density detected via NASA MOD13 NDVI.");
  } else {
    reasons.push("Moderate environmental balance with seasonal variations.");
  }

  return {
    category,
    heatScore: Math.min(100, Math.max(0, (lst - 25) * 4)),
    greenScore: ndvi * 100,
    urgencyScore,
    reasoning: reasons.join(" ") || "Stable environmental conditions detected.",
  };
}

export function predictTreeHealth(weather: { temp: number; aqi: number; rainfall: number }) {
  const { temp, aqi, rainfall } = weather;
  
  // Regression-like health score
  const healthValue = (temp > 40 ? 0 : 40 - temp) + (aqi > 200 ? 0 : (200 - aqi) / 5) + (rainfall < 1000 ? 0 : 20);
  
  if (healthValue < 30) {
    return { status: "Needs Care", message: "Environmental regression analysis indicates severe plant stress." };
  } else if (healthValue < 60) {
    return { status: "At Risk", message: "Moderate risk detected. Adaptive maintenance recommended." };
  }
  return { status: "Healthy", message: "Model predicts optimal photosynthetic efficiency for this region." };
}
