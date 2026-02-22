
import { GoogleGenAI, Type } from "@google/genai";
import { TimeEntry, TimeSlot, AnalysisResult } from "../types";

export const analyzeTimeData = async (
  entries: TimeEntry[],
  slots: TimeSlot[]
): Promise<AnalysisResult> => {
  // Always use new GoogleGenAI instance with the latest API key from the environment
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const dataSummary = entries.map(e => ({
    category: slots.find(s => s.id === e.slotId)?.name || 'Unknown',
    time: new Date(e.timestamp).toLocaleString(),
    note: e.note
  }));

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze these time logs for a hunter in training. Speak like the cold, objective 'System' from Solo Leveling. User data: ${JSON.stringify(dataSummary)}`,
    config: {
      systemInstruction: "You are 'The System' from Solo Leveling. You provide objective, high-stakes analysis of a hunter's training progress. Use gaming terminology like 'Rank Ascension', 'Mana Efficiency', 'Skill Mastery', and 'Hidden Quests'. Be cold but encouraging for growth.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING, description: "A cold system assessment of the user's progress." },
          patterns: { 
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Identified behavioral loops described as skill patterns."
          },
          recommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Actionable advice for leveling up the user's life."
          }
        },
        required: ["summary", "patterns", "recommendations"]
      }
    }
  });

  try {
    const text = response.text;
    if (!text) throw new Error("Empty response");
    return JSON.parse(text.trim());
  } catch (e) {
    console.error("AI Analysis Parse Error:", e);
    return {
      summary: "[Error] System integrity compromised. Insufficient data nodes for precise assessment. Arise and continue your training.",
      patterns: ["Mana leakage detected"],
      recommendations: ["Increase record density", "Pursue daily quests with greater vigor"]
    };
  }
};
