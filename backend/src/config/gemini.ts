import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

/**
 * Gemini AI Configuration and Initialization
 */

const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  console.error("❌ CRITICAL ERROR: GEMINI_API_KEY is missing in backend/.env");
  // Don't exit process in dev, but log heavily
}

export const genAI = new GoogleGenerativeAI(API_KEY || "");

export const MODELS = {
  PRIMARY: "gemini-2.5-flash",
  FALLBACK: "gemini-2.0-flash",
};

export const AI_CONFIG = {
  temperature: 0.2,
  topP: 0.8,
  topK: 40,
  maxOutputTokens: 8192,
  responseMimeType: "application/json",
};

/**
 * Startup validation
 */
export const validateAIConfig = () => {
  if (!API_KEY) {
    throw new Error("GEMINI_API_KEY is not defined in environment variables.");
  }
  console.log("✅ AI Configuration Validated");
};
