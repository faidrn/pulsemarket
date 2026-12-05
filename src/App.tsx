import { type FormEvent, useMemo, useState } from "react";
import { useMarketStream } from "./application/useMarketStream";
import { useWatchlistAndAlerts } from "./application/useWatchlistAndAlerts";
import type { AlertDirection } from "./domain/market";
import { PriceChart } from "./presentation/PriceChart";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api";
const WS_URL = import.meta.env.VITE_WS_URL ?? "ws://localhost:4000";

export function App() {
  const { assets, status, loading, error } = useMarketStream(API_BASE_URL, WS_URL);
  const {
    watchlist,
    alerts,
    notifications,
    toggleWatchlist,
    addAlert,
    removeAlert,
  } = useWatchlistAndAlerts(assets);

  const [onlyWatchlist, setOnlyWatchlist] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("btc");
  const [alertAssetId, setAlertAssetId] = useState<string>("btc");
  const [direction, setDirection] = useState<AlertDirection>("above");
  const [targetPriceInput, setTargetPriceInput] = useState<string>("");

  const visibleAssets = useMemo(
    () => (onlyWatchlist ? assets.filter((a) => watchlist.includes(a.id)) : assets),
    [assets, onlyWatchlist, watchlist]
  );

  const selectedAsset = useMemo(() => {
    const list = assets ?? [];
    return list.find((a) => a.id === selectedId) ?? list[0];
  }, [assets, selectedId]);

  const handleCreateAlert = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsedPrice = Number(targetPriceInput);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) return;
    addAlert(alertAssetId, parsedPrice, direction);
    setTargetPriceInput("");
  };

  return (
    <main style={{ maxWidth: 960, margin: "2rem auto", padding: "0 1rem", fontFamily: "system-ui" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>PulseMarket</h1>
        <span>Estado WS: <strong>{status}</strong></span>
      </header>

      {notifications.length > 0 && (
        <div role="status" style={{ background: "#fef3c7", padding: "0.75rem", borderRadius: 8, marginBottom: "1rem" }}>
          {notifications.map((note, i) => (
            <div key={i}>{note}</div>
          ))}
        </div>
      )}

      {loading && <p>Cargando mercado...</p>}
      {error && <p style={{ color: "#dc2626" }}>{error}</p>}

      {!loading && !error && (
        <>
          <div style={{ marginBottom: "1rem", display: "flex", gap: "1rem", alignItems: "center" }}>
            <label>
              <input
                type="checkbox"
                checked={onlyWatchlist}
                onChange={(e) => setOnlyWatchlist(e.target.checked)}
              />{" "}
              Solo Watchlist ({watchlist.length})
            </label>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "1.5rem" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "2px solid #e5e7eb" }}>
                <th>Fav</th>
                <th>Activo</th>
                <th>Precio</th>
                <th>Cambio previo</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {(visibleAssets ?? []).map((asset) => {
                const diff = asset.price - asset.previousPrice;
                const color = diff > 0 ? "#16a34a" : diff < 0 ? "#dc2626" : "#4b5563";
                return (
                  <tr key={asset.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                    <td>
                      <button type="button" onClick={() => toggleWatchlist(asset.id)}>
                        {watchlist.includes(asset.id) ? "★" : "☆"}
                      </button>
                    </td>
                    <td>
                      <strong>{asset.symbol}</strong> — {asset.name}
                    </td>
                    <td style={{ color, fontWeight: 600 }}>${asset.price.toFixed(2)}</td>
                    <td style={{ color }}>
                      {diff >= 0 ? "+" : ""}
                      {diff.toFixed(2)}
                    </td>
                    <td>
                      <button type="button" onClick={() => setSelectedId(asset.id)}>
                        Ver gráfico
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <PriceChart asset={selectedAsset} />

          <section style={{ marginTop: "2rem" }}>
            <h2>Alertas de precio</h2>
            <form onSubmit={handleCreateAlert} style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <select value={alertAssetId} onChange={(e) => setAlertAssetId(e.target.value)}>
                {(assets ?? []).map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.symbol} (actual: ${a.price.toFixed(2)})
                  </option>
                ))}
              </select>

              <select value={direction} onChange={(e) => setDirection(e.target.value as AlertDirection)}>
                <option value="above">Sube de</option>
                <option value="below">Baja de</option>
              </select>

              <input
                type="number"
                step="0.01"
                placeholder="Precio objetivo"
                value={targetPriceInput}
                onChange={(e) => setTargetPriceInput(e.target.value)}
                required
              />

              <button type="submit">Crear alerta</button>
            </form>

            <ul style={{ marginTop: "1rem" }}>
              {alerts.map((alert) => (
                <li key={alert.id} style={{ marginBottom: "0.4rem" }}>
                  {alert.assetId.toUpperCase()} {alert.direction === "above" ? "mayor o igual a" : "menor o igual a"}{" "}
                  ${alert.targetPrice} —{" "}
                  <strong>{alert.triggered ? "Disparada" : "Activa"}</strong>{" "}
                  <button type="button" onClick={() => removeAlert(alert.id)}>
                    Eliminar
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </main>
  );
}

export default App;