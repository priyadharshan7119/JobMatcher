import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import mongoose from "mongoose";
import { validateAIConfig } from "./src/config/gemini";
import { AIService } from "./src/services/ai.service";
import { extractText } from "./src/utils/extractors";
import authRoutes from "./src/routes/auth.routes";

dotenv.config();

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/jobmatcher";
mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("🍃 Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Startup validation
try {
  validateAIConfig();
} catch (error) {
  console.error("🚨 Startup failed:", error instanceof Error ? error.message : error);
  // We don't exit so the user can see the error in logs or via API
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.get("/", (req, res) => {
  res.send("Welcome to MatchIQ API Backend!");
});
app.use("/api/auth", authRoutes);

// Multer setup
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF and Word documents are accepted."));
    }
  },
});

/**
 * Health & AI Connection Test
 */
app.get("/api/ai/test", async (_req, res) => {
  try {
    const result = await AIService.testConnection();
    res.json({
      ...result,
      message: "Gemini API connected successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "AI Connection failed"
    });
  }
});

/**
 * Main Analysis Endpoint
 */
app.post(
  "/api/analyze",
  upload.fields([
    { name: "resume", maxCount: 1 },
    { name: "jd", maxCount: 1 },
  ]),
  async (req, res) => {
    const traceId = Math.random().toString(36).substring(7);
    console.log(`[${traceId}] Starting analysis request...`);
    
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };

      if (!files?.resume?.[0] || !files?.jd?.[0]) {
        res.status(400).json({ error: "Both resume and job description files are required." });
        return;
      }

      const resumeText = await extractText(files.resume[0].buffer, files.resume[0].mimetype);
      const jdText = await extractText(files.jd[0].buffer, files.jd[0].mimetype);

      console.log(`[${traceId}] Text extracted, sending to AI...`);
      
      const analysis = await AIService.matchResumeWithJD(resumeText, jdText);

      console.log(`[${traceId}] Analysis complete.`);
      res.json(analysis);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to analyze documents";
      console.error(`[${traceId}] Analysis error:`, error);
      res.status(500).json({ error: message });
    }
  }
);

const server = app.listen(PORT, () => {
  console.log(`🚀 MatchIQ Backend running on http://localhost:${PORT}`);
});

server.on("error", (error: any) => {
  if (error.code === "EADDRINUSE") {
    console.error(`❌ Port ${PORT} is already in use.`);
  } else {
    console.error(`❌ Server error:`, error);
  }
  process.exit(1);
});
