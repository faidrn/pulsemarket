# PulseMarket — Real-Time Crypto Market Terminal

Full-stack application with a financial terminal aesthetic that streams real-time digital asset price updates via **WebSockets**, featuring dynamic SVG charts, watchlist management, and configurable price alerts.

🔗 **Live Demo:** [https://pulsemarket-client.netlify.app/](https://pulsemarket-client.netlify.app/)  
⚙️ **API / Backend:** [https://pulsemarket-server.onrender.com/api/assets](https://pulsemarket-server.onrender.com/api/assets)

> **Note on the live server:** The backend is hosted on a free Render instance. If it hasn't received traffic in the last 15 minutes, it may take 30 to 60 seconds to wake up on the first visit.

---

## ✨ Key Features

- **Real-Time Data:** Persistent connection via WebSockets (`ws://` / `wss://`) with automatic reconnection and visible connection status in the UI.
- **Interactive SVG Charts:** Asset price history visualization with continuous updates and no heavy third-party charting dependencies.
- **Watchlist & Quick Filters:** Personalized asset tracking and instant search.
- **Price Alert System:** Create and manage price threshold alerts with on-screen notifications.
- **Responsive Terminal Design:** Dark interface optimized with CSS variables for both desktop and mobile devices.

---

## 🏗️ Monorepo Architecture

The project is structured as a monorepo split into two independent applications:

```text
pulsemarket/
├── apps/
│   ├── web/          # React + TypeScript + Vite frontend (deployed on Netlify)
│   └── server/       # Node.js + TypeScript + WebSockets backend (deployed on Render)
├── .gitignore
└── README.md
```

## 🤖 Tech Stack

+ **Frontend (`apps/web`):** React, TypeScript, Vite, Modern CSS (Custom Properties), Native WebSocket API.
+ **Backend (`apps/server`):** Node.js, TypeScript, `ws` (WebSocket Server), REST API for initial asset loading.
+ **Deployment:** Netlify (Frontend) + Render (Backend).


## 🚀 Running Locally
### Prerequisites

+ **Node.js** v20 or higher
+ **pnpm** (recommended) or **npm**


1. Clone the repository
```bash
git clone [https://github.com/faidrn/pulsemarket.git](https://github.com/faidrn/pulsemarket.git)
cd pulsemarket
```

2. Configure environment variables

Inside `apps/web`, create a `.env` file (you can use `.env.example` as a template):

```bash
VITE_API_BASE_URL=http://localhost:4000/api
VITE_WS_URL=ws://localhost:4000
```

3. Install dependencies and start both services

Open two terminal windows from the root of the project:

**Terminal 1 — Server (`apps/server`):**

```bash
pnpm --dir apps/server install
pnpm --dir apps/server start
```

**Terminal 2 — Frontend (`apps/web`):**

```bash
pnpm --dir apps/web install
pnpm --dir apps/web run dev
```

Open `http://localhost:5173` in your browser to see the application running locally.


## 🌐 Production Environment Variables

  | Variable  | Service | Production Example  |
  | ------------- | ------------- | ------------- |
  | `VITE_API_BASE_URL`  | Frontend (Netlify)  | `https://pulsemarket-server.onrender.com/api`  |
  | `VITE_WS_URL`  | Frontend (Netlify)  | `wss://pulsemarket-server.onrender.com`  |
  | `PORT`  | Backend (Render)  | Automatically injected by Render  |