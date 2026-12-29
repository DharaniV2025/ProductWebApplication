import type { Product, ProductRating } from "@/types/product";

const PRODUCTS_API_URL = "https://fakestoreapi.com/products";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseRating(value: unknown): ProductRating {
  if (
    !isRecord(value) ||
    typeof value.rate !== "number" ||
    !Number.isFinite(value.rate) ||
    typeof value.count !== "number" ||
    !Number.isInteger(value.count)
  ) {
    throw new Error("The product API returned an invalid rating.");
  }

  return { rate: value.rate, count: value.count };
}

function parseProduct(value: unknown): Product {
  if (
    !isRecord(value) ||
    typeof value.id !== "number" ||
    !Number.isInteger(value.id) ||
    typeof value.title !== "string" ||
    typeof value.description !== "string" ||
    typeof value.category !== "string" ||
    typeof value.price !== "number" ||
    !Number.isFinite(value.price) ||
    typeof value.image !== "string"
  ) {
    throw new Error("The product API returned an invalid product.");
  }

  return {
    id: value.id,
    title: value.title,
    description: value.description,
    category: value.category,
    price: value.price,
    image: value.image,
    rating: parseRating(value.rating),
  };
}

async function readResponse(response: Response): Promise<unknown> {
  if (!response.ok) {
    throw new Error(`Product service returned HTTP ${response.status}.`);
  }
  return (await response.json()) as unknown;
}

export async function fetchProducts(signal: AbortSignal): Promise<Product[]> {
  const response = await fetch(PRODUCTS_API_URL, {
    signal,
    cache: "no-store",
  });
  const data = await readResponse(response);
  if (!Array.isArray(data)) {
    throw new Error("The product API returned an invalid product list.");
  }
  return data.map(parseProduct);
}

export async function fetchProduct(
  productId: string,
  signal: AbortSignal,
): Promise<Product> {
  const response = await fetch(
    `${PRODUCTS_API_URL}/${encodeURIComponent(productId)}`,
    { signal, cache: "no-store" },
  );
  return parseProduct(await readResponse(response));
}
