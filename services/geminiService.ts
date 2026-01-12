
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getDriverTip = async (score: number, mapName: string, carName: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The player just finished a run in "Nitro Runner". 
      Score: ${score}. 
      Map: ${mapName}. 
      Car: ${carName}. 
      Give a short, cool, "street racer" style tip or commentary (max 15 words) in Arabic (Saudi dialect).`,
      config: {
        temperature: 0.8,
      }
    });
    return response.text || "سق أفضل في المرة الجاية!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "سق كأنك بطل، ولا توقف!";
  }
};

export const getCarInfo = async (carName: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Provide 3 fascinating real-world facts about the ${carName}. Include its 0-100 km/h time and top speed. Format as a brief list in Arabic.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    return {
      text: response.text,
      links: response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
        title: chunk.web?.title,
        uri: chunk.web?.uri
      })) || []
    };
  } catch (error) {
    console.error("Search Error:", error);
    return { text: "معلومات السيارة غير متوفرة حالياً.", links: [] };
  }
};
