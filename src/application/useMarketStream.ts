import { useEffect, useState } from 'react';
import type { Asset, ConnectionStatus, PriceTick } from '../domain/market';
import { fetchInitialAssets } from '../infrastructure/assetRestClient';
import { PriceWebSocketClient } from '../infrastructure/PriceWebSocketClient';

export interface MarketStreamState {
  assets: Asset[];
  status: ConnectionStatus;
  loading: boolean;
  error: string | null;
}

export function useMarketStream(apiBaseUrl: string, wsUrl: string): MarketStreamState {
    const [assets, setAssets] = useState<Asset[]>([]);
    const [status, setStatus] = useState<ConnectionStatus>('connecting');
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError(null);

        fetchInitialAssets(apiBaseUrl, controller.signal)
            .then((initialData) => {
                setAssets(Array.isArray(initialData) ? initialData : []);
                setLoading(false);
            })
            .catch((err: unknown) => {
                if (controller.signal.aborted) return;
                setError(err instanceof Error ? err.message : "Error inesperado");
                setLoading(false);
            });

        return () => controller.abort();
    }, [apiBaseUrl]);

    useEffect(() => {
        const client = new PriceWebSocketClient(wsUrl);

        const unsubscribeStatus = client.onStatusChange(setStatus);
        const unsubscribeTick = client.onTick((tick: PriceTick) => {
            setAssets((prev) =>
                (Array.isArray(prev) ? prev : []).map((asset) => {
                    if (asset.id !== tick.assetId) return asset;
                    return {
                        ...asset,
                        previousPrice: asset.price,
                        price: tick.price,
                        history: [...(asset.history ?? []).slice(-29), tick.price],
                    };
                })
            );
        });

        client.connect();

        return () => {
            unsubscribeTick();
            unsubscribeStatus();
            client.disconnect();
        };
    }, [wsUrl]);

    return { assets, status, loading, error };
}