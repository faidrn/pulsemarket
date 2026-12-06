import http = require("node:http");
import ws = require("ws");

interface ServerAsset {
    id: string;
    symbol: string;
    name: string;
    price: number;
    previousPrice: number;
    change24h: number;
    history: number[];
}

const initialAssets: ServerAsset[] = [
    { 
        id: "btc", 
        symbol: "BTC", 
        name: "Bitcoin", 
        price: 88420, 
        previousPrice: 87900, 
        change24h: 2.4, 
        history: [86500, 87100, 87900, 88420] 
    },
    {
    id: "eth",
    symbol: "ETH",
    name: "Ethereum",
    price: 3120,
    previousPrice: 3145,
    change24h: -1.1,
    history: [3190, 3175, 3160, 3145, 3120],
  },
  {
    id: "aapl",
    symbol: "AAPL",
    name: "Apple Inc.",
    price: 238.5,
    previousPrice: 237.2,
    change24h: 1.35,
    history: [234.8, 235.6, 236.4, 237.2, 238.5],
  },
  {
    id: "nvda",
    symbol: "NVDA",
    name: "NVIDIA Corp.",
    price: 142.8,
    previousPrice: 141.0,
    change24h: 3.1,
    history: [138.2, 139.5, 140.1, 141.0, 142.8],
  },
];

let assets = structuredClone(initialAssets);

const server = http.createServer((req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.url === "/api/assets" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(assets));
        return;
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not Found" }));
});

const wss = new ws.WebSocketServer({ server });

wss.on("connection", (socket: ws.WebSocket) => {
    socket.send(JSON.stringify({ type: "snapshot", assets }));
});

setInterval(() => {
    const index = Math.floor(Math.random() * assets.length);
    const target = assets[index];
    if (!target) {
        return;
    }

    const driftPercent = (Math.random() - 0.49) * 0.012; // entre -0.59% y +0.61%
    const nextPrice = Number(Math.max(0.01, target.price * (1 + driftPercent)).toFixed(2));

    target.previousPrice = target.price;
    target.price = nextPrice;
    target.history = [...target.history.slice(-29), nextPrice];

    const tick = {
        type: "price_tick",
        assetId: target.id,
        price: nextPrice,
        timestamp: Date.now(),
    };

    const payload = JSON.stringify(tick);
    for (const client of wss.clients) {
        if (client.readyState === ws.WebSocket.OPEN) {
            client.send(payload);
        }
    }
}, 1000);

const PORT = Number(process.env.PORT) || 4000;
server.listen(PORT, () => {
    console.log(`PulseMarket server listening on http://localhost:${PORT}`);
});