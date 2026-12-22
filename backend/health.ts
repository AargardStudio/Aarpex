import type { Express } from "express";

export function registerHealth(app: Express) {
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      hasApiKey: !!process.env.GEMINI_API_KEY,
      hasOpenAiKey: !!process.env.OPENAI_API_KEY,
      timestamp: new Date().toISOString(),
    });
  });
}
