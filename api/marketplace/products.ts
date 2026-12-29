type ApiRequest = { method?: string };
type ApiResponse = {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  json(body: unknown): void;
};

const products = [
  { id: 1, name: "Consultoría Elite", price: 150, description: "Sesión 1:1 con un experto en impacto digital." },
  { id: 2, name: "Pack de Filtros Pro", price: 25, description: "Colección exclusiva de 12 filtros para tus fotos." },
  { id: 3, name: "Acceso Backstage", price: 45, description: "Pase VIP para transmisiones privadas." }
];

export default function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  return res.status(200).json(products);
}
