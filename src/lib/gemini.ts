import { GoogleGenerativeAI } from "@google/generative-ai";

// We use gemini-2.5-flash as default since the user's custom gateway enables it
export const getGeminiModel = (modelName = "gemini-2.5-flash") => {
  const apiKey = process.env.GEMINI_API_KEY || "";
  if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY is not defined in environment variables. Please check .env.local");
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({
    model: modelName,
  });
};
