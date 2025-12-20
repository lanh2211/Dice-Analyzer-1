import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").unique().notNull(),
  createdDate: text("created_date"), // Keeping as text to match API flexibility, or parse later
  hour: text("hour"), // HH:MM format
  betSide: integer("bet_side"),
  result: text("result"), // T or X
  prediction: text("prediction"), // T or X
  outcome: text("outcome"), // Win or Lose
  processedAt: timestamp("processed_at").defaultNow(),
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  processedAt: true,
});

export type Session = typeof sessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;

// API Contract Types
export type SessionResponse = Session;
export type SessionsListResponse = Session[];

export interface StatsResponse {
  total: number;
  wins: number;
  losses: number;
  winRate: number;
}
