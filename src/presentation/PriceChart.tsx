import type { Asset } from "../domain/market";

interface PriceChartProps {
    asset: Asset | undefined;
}

export function PriceChart({ asset }: PriceChartProps) {
    if (!asset || asset.history.length < 2) {
        return <p>Selecciona un activo para ver su evolución.</p>;
    }

    const width = 560;
    const height = 180;
    const pad = 16;

    const min = Math.min(...asset.history);
    const max = Math.max(...asset.history);
    const span = max - min || 1; // Avoid division by zero

    const points = asset.history
        .map((value, idx) => {
            const x = pad + (idx / (asset.history.length - 1)) * (width - pad * 2);
            const y = height - pad - ((value - min) / span) * (height - pad * 2);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ");

        const rising = asset.price >= asset.previousPrice;

        return (
            <section aria-label={`Gráfico de ${asset.name}`}>
                <h3>
                    {asset.name} ({asset.symbol}) - ${asset.price.toFixed(2)}
                </h3>
                <svg 
                    viewBox={`0 0 ${width} ${height}`}
                    style={{ width: "100%", maxWidth: width, border: "1px solid #d1d5db", borderRadius: 8 }}
                >
                    <polyline
                        fill="none"
                        stroke={rising ? "#16a34a" : "#dc2626"}
                        strokeWidth="2.5"
                        points={points}
                    />
                </svg>
            </section>
        );
    }