import { GoogleGenAI, Type } from "@google/genai";
import { TranslationResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const translateText = async (text: string): Promise<TranslationResponse> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a professional translator. 
      Task: Translate the following text.
      Rules:
      1. If the input is primarily Chinese, translate it to English.
      2. If the input is primarily English, translate it to Chinese.
      3. Maintain the nuance and tone of the original text.
      
      Input text: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            original: { type: Type.STRING },
            translation: { type: Type.STRING },
            detectedLanguage: { type: Type.STRING, description: "The detected source language (e.g., 'Chinese', 'English')" }
          },
          required: ["original", "translation", "detectedLanguage"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    
    // Fallback if JSON parsing fails or returns empty
    if (!result.translation) {
      throw new Error("Translation failed to generate valid output.");
    }

    return result as TranslationResponse;

  } catch (error) {
    console.error("Translation Error:", error);
    throw error;
  }
};