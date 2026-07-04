import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";
import { decimal, datetime, json } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * KPI Snapshots - Real-time key performance indicators across domains
 * Stores time-series data for dashboard metrics
 */
export const kpiSnapshots = mysqlTable("kpi_snapshots", {
  id: int("id").autoincrement().primaryKey(),
  domain: varchar("domain", { length: 50 }).notNull(), // transportation, safety, health, environment, energy, waste, education, citizen_services
  metricName: varchar("metricName", { length: 100 }).notNull(),
  metricValue: decimal("metricValue", { precision: 10, scale: 2 }).notNull(),
  unit: varchar("unit", { length: 50 }),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  source: varchar("source", { length: 100 }), // external API or internal calculation
  metadata: json("metadata"), // Additional context as JSON
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type KPISnapshot = typeof kpiSnapshots.$inferSelect;
export type InsertKPISnapshot = typeof kpiSnapshots.$inferInsert;

/**
 * Predictions - ML model outputs for trend forecasting
 * Stores predicted values with confidence intervals
 */
export const predictions = mysqlTable("predictions", {
  id: int("id").autoincrement().primaryKey(),
  domain: varchar("domain", { length: 50 }).notNull(),
  metricName: varchar("metricName", { length: 100 }).notNull(),
  forecastDate: datetime("forecastDate").notNull(),
  predictedValue: decimal("predictedValue", { precision: 10, scale: 2 }).notNull(),
  confidenceInterval: decimal("confidenceInterval", { precision: 5, scale: 2 }), // Confidence level as percentage
  lowerBound: decimal("lowerBound", { precision: 10, scale: 2 }),
  upperBound: decimal("upperBound", { precision: 10, scale: 2 }),
  modelVersion: varchar("modelVersion", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Prediction = typeof predictions.$inferSelect;
export type InsertPrediction = typeof predictions.$inferInsert;

/**
 * Anomalies - Detected anomalies in real-time data streams
 * Flags unusual patterns for stakeholder attention
 */
export const anomalies = mysqlTable("anomalies", {
  id: int("id").autoincrement().primaryKey(),
  domain: varchar("domain", { length: 50 }).notNull(),
  metricName: varchar("metricName", { length: 100 }).notNull(),
  anomalyType: varchar("anomalyType", { length: 50 }).notNull(), // spike, drop, trend_change, outlier
  severity: mysqlEnum("severity", ["low", "medium", "high", "critical"]).notNull(),
  description: text("description"),
  detectedValue: decimal("detectedValue", { precision: 10, scale: 2 }),
  expectedValue: decimal("expectedValue", { precision: 10, scale: 2 }),
  detectedAt: timestamp("detectedAt").defaultNow().notNull(),
  acknowledged: int("acknowledged").default(0), // 0 = false, 1 = true
  acknowledgedBy: int("acknowledgedBy"), // User ID
  acknowledgedAt: timestamp("acknowledgedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Anomaly = typeof anomalies.$inferSelect;
export type InsertAnomaly = typeof anomalies.$inferInsert;

/**
 * Chat History - Conversational analytics session logs
 * Stores user queries and LLM responses for audit and learning
 */
export const chatHistory = mysqlTable("chat_history", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  sessionId: varchar("sessionId", { length: 64 }).notNull(),
  userMessage: text("userMessage").notNull(),
  assistantResponse: text("assistantResponse"),
  domain: varchar("domain", { length: 50 }), // Domain context if available
  tokensUsed: int("tokensUsed"), // LLM token count
  responseTime: int("responseTime"), // Response time in milliseconds
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ChatHistory = typeof chatHistory.$inferSelect;
export type InsertChatHistory = typeof chatHistory.$inferInsert;

/**
 * Recommendations - AI-generated action items and insights
 * Stores prioritized recommendations for stakeholders
 */
export const recommendations = mysqlTable("recommendations", {
  id: int("id").autoincrement().primaryKey(),
  domain: varchar("domain", { length: 50 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  actionType: varchar("actionType", { length: 50 }).notNull(), // investigate, optimize, alert, forecast
  priority: mysqlEnum("priority", ["low", "medium", "high", "critical"]).notNull(),
  confidence: decimal("confidence", { precision: 5, scale: 2 }), // Confidence level as percentage
  relatedMetrics: json("relatedMetrics"), // Array of metric names
  suggestedAction: text("suggestedAction"),
  status: mysqlEnum("status", ["pending", "in_progress", "completed", "dismissed"]).default("pending"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Recommendation = typeof recommendations.$inferSelect;
export type InsertRecommendation = typeof recommendations.$inferInsert;

/**
 * Analytics Events - Raw event data from external sources
 * Foundation for KPI calculations and anomaly detection
 */
export const analyticsEvents = mysqlTable("analytics_events", {
  id: int("id").autoincrement().primaryKey(),
  domain: varchar("domain", { length: 50 }).notNull(),
  eventType: varchar("eventType", { length: 100 }).notNull(),
  eventData: json("eventData").notNull(), // Flexible JSON payload
  source: varchar("source", { length: 100 }), // API source identifier
  externalId: varchar("externalId", { length: 255 }), // ID from external system
  processedAt: timestamp("processedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
export type InsertAnalyticsEvent = typeof analyticsEvents.$inferInsert;
