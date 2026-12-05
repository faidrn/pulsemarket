import type { Asset } from "../domain/market";

interface PriceChartProps {
  asset: Asset | undefined;
}

export function PriceChart({ asset }: PriceChartProps) {
  if (!asset || !Array.isArray(asset.history) || asset.history.length < 2) {
    return (
      <section className="pm-card" aria-label="Gráfico de precios">
        <h2 className="pm-section-title">Gráfico en vivo</h2>
        <p className="pm-empty">Selecciona un activo para ver su evolución.</p>
      </section>
    );
  }

  const width = 560;
  const height = 190;
  const padX = 14;
  const padY = 18;

  const min = Math.min(...asset.history);
  const max = Math.max(...asset.history);
  const span = max - min || 1;

  const coords = asset.history.map((value, idx) => {
    const x =
      padX + (idx / (asset.history.length - 1)) * (width - padX * 2);
    const y =
      height - padY - ((value - min) / span) * (height - padY * 2);
    return { x, y };
  });

  const linePoints = coords
    .map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");

  const areaPoints = [
    `${coords[0].x.toFixed(1)},${(height - padY).toFixed(1)}`,
    ...coords.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`),
    `${coords[coords.length - 1].x.toFixed(1)},${(height - padY).toFixed(1)}`,
  ].join(" ");

  const rising = asset.price >= asset.previousPrice;
  const strokeColor = rising ? "#22c55e" : "#ef4444";
  const gradientId = `area-grad-${asset.id}`;

  return (
    <section className="pm-card" aria-label={`Gráfico de ${asset.name}`}>
      <div className="pm-chart-header">
        <div>
          <h2 className="pm-section-title" style={{ marginBottom: "0.15rem" }}>
            {asset.name}{" "}
            <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>
              ({asset.symbol})
            </span>
          </h2>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
            Últimos {asset.history.length} puntos
          </span>
        </div>
        <span
          className="pm-chart-price"
          style={{ color: rising ? "var(--up)" : "var(--down)" }}
        >
          ${asset.price.toFixed(2)}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="pm-chart-svg"
        role="img"
        aria-label={`Evolución de precio de ${asset.symbol}`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.28" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75].map((ratio) => {
          const y = padY + ratio * (height - padY * 2);
          return (
            <line
              key={ratio}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="rgba(148, 163, 184, 0.12)"
              strokeDasharray="4 4"
            />
          );
        })}

        <polygon points={areaPoints} fill={`url(#${gradientId})`} />
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={linePoints}
        />
      </svg>
    </section>
  );
}