import { useEffect, useState } from "react";
import { evaluateAlert } from "../domain/market";
import type { AlertDirection, Asset, PriceAlert } from "../domain/market";

const WATCHLIST_KEY = "pulsemarket_watchlist_v1";
const ALERTS_KEY = "pulsemarket_alerts_v1";

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function useWatchlistAndAlerts(assets: Asset[]) {
  const [watchlist, setWatchlist] = useState<string[]>(() => {
    const saved = readStorage<unknown>(WATCHLIST_KEY, ["btc", "eth"]);
    return Array.isArray(saved) ? saved : ["btc", "eth"];
  });
  const [alerts, setAlerts] = useState<PriceAlert[]>(() => {
    const saved = readStorage<unknown>(ALERTS_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [notifications, setNotifications] = useState<string[]>([]);

  useEffect(() => {
    window.localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    window.localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
  }, [alerts]);

  useEffect(() => {
  const list = assets ?? [];
  const currentAlerts = alerts ?? [];
  if (list.length === 0 || currentAlerts.length === 0) return;

  const priceById = new Map(list.map((a) => [a.id, a.price]));
  const newlyTriggered: string[] = [];

  setAlerts((prevAlerts) =>
    (prevAlerts ?? []).map((alert) => {
      const currentPrice = priceById.get(alert.assetId);
      if (currentPrice === undefined) return alert;

      if (evaluateAlert(alert, currentPrice)) {
        const assetName =
          list.find((a) => a.id === alert.assetId)?.symbol ??
          alert.assetId.toUpperCase();
        newlyTriggered.push(
          `Alerta ${assetName}: precio ${
            alert.direction === "above" ? "superó" : "cayó por debajo de"
          } $${alert.targetPrice} (actual: $${currentPrice})`
        );
        return { ...alert, triggered: true };
      }
      return alert;
    })
  );

  if (newlyTriggered.length > 0) {
    setNotifications((prev) => [...newlyTriggered, ...(prev ?? [])].slice(0, 5));
  }
}, [assets, alerts]);

  const toggleWatchlist = (assetId: string) => {
    setWatchlist((prev) =>
      prev.includes(assetId) ? prev.filter((id) => id !== assetId) : [...prev, assetId]
    );
  };

  const addAlert = (assetId: string, targetPrice: number, direction: AlertDirection) => {
    if (!Number.isFinite(targetPrice) || targetPrice <= 0) return;
    const newAlert: PriceAlert = {
      id: crypto.randomUUID(),
      assetId,
      targetPrice,
      direction,
      triggered: false,
    };
    setAlerts((prev) => [newAlert, ...prev]);
  };

  const removeAlert = (alertId: string) => {
    setAlerts((prev) => prev.filter((item) => item.id !== alertId));
  };

  return {
    watchlist,
    alerts,
    notifications,
    toggleWatchlist,
    addAlert,
    removeAlert,
  };
}