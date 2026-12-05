import { type FormEvent, useMemo, useState } from "react";
import { useMarketStream } from "./application/useMarketStream";
import { useWatchlistAndAlerts } from "./application/useWatchlistAndAlerts";
import type { AlertDirection } from "./domain/market";
import { PriceChart } from "./presentation/PriceChart";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api";
const WS_URL = import.meta.env.VITE_WS_URL ?? "ws://localhost:4000";

export function App() {
  const { assets, status, loading, error } = useMarketStream(
    API_BASE_URL,
    WS_URL
  );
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

  const visibleAssets = useMemo(() => {
    const list = assets ?? [];
    const favs = watchlist ?? [];
    return onlyWatchlist ? list.filter((a) => favs.includes(a.id)) : list;
  }, [assets, onlyWatchlist, watchlist]);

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
    <div className="pm-shell">
      <header className="pm-header">
        <div className="pm-brand">
          <div className="pm-brand-mark" aria-hidden="true">
            P
          </div>
          <div>
            <h1 className="pm-title">PulseMarket</h1>
            <p className="pm-subtitle">
              Mercado en tiempo real · Watchlist y alertas
            </p>
          </div>
        </div>

        <div className={`pm-status-pill pm-status-pill--${status}`}>
          <span className="pm-status-dot" aria-hidden="true" />
          <span>WS: {status}</span>
        </div>
      </header>

      {notifications.length > 0 && (
        <div className="pm-toast-stack" role="status">
          {notifications.map((note, idx) => (
            <div key={idx} className="pm-toast">
              {note}
            </div>
          ))}
        </div>
      )}

      {loading && <p className="pm-empty">Cargando mercado...</p>}
      {error && <p className="pm-error">{error}</p>}

      {!loading && !error && (
        <>
          <div className="pm-toolbar">
            <label className="pm-toggle">
              <input
                type="checkbox"
                checked={onlyWatchlist}
                onChange={(e) => setOnlyWatchlist(e.target.checked)}
              />
              <span>Solo Watchlist ({(watchlist ?? []).length})</span>
            </label>
          </div>

          <div className="pm-card pm-table-wrap">
            <table className="pm-table">
              <thead>
                <tr>
                  <th>Fav</th>
                  <th>Activo</th>
                  <th>Precio</th>
                  <th>Cambio previo</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {visibleAssets.map((asset) => {
                  const diff = asset.price - asset.previousPrice;
                  const deltaClass =
                    diff > 0
                      ? "pm-delta--up"
                      : diff < 0
                        ? "pm-delta--down"
                        : "pm-delta--flat";
                  const priceColor =
                    diff > 0
                      ? "var(--up)"
                      : diff < 0
                        ? "var(--down)"
                        : "var(--text-primary)";
                  const isSelected = selectedAsset?.id === asset.id;

                  return (
                    <tr
                      key={asset.id}
                      className={isSelected ? "is-selected" : undefined}
                    >
                      <td>
                        <button
                          type="button"
                          className="pm-star-btn"
                          onClick={() => toggleWatchlist(asset.id)}
                          aria-label={`Marcar ${asset.symbol} como favorito`}
                        >
                          {(watchlist ?? []).includes(asset.id) ? "★" : "☆"}
                        </button>
                      </td>
                      <td>
                        <div className="pm-asset-cell">
                          <span className="pm-symbol-badge">
                            {asset.symbol}
                          </span>
                          <span className="pm-asset-name">{asset.name}</span>
                        </div>
                      </td>
                      <td>
                        <span className="pm-price" style={{ color: priceColor }}>
                          ${asset.price.toFixed(2)}
                        </span>
                      </td>
                      <td>
                        <span className={`pm-delta ${deltaClass}`}>
                          {diff >= 0 ? "+" : ""}
                          {diff.toFixed(2)}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="pm-btn"
                          onClick={() => setSelectedId(asset.id)}
                        >
                          Ver gráfico
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="pm-grid-bottom">
            <PriceChart asset={selectedAsset} />

            <section className="pm-card" aria-label="Alertas de precio">
              <h2 className="pm-section-title">Alertas de precio</h2>

              <form onSubmit={handleCreateAlert} className="pm-form">
                <select
                  className="pm-select"
                  value={alertAssetId}
                  onChange={(e) => setAlertAssetId(e.target.value)}
                >
                  {(assets ?? []).map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.symbol} (${a.price.toFixed(2)})
                    </option>
                  ))}
                </select>

                <select
                  className="pm-select"
                  value={direction}
                  onChange={(e) =>
                    setDirection(e.target.value as AlertDirection)
                  }
                >
                  <option value="above">Sube de</option>
                  <option value="below">Baja de</option>
                </select>

                <input
                  type="number"
                  step="0.01"
                  className="pm-input"
                  placeholder="Precio objetivo"
                  value={targetPriceInput}
                  onChange={(e) => setTargetPriceInput(e.target.value)}
                  required
                />

                <button type="submit" className="pm-btn pm-btn--primary">
                  Crear alerta
                </button>
              </form>

              <ul className="pm-alert-list">
                {(alerts ?? []).map((alert) => (
                  <li key={alert.id} className="pm-alert-item">
                    <div>
                      <strong>{alert.assetId.toUpperCase()}</strong>{" "}
                      {alert.direction === "above" ? "≥" : "≤"} $
                      {alert.targetPrice}{" "}
                      <span
                        className={`pm-tag ${
                          alert.triggered
                            ? "pm-tag--triggered"
                            : "pm-tag--active"
                        }`}
                      >
                        {alert.triggered ? "Disparada" : "Activa"}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="pm-btn pm-btn--danger"
                      onClick={() => removeAlert(alert.id)}
                    >
                      Eliminar
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

export default App;