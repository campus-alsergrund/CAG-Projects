
import { GoogleGenAI, Type } from "@google/genai";

// Fixed: Use process.env.API_KEY directly in the initialization as per guidelines.
export const getAIAssistance = async (prompt: string, taskDescription?: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-3-flash-preview";

  const response = await ai.models.generateContent({
    model,
    contents: `Du bist ein erfahrener IPMA-zertifizierter Projektmanager. 
    Analysiere folgendes: ${prompt} ${taskDescription ? `Aufgabe: ${taskDescription}` : ""}
    Gib die Antwort als strukturierten deutschen Text zurück.`,
  });

  // Fixed: Access the .text property directly (not a method).
  return response.text || "";
};

// Fixed: Correct SDK usage for JSON generation.
export const suggestWBSStructure = async (projectName: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Erstelle eine hierarchische Projektstruktur (WBS) für das Projekt: "${projectName}".
    Gib eine Liste von typischen Arbeitspaketen mit Kurzbeschreibung und geschätztem Aufwand (in Stunden) zurück.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            estimatedHours: { type: Type.NUMBER }
          },
          required: ["title", "description", "estimatedHours"]
        }
      }
    }
  });
  
  // Fixed: Use the .text property and provide a fallback before parsing.
  const jsonStr = response.text?.trim() || "[]";
  try {
    return JSON.parse(jsonStr);
  } catch (e) {
    console.error("Failed to parse AI response:", e);
    return [];
  }
};
