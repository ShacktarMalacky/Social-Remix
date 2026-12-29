type ApiRequest = { method?: string };
type ApiResponse = {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  json(body: unknown): void;
};

const headlines = [
  {
    id: "pulse-fallback-1",
    title: "Quantum Neural Chip Sets 1,000-Qubit Coherence Record in Cybernetics Test",
    category: "QUANTUM & TECH",
    summary: "Researchers report progress in quantum stability and neural computing architectures.",
    timeAgo: "18m ago",
    impactScore: 98,
    source: "Quantum Tech Journal",
    sourceUrl: "https://news.google.com/search?q=quantum+computing+neural+breakthrough"
  },
  {
    id: "pulse-fallback-2",
    title: "Generative Multimodal Models Advance Spatial Streaming",
    category: "AI & NEURAL",
    summary: "New multimodal systems are improving interactive spatial simulations and streaming.",
    timeAgo: "42m ago",
    impactScore: 96,
    source: "AI Tech Review",
    sourceUrl: "https://news.google.com/search?q=generative+multimodal+ai+models"
  },
  {
    id: "pulse-fallback-3",
    title: "Biomorphic Cybernetic Exoskeletons Advance Personal Mobility",
    category: "ROBOTICS",
    summary: "Robotics research continues to develop wearable systems for assisted mobility.",
    timeAgo: "1h ago",
    impactScore: 94,
    source: "Robotics World",
    sourceUrl: "https://news.google.com/search?q=cybernetic+exoskeletons"
  }
];

export default function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader("Cache-Control", "public, s-maxage=120, stale-while-revalidate=300");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  return res.status(200).json({
    success: true,
    grounded: false,
    updatedAt: new Date().toISOString(),
    searchQueries: [],
    sources: [{ uri: "https://news.google.com", title: "Google News" }],
    headlines,
    notice: "Contenido de respaldo. La búsqueda de noticias en tiempo real requiere configurar GEMINI_API_KEY."
  });
}
