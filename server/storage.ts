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
    const wins = all.filter(s => s.outcome === "Win" || s.outcome === "Thắng").length;
    const losses = all.filter(s => s.outcome === "Loss" || s.outcome === "Thua").length;
    const winRate = total > 0 ? (wins / total) * 100 : 0;
    
    return { total, wins, losses, winRate };
  }

  async getNextPrediction(): Promise<{ prediction: "T" | "X"; confidence: number }> {
    const now = new Date();
    const currentHour = now.getHours().toString().padStart(2, '0') + ":" + now.getMinutes().toString().padStart(2, '0');
    
    const history = await this.getSessionsByHour(currentHour, 50);
    const tCount = history.filter(s => s.result === "T").length;
    const xCount = history.filter(s => s.result === "X").length;
    const total = tCount + xCount;
    
    let prediction: "T" | "X" = tCount > xCount ? "T" : "X";
    
    // Fallback if no history
    if (total === 0) {
      prediction = "T";
      return { prediction, confidence: 0 };
    }
    
    const confidence = total > 0 ? (Math.max(tCount, xCount) / total) * 100 : 0;
    return { prediction, confidence };
  }
}

export const storage = new DatabaseStorage();
