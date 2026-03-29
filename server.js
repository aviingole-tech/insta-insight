import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { fetchLatestUpdates } from "./src/fetchUpdates.js";
import { answerQuestion } from "./src/answer.js";
import { getAlertStatus, runAlerts } from "./src/alerts.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const alertIntervalMinutes = Number(process.env.ALERTS_INTERVAL_MINUTES || 60);

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

app.get("/api/updates", async (_req, res) => {
  try {
    const updates = await fetchLatestUpdates();
    res.json({ ok: true, updates, generatedAt: new Date().toISOString() });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message || "Failed to fetch updates" });
  }
});

app.post("/api/ask", async (req, res) => {
  try {
    const question = (req.body?.question || "").trim();
    if (!question) {
      return res.status(400).json({ ok: false, error: "Question is required." });
    }

    const result = await answerQuestion(question);
    res.json({ ok: true, ...result });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message || "Failed to answer" });
  }
});

app.get("/api/alerts/status", (_req, res) => {
  res.json({ ok: true, ...getAlertStatus() });
});

app.post("/api/alerts/test", async (_req, res) => {
  try {
    const updates = await fetchLatestUpdates();
    const result = await runAlerts(updates);
    res.json({ ok: true, result });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message || "Failed to send alert" });
  }
});

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Insta Insights running on http://localhost:${port}`);
});

const startAlerts = () => {
  if (process.env.ALERTS_ENABLED !== "true") return;

  const intervalMs = Math.max(alertIntervalMinutes, 5) * 60 * 1000;
  const run = async () => {
    try {
      const updates = await fetchLatestUpdates();
      await runAlerts(updates);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Alert runner failed:", error.message || error);
    }
  };

  run();
  setInterval(run, intervalMs);
};

startAlerts();
