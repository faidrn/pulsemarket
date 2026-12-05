import type { Asset } from "../domain/market";

interface AssetsResponse {
  assets?: Asset[];
}

export async function fetchInitialAssets(
  baseUrl: string,
  signal?: AbortSignal
): Promise<Asset[]> {
  const response = await fetch(`${baseUrl}/assets`, { signal });
  if (!response.ok) {
    throw new Error(`Error al cargar activos: ${response.status}`);
  }

  const data = (await response.json()) as AssetsResponse | Asset[];

  if (Array.isArray(data)) {
    return data;
  }

  return Array.isArray(data.assets) ? data.assets : [];
}