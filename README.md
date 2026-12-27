# EMERGENCY LINK
**Reliable Emergency Communication & Automatic Recovery Simulator**

A clean, full-viewport Computer Networks laboratory simulator built with **React + Vite + Recharts** and **Node.js + Express + Socket.IO**.

## Guided 5-Stage Workflow
One shared, full-size interactive **11-node redundant network topology** stays on screen across Stages 1–4:

1. **Network Setup** — Inspect all 11 devices (`Emergency Control Centre`, `Primary Server`, `Backup Server`, `Router 1–3`, `Ambulance 1–2`, `City Hospital`, `Police Station`, `Fire Station`) and clickable redundant links; configure bandwidth, packet size, queue capacity, and base delay.
2. **Normal Communication** — Send emergency messages and watch blue packets travel hop-by-hop and return green diamond ACKs.
3. **Traffic & Congestion** — Switch between `Normal`, `High`, and `Heavy` traffic, watch link colors change (`Green → Orange → Red`) with live utilization %, adjust sliders, and toggle **Priority Scheduling ON vs FIFO**.
4. **Failure & Recovery** — Click any link directly on the topology (or select from the dropdown) to fail it, inject packet loss (`0% / 5% / 10% / 20% / 30%`), and watch **Dijkstra’s algorithm** select and activate the backup route automatically.
5. **Performance Results** — View the 5 exact assignment metrics with formulas, 5-scenario comparison table, delay/loss charts, key observations, and CSV export.

## Startup Instructions
```powershell
cd C:\Users\rajku\.gemini\antigravity\scratch\emergency-link

# Run engine unit tests
npm run test:sim

# Build & start single-server demo (http://localhost:3001)
npm run build
npm start

# Or run dev mode with hot reload (http://localhost:5173)
npm run dev
```

## Architecture
- **Simulated Network Layer** (`server/src/`): Virtual private IPv4 (`10.10.1–6.0/24`), Ethernet `0x0800` frames with real **CRC-16-CCITT** (`0x1021`), UDP+ACK/RTO & TCP simulation, Priority vs FIFO queueing, and Dijkstra shortest-path failover.
- **Real Transport Channel**: Express REST API + Socket.IO WebSocket streaming live simulation snapshots to the React UI.
