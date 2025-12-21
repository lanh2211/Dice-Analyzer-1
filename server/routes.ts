import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

// Background worker Logic
let lastProcessedSessionId = 0;
const ACCESS_TOKEN = ""; // Configurable
const API_URL = "https://taixiu.backend-98423498294223x1.online/api/luckydice/GetSoiCau";

async function fetchAndProcessData() {
  try {
    const response = await fetch(`${API_URL}?access_token=${ACCESS_TOKEN}`);
    if (!response.ok) {
        // console.error("API Error:", response.statusText);
        return;
    }
    const data = await response.json();
    
    if (!Array.isArray(data) || data.length === 0) return;

    // Filter new sessions
    const newSessions = data
      .filter((s: any) => s.SessionId > lastProcessedSessionId)
      .sort((a: any, b: any) => a.CreatedDate.localeCompare(b.CreatedDate));

    for (const session of newSessions) {
      const sessionId = session.SessionId;
      const betSide = session.BetSide;
      const result = (betSide === 1 ? "X" : "T").trim().toUpperCase();
      
      // Calculate prediction
      // Logic: Get last 50 sessions for current HH:MM. Count T vs X. 
      // If T > X predict T, else X.
      
      const now = new Date();
      const currentHour = now.getHours().toString().padStart(2, '0') + ":" + now.getMinutes().toString().padStart(2, '0');
      
      // Get last 21 sessions globally for prediction (matching original design)
      const lastSessions = await storage.getSessions();
      const last21 = lastSessions.slice(0, 21);
      const tCount = last21.filter(s => s.result === "T").length;
      const xCount = last21.filter(s => s.result === "X").length;
      
      let prediction: "T" | "X";
      
      // No history - default to T
      if (tCount + xCount === 0) {
        prediction = "T";
      } else {
        // Predict opposite of majority (original design)
        if (tCount > xCount) {
          prediction = "X"; // Majority is T, so predict X
        } else if (xCount > tCount) {
          prediction = "T"; // Majority is X, so predict T
        } else {
          // Tied - 50-50, random
          prediction = Math.random() > 0.5 ? "T" : "X";
        }
      }

      // Normalize both values before comparison: strip whitespace and uppercase
      const normalizedPrediction = prediction.trim().toUpperCase();
      const normalizedResult = result.trim().toUpperCase();
      const outcome = normalizedPrediction === normalizedResult ? "Win" : "Loss";

      // DEBUG LOG: Print values before saving to catch any format mismatches
      console.log(`📊 DEBUG: predict='${normalizedPrediction}' (raw: '${prediction}'), result='${normalizedResult}' (raw: '${result}'), outcome='${outcome}'`);

      await storage.createSession({
        sessionId,
        createdDate: session.CreatedDate,
        hour: currentHour,
        betSide,
        result,
        prediction,
        outcome
      });

      lastProcessedSessionId = sessionId;
      console.log(`🔥 Phiên mới: ${sessionId} | KQ: ${result} | Dự đoán: ${prediction} | ${outcome === "Win" ? "Thắng" : "Thua"}`);
    }

  } catch (error) {
    console.error("❌ Lỗi Worker:", error);
  }
}

function startWorker() {
  // Initialize lastProcessedSessionId from DB
  storage.getLastSession().then(last => {
    if (last) {
      lastProcessedSessionId = last.sessionId;
    }
    console.log("🚀 Worker đã khởi động. Mã Phiên Cuối:", lastProcessedSessionId);
    
    // Run immediately then interval
    fetchAndProcessData();
    setInterval(fetchAndProcessData, 3000); // 3 seconds
  });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.sessions.list.path, async (req, res) => {
    const sessions = await storage.getSessions();
    res.json(sessions);
  });

  app.get(api.sessions.stats.path, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  app.get(api.sessions.prediction.path, async (req, res) => {
    const prediction = await storage.getNextPrediction();
    res.json(prediction);
  });

  app.get(api.sessions.nextSessionId.path, async (req, res) => {
    const sessionId = await storage.getNextSessionId();
    res.json({ sessionId });
  });

  // Start the background worker
  startWorker();

  return httpServer;
}
