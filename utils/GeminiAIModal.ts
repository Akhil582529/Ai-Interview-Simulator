import { GoogleGenerativeAI, Part } from "@google/generative-ai";

// Change GEMINI_MODEL in .env.local (and Vercel) to switch models without touching code.
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

function getModel(json: boolean = false) {
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY!);
  return genAI.getGenerativeModel({
    model: MODEL,
    ...(json ? { generationConfig: { responseMimeType: "application/json" } } : {}),
  });
}

export async function generateInterviewQuestions(prompt: string): Promise<string> {
  try {
    const model = getModel();
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini API error:", error);

    // Provide more specific error information
    if (error instanceof Error) {
      throw new Error(`Gemini API failed: ${error.message}`);
    }

    throw new Error("Failed to generate content with Gemini API");
  }
}

// Sends text and/or a file (for example a PDF) and asks Gemini to answer in JSON.
export async function generateJsonFromParts(parts: (string | Part)[]): Promise<string> {
  try {
    const model = getModel(true);
    const result = await model.generateContent(parts);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini API error:", error instanceof Error ? error.message : error);

    if (error instanceof Error) {
      throw new Error(`Gemini API failed: ${error.message}`);
    }

    throw new Error("Failed to generate content with Gemini API");
  }
}