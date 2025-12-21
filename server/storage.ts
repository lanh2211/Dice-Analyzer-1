import { db } from "./db";
import { sessions, type InsertSession, type Session } from "@shared/schema";
import { eq, desc, count, sql } from "drizzle-orm";

export interface IStorage {
  getSessions(): Promise<Session[]>;
  getLastSession(): Promise<Session | undefined>;
  createSession(session: InsertSession): Promise<Session>;
  getSessionsByHour(hour: string, limit: number): Promise<Session[]>;
  getStats(): Promise<{ total: number; wins: number; losses: number; winRate: number }>;
  getNextPrediction(): Promise<{ prediction: "T" | "X"; confidence: number }>;
  getNextSessionId(): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  async getSessions(): Promise<Session[]> {
    return await db.select().from(sessions).orderBy(desc(sessions.sessionId)).limit(100);
  }

  async getLastSession(): Promise<Session | undefined> {
    const [last] = await db.select().from(sessions).orderBy(desc(sessions.sessionId)).limit(1);
    return last;
  }

  async createSession(session: InsertSession): Promise<Session> {
    const [newSession] = await db.insert(sessions).values(session).onConflictDoNothing({ target: sessions.sessionId }).returning();
    return newSession;
  }

  async getSessionsByHour(hour: string, limit: number): Promise<Session[]> {
    return await db.select()
      .from(sessions)
      .where(eq(sessions.hour, hour))
      .orderBy(desc(sessions.sessionId))
      .limit(limit);
  }

  async getStats(): Promise<{ total: number; wins: number; losses: number; winRate: number }> {
    const all = await db.select().from(sessions);
    const total = all.length;
    // Normalize outcome comparison: strip whitespace and convert to uppercase
    const wins = all.filter(s => (s.outcome?.trim().toUpperCase() || "") === "WIN").length;
    const losses = all.filter(s => (s.outcome?.trim().toUpperCase() || "") === "LOSS").length;
    const winRate = total > 0 ? (wins / total) * 100 : 0;
    
    return { total, wins, losses, winRate };
  }

  async getNextPrediction(): Promise<{ prediction: "T" | "X"; confidence: number }> {
    // Get last 21 results for prediction (matching original design)
    const all = await db.select()
      .from(sessions)
      .orderBy(desc(sessions.sessionId))
      .limit(21);
    
    const tCount = all.filter(s => s.result === "T").length;
    const xCount = all.filter(s => s.result === "X").length;
    
    let prediction: "T" | "X";
    let confidence: number;
    
    // No history - default to T with 0 confidence
    if (tCount + xCount === 0) {
      return { prediction: "T", confidence: 0 };
    }
    
    // Predict opposite of majority (original design)
    if (tCount > xCount) {
      // Majority is T, so predict X
      prediction = "X";
      confidence = (tCount / (tCount + xCount)) * 100;
    } else if (xCount > tCount) {
      // Majority is X, so predict T
      prediction = "T";
      confidence = (xCount / (tCount + xCount)) * 100;
    } else {
      // Tied - 50-50, default to T
      prediction = Math.random() > 0.5 ? "T" : "X";
      confidence = 50;
    }
    
    return { prediction, confidence };
  }

  async getNextSessionId(): Promise<number> {
    const last = await this.getLastSession();
    return last ? last.sessionId + 1 : 1;
  }
}

export const storage = new DatabaseStorage();
