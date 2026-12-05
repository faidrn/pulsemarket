import type { Asset } from '../domain/market';

interface AssetResponse {
    assets: Asset[];
}

export async function fetchInitialAssets(
    baseUrl: string,
    signal?: AbortSignal
): Promise<Asset[]> {
    const response = await fetch(`${baseUrl}/assets`, { signal });
    if (!response.ok) {
        throw new Error(`Error al cargar activos: ${response.status}`);
    }

    const data = (await response.json()) as AssetResponse;
    return data.assets;
}