import * as db from "./db";
import { nanoid } from "nanoid";

async function seed() {
  console.log("Seeding analytics data...");
  
  const domains = [
    "transportation", "safety", "health", "environment", 
    "energy", "waste", "education", "citizen_services"
  ];

  for (const domain of domains) {
    // Seed KPIs
    await db.insertKPI({
      domain,
      metricName: "Efficiency",
      metricValue: (Math.random() * 100).toFixed(2),
      unit: "%",
    });

    // Seed Predictions
    await db.insertPrediction({
      domain,
      metricName: "Projected Demand",
      predictedValue: (Math.random() * 1000).toFixed(2),
      lowerBound: "800",
      upperBound: "1200",
      confidenceInterval: "95",
      forecastDate: new Date(Date.now() + 86400000 * 30)
    });

    // Seed Anomalies
    await db.insertAnomaly({
      domain,
      metricName: "Incident Spike",
      anomalyType: "spike",
      detectedValue: "85",
      expectedValue: "20",
      severity: "critical",
      description: "Unusual increase in reported incidents detected in central district."
    });

    // Seed Recommendations
    await db.insertRecommendation({
      domain,
      title: `Optimize ${domain} Resources`,
      description: `Based on AI analysis, we recommend reallocating resources to the north district to handle the ${domain} spike.`,
      actionType: "optimization",
      priority: "high",
      status: "pending"
    });
  }

  console.log("Seeding complete!");
}

seed().catch(console.error);
