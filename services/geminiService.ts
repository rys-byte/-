import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || "";

// Initialize only if key is present to avoid runtime errors on load
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateHikingAdvice = async (query: string): Promise<string> => {
  if (!ai) return "API Key가 설정되지 않았습니다. 환경 변수를 확인해주세요.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query,
      config: {
        systemInstruction: "당신은 '그린로드'라는 트레킹 동호회의 AI 가이드입니다. 등산 코스 추천, 준비물 안내, 안전 수칙 등을 친절하고 전문적으로 답변해주세요. 답변은 한국어로, 간결하게 300자 이내로 해주세요.",
      }
    });
    return response.text || "답변을 생성할 수 없습니다.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "죄송합니다. 현재 AI 서비스를 이용할 수 없습니다.";
  }
};

export const generatePoemForMountain = async (mountainName: string): Promise<string> => {
    if (!ai) return "API Key가 설정되지 않았습니다.";

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `${mountainName}에 대한 짧고 감동적인 시를 써줘.`,
        config: {
            temperature: 0.7,
        }
      });
      return response.text || "시를 짓지 못했습니다.";
    } catch (error) {
      console.error("Gemini Error:", error);
      return "영감이 떠오르지 않네요.";
    }
}