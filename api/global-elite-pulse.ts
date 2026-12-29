import { GoogleGenAI } from "@google/genai";

type ApiRequest = { method?: string };
type ApiResponse = {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  json(body: unknown): void;
};

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(503).json({
      success: false,
      grounded: false,
      headlines: [],
      error: "NEWS_PROVIDER_NOT_CONFIGURED",
      notice: "El flujo de noticias está desactivado hasta configurar GEMINI_API_KEY en Vercel."
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: "Use Google Search grounding to find 6 verifiable technology, AI, quantum computing, robotics, or digital society headlines published in the last 48 hours. Return only a JSON array. Each item must contain title (under 75 characters), category, summary, timeAgo, and source. Do not invent headlines or publication times.",
      config: { tools: [{ googleSearch: {} }] }
    });

    const rawText = response.text || "";
    const match = rawText.match(/\[[\s\S]*\]/);
    const items = JSON.parse(match?.[0] || rawText);
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error("The grounded search returned no usable headlines.");
    }

    const candidate = response.candidates?.[0];
    const chunks = candidate?.groundingMetadata?.groundingChunks || [];
    const sources = chunks
      .map((chunk: any) => ({
        uri: chunk.web?.uri || "",
        title: chunk.web?.title || "Fuente web"
      }))
      .filter((source: { uri: string }) => source.uri);

    if (sources.length === 0) {
      throw new Error("The response did not include verifiable grounding sources.");
    }

    res.setHeader("Cache-Control", "public, s-maxage=180, stale-while-revalidate=300");
    return res.status(200).json({
      success: true,
      grounded: true,
      updatedAt: new Date().toISOString(),
      searchQueries: candidate?.groundingMetadata?.webSearchQueries || [],
      sources,
      headlines: items.map((item: any, index: number) => ({
        ...item,
        id: item.id || `pulse-${Date.now()}-${index}`,
        sourceUrl: sources[index % sources.length].uri,
        sourceTitle: sources[index % sources.length].title
      }))
    });
  } catch (error) {
    console.error("Global Elite Pulse provider error:", error);
    res.setHeader("Cache-Control", "no-store");
    return res.status(502).json({
      success: false,
      grounded: false,
      headlines: [],
      error: "NEWS_PROVIDER_FAILED",
      notice: "No fue posible obtener noticias verificadas. Intenta de nuevo más tarde."
    });
  }
}
