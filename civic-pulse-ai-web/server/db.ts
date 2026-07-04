import { eq } from "drizzle-orm";
import { desc, gte, lte, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  kpiSnapshots, 
  predictions, 
  anomalies, 
  recommendations, 
  chatHistory,
  analyticsEvents 
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Analytics Queries
 */

export async function getLatestKPIs(domain?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (domain) {
    return db
      .select()
      .from(kpiSnapshots)
      .where(eq(kpiSnapshots.domain, domain))
      .orderBy(desc(kpiSnapshots.timestamp))
      .limit(100);
  }
  
  return db
    .select()
    .from(kpiSnapshots)
    .orderBy(desc(kpiSnapshots.timestamp))
    .limit(100);
}

export async function getKPIsByDomain(domain: string, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  
  return db
    .select()
    .from(kpiSnapshots)
    .where(eq(kpiSnapshots.domain, domain))
    .orderBy(desc(kpiSnapshots.timestamp))
    .limit(limit);
}

export async function getPredictions(domain: string, limit = 30) {
  const db = await getDb();
  if (!db) return [];
  
  return db
    .select()
    .from(predictions)
    .where(eq(predictions.domain, domain))
    .orderBy(desc(predictions.forecastDate))
    .limit(limit);
}

export async function getAnomalies(domain?: string, severity?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (domain && severity) {
    return db
      .select()
      .from(anomalies)
      .where(and(eq(anomalies.domain, domain), eq(anomalies.severity, severity as any)))
      .orderBy(desc(anomalies.detectedAt))
      .limit(50);
  } else if (domain) {
    return db
      .select()
      .from(anomalies)
      .where(eq(anomalies.domain, domain))
      .orderBy(desc(anomalies.detectedAt))
      .limit(50);
  } else if (severity) {
    return db
      .select()
      .from(anomalies)
      .where(eq(anomalies.severity, severity as any))
      .orderBy(desc(anomalies.detectedAt))
      .limit(50);
  }
  
  return db
    .select()
    .from(anomalies)
    .orderBy(desc(anomalies.detectedAt))
    .limit(50);
}

export async function getRecommendations(domain?: string, priority?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (domain && priority) {
    return db
      .select()
      .from(recommendations)
      .where(and(eq(recommendations.domain, domain), eq(recommendations.priority, priority as any)))
      .orderBy(desc(recommendations.createdAt))
      .limit(50);
  } else if (domain) {
    return db
      .select()
      .from(recommendations)
      .where(eq(recommendations.domain, domain))
      .orderBy(desc(recommendations.createdAt))
      .limit(50);
  } else if (priority) {
    return db
      .select()
      .from(recommendations)
      .where(eq(recommendations.priority, priority as any))
      .orderBy(desc(recommendations.createdAt))
      .limit(50);
  }
  
  return db
    .select()
    .from(recommendations)
    .orderBy(desc(recommendations.createdAt))
    .limit(50);
}

export async function getChatHistory(userId: number, sessionId?: string, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  
  if (sessionId) {
    return db
      .select()
      .from(chatHistory)
      .where(and(eq(chatHistory.userId, userId), eq(chatHistory.sessionId, sessionId)))
      .orderBy(desc(chatHistory.createdAt))
      .limit(limit);
  }
  
  return db
    .select()
    .from(chatHistory)
    .where(eq(chatHistory.userId, userId))
    .orderBy(desc(chatHistory.createdAt))
    .limit(limit);
}

export async function insertKPI(data: typeof kpiSnapshots.$inferInsert) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(kpiSnapshots).values(data);
  return result;
}

export async function insertAnomaly(data: typeof anomalies.$inferInsert) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(anomalies).values(data);
  return result;
}

export async function insertRecommendation(data: typeof recommendations.$inferInsert) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(recommendations).values(data);
  return result;
}

export async function insertChatMessage(data: typeof chatHistory.$inferInsert) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(chatHistory).values(data);
  return result;
}
export async function insertPrediction(data: typeof predictions.$inferInsert) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(predictions).values(data);
  return result;
}

export async function updateRecommendationStatus(id: number, status: "pending" | "in_progress" | "completed" | "dismissed") {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.update(recommendations)
    .set({ status })
    .where(eq(recommendations.id, id));
  return result;
}
