export type ConnectionStatus = "connecting" | "open" | "reconnecting" | "closed";

export interface Asset {
  id: string;
  symbol: string;
  name: string;
  price: number;
  previousPrice: number;
  change24h: number;
  history: number[];
}

export interface PriceTick {
  type: "price_tick";
  assetId: string;
  price: number;
  timestamp: number;
}

export type AlertDirection = "above" | "below";

export interface PriceAlert {
  id: string;
  assetId: string;
  targetPrice: number;
  direction: AlertDirection;
  triggered: boolean;
}

export function evaluateAlert(alert: PriceAlert, currentPrice: number): boolean {
  if (alert.triggered) return false;
  if (alert.direction === "above") return currentPrice >= alert.targetPrice;
  return currentPrice <= alert.targetPrice;
}

export function isValidPriceTick(payload: unknown): payload is PriceTick {
  if (!payload || typeof payload !== "object") return false;
  const candidate = payload as Record<string, unknown>;
  return (
    candidate.type === "price_tick" &&
    typeof candidate.assetId === "string" &&
    typeof candidate.price === "number" &&
    Number.isFinite(candidate.price) &&
    candidate.price > 0 &&
    typeof candidate.timestamp === "number"
  );
}