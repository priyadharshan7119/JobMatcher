import { genAI, MODELS, AI_CONFIG } from "../config/gemini";
import { JOB_MATCHER_PROMPTS } from "../prompts/jobmatcher.prompts";

export interface AIAnalysisResult {
  overallScore: number;
  atsScore: number;
  cultureFitScore: number;
  summary: string;
  matchedSkills: string[];
  missingSkills: string[];
  recommendations: string[];
  keywordDensity: Record<string, string>;
  experienceMatch: string;
  recruiterInsights: string;
  debug?: {
    model: string;
    responseTime: number;
  };
}

export class AIService {
  /**
   * Main method to match resume with JD with fallback and retry logic
   */
  static async matchResumeWithJD(resumeText: string, jdText: string): Promise<AIAnalysisResult> {
    const startTime = Date.now();
    let currentModel = MODELS.PRIMARY;
    
    try {
      return await this.executeMatch(resumeText, jdText, MODELS.PRIMARY, startTime);
    } catch (error) {
      console.warn(`⚠️ Primary model (${MODELS.PRIMARY}) failed. Falling back to ${MODELS.FALLBACK}...`);
      console.error("Error details:", error);
      
      try {
        return await this.executeMatch(resumeText, jdText, MODELS.FALLBACK, startTime);
      } catch (fallbackError) {
        console.error("❌ Both models failed.");
        throw fallbackError;
      }
    }
  }

  /**
   * Internal execution with specific model
   */
  private static async executeMatch(
    resumeText: string, 
    jdText: string, 
    modelName: string,
    startTime: number
  ): Promise<AIAnalysisResult> {
    const model = genAI.getGenerativeModel({ 
      model: modelName,
      generationConfig: {
        temperature: AI_CONFIG.temperature,
        topP: AI_CONFIG.topP,
        topK: AI_CONFIG.topK,
        maxOutputTokens: AI_CONFIG.maxOutputTokens,
        responseMimeType: "application/json",
      }
    });

    const prompt = JOB_MATCHER_PROMPTS.MATCH_TEMPLATE(resumeText, jdText);
    
    console.log(`🤖 AI Request: Using model ${modelName}`);
    
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      systemInstruction: JOB_MATCHER_PROMPTS.SYSTEM_INSTRUCTION,
    });

    const response = await result.response;
    const text = response.text();
    const responseTime = Date.now() - startTime;

    console.log(`✅ AI Response Received: ${responseTime}ms`);

    try {
      // AI sometimes wraps JSON in markdown fences even if requested not to
      const cleaned = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      
      return {
        ...parsed,
        debug: {
          model: modelName,
          responseTime
        }
      };
    } catch (e) {
      console.error("Failed to parse AI response as JSON:", text);
      throw new Error("AI returned an invalid response format.");
    }
  }

  /**
   * Simple connection test
   */
  static async testConnection(): Promise<{ success: boolean; model: string }> {
    const model = genAI.getGenerativeModel({ model: MODELS.PRIMARY });
    try {
      await model.generateContent("ping");
      return { success: true, model: MODELS.PRIMARY };
    } catch (e) {
      // Fallback test
      const fallbackModel = genAI.getGenerativeModel({ model: MODELS.FALLBACK });
      await fallbackModel.generateContent("ping");
      return { success: true, model: MODELS.FALLBACK };
    }
  }
}
