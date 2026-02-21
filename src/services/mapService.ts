import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface DisposalSite {
  name: string;
  address: string;
  url: string;
  type: string;
}

export async function findDisposalSites(query: string = "waste drop-off depots in Toronto"): Promise<DisposalSite[]> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Find the nearest and most relevant ${query}. Provide a list of official Toronto waste transfer stations or recycling centers.`,
    config: {
      tools: [{ googleMaps: {} }],
    },
  });

  const sites: DisposalSite[] = [];
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  
  if (chunks) {
    for (const chunk of chunks) {
      if (chunk.maps) {
        sites.push({
          name: chunk.maps.title || "Disposal Site",
          address: chunk.maps.uri || "",
          url: chunk.maps.uri || "",
          type: "Official Depot"
        });
      }
    }
  }

  // Fallback if no grounding chunks or to supplement
  if (sites.length === 0) {
    // Return some known major Toronto depots as fallback
    return [
      { name: "Commissioners Street Drop-off Depot", address: "400 Commissioners St, Toronto", url: "https://www.google.com/maps/search/?api=1&query=Commissioners+Street+Drop-off+Depot", type: "Transfer Station" },
      { name: "Ingram Drive Drop-off Depot", address: "50 Ingram Dr, North York", url: "https://www.google.com/maps/search/?api=1&query=Ingram+Drive+Drop-off+Depot", type: "Transfer Station" },
      { name: "Scarborough Drop-off Depot", address: "1 Transfer Pl, Scarborough", url: "https://www.google.com/maps/search/?api=1&query=Scarborough+Drop-off+Depot", type: "Transfer Station" }
    ];
  }

  return sites;
}
