import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface WasteAnalysisResult {
  item: string;
  bin: 'Blue (Recycling)' | 'Grey (Garbage)' | 'Green (Organics)' | 'Hazardous/Special Handling';
  confidence: number;
  explanation: string;
  isHazardous: boolean;
}

export async function analyzeWasteImage(base64Image: string, mimeType: string): Promise<WasteAnalysisResult> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `You are WASTED.ai, a waste disposal expert specialized in Toronto, Canada's waste management rules.
Analyze the provided image and identify ALL relevant waste items. 
CRITICAL: If there are multiple items (e.g., pistachio shells on a tissue paper, or a plastic bottle with a cap), you MUST identify and provide guidance for ALL of them.

Determine the correct disposal bin according to Toronto's 2026 guidelines:
- Blue Bin: Recycling (clean glass/plastic/metal containers, paper, cardboard, AND empty/rinsed paper coffee cups). Note: Black plastic is GARBAGE in Toronto.
- Grey Bin: Garbage (non-recyclable plastics, black plastic, tissues/napkins if soiled with chemicals, coffee cup lids).
- Green Bin: Organics (food waste, shells, soiled paper/tissues/napkins, pizza boxes with grease).
- Hazardous: Batteries, chemicals, electronics, paint.

If multiple items go to different bins, provide a composite recommendation or explain the separation.

Return a JSON object with the following structure:
{
  "item": "Detailed list of items identified (e.g., 'Pistachio shells on tissue paper')",
  "bin": "The primary or composite bin recommendation",
  "explanation": "Clear separation instructions if needed. Max 12 words.",
  "confidence": number (0-100),
  "isHazardous": boolean
}

Be extremely precise about Toronto's specific rules.`;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          { text: "Identify this item and tell me which Toronto bin it goes in." },
        ],
      },
    ],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  return JSON.parse(text) as WasteAnalysisResult;
}

export async function searchWasteRule(query: string): Promise<WasteAnalysisResult> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `You are WASTED.ai, a waste disposal expert specialized in Toronto, Canada's waste management rules.
The user is searching for how to dispose of a specific item: "${query}".

Determine the correct disposal bin according to Toronto's 2026 guidelines:
- Blue Bin: Recycling (clean glass/plastic/metal containers, paper, cardboard, AND empty/rinsed paper coffee cups). Note: Black plastic is GARBAGE in Toronto.
- Grey Bin: Garbage (non-recyclable plastics, black plastic, tissues/napkins if soiled with chemicals, coffee cup lids).
- Green Bin: Organics (food waste, shells, soiled paper/tissues/napkins, pizza boxes with grease).
- Hazardous: Batteries, chemicals, electronics, paint.

Return a JSON object with the following structure:
{
  "item": "The item searched for",
  "bin": "The specific bin recommendation",
  "explanation": "Brief explanation of the rule. Max 12 words.",
  "confidence": 100,
  "isHazardous": boolean
}

Be extremely precise about Toronto's specific rules.`;

  const response = await ai.models.generateContent({
    model,
    contents: [{ text: `How do I dispose of ${query} in Toronto?` }],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  return JSON.parse(text) as WasteAnalysisResult;
}
