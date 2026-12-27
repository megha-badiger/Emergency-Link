/**
 * Express + Socket.IO Server for EMERGENCY LINK.
 */

import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server as SocketIOServer } from 'socket.io';
import { SCENARIO_DEFINITIONS, SUBNET_PLAN, TICK_INTERVAL_MS } from './constants.js';
import { NetworkSimulation } from './simulation.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3001);

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = http.createServer(app);
const io = new SocketIOServer(httpServer, { cors: { origin: '*', methods: ['GET', 'POST'] } });

const sim = new NetworkSimulation({
  onEvent: (_type, payload) => io.emit('state:snapshot', payload),
});

let lastBroadcast = 0;
setInterval(() => {
  if (!sim.isPaused && (sim.isRunning || sim.trafficRunning || sim.inFlightPackets.length > 0)) {
    sim.step(TICK_INTERVAL_MS);
    const now = Date.now();
    if (now - lastBroadcast >= 65) {
      lastBroadcast = now;
      io.emit('state:snapshot', sim.getSnapshot());
    }
  }
}, TICK_INTERVAL_MS);

// --- REST API ---
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    name: 'EMERGENCY LINK Simulation Server',
    nodes: sim.nodes.length,
    links: sim.links.length,
    realTransport: 'Socket.IO / WebSocket',
    simulatedNetwork: 'IPv4 / Ethernet CRC-16 / UDP+ACK / TCP / Dijkstra',
  });
});

app.get('/api/state', (_req, res) => res.json(sim.getSnapshot()));
app.get('/api/meta', (_req, res) => res.json({ scenarios: SCENARIO_DEFINITIONS, subnetPlan: SUBNET_PLAN }));

app.post('/api/config', (req, res) => {
  res.json({ ok: true, snapshot: sim.applyNetworkConfig(req.body || {}) });
});

app.post('/api/messages', (req, res) => {
  const result = sim.sendMessage(req.body || {});
  res.status(result.ok ? 200 : 400).json({ ...result, snapshot: sim.getSnapshot() });
});

app.post('/api/traffic/mode', (req, res) => {
  sim.setTrafficMode(req.body?.mode || 'normal');
  res.json({ ok: true, snapshot: sim.getSnapshot() });
});
app.post('/api/traffic/params', (req, res) => {
  sim.updateParams(req.body || {});
  res.json({ ok: true, snapshot: sim.getSnapshot() });
});
app.post('/api/traffic/priority', (req, res) => {
  sim.setPriorityScheduling(req.body?.enabled);
  res.json({ ok: true, snapshot: sim.getSnapshot() });
});
app.post('/api/traffic/start', (_req, res) => { sim.startTraffic(); res.json({ ok: true, snapshot: sim.getSnapshot() }); });
app.post('/api/traffic/increase', (_req, res) => { sim.increaseTraffic(); res.json({ ok: true, snapshot: sim.getSnapshot() }); });
app.post('/api/traffic/pause', (_req, res) => { sim.pauseTraffic(); res.json({ ok: true, snapshot: sim.getSnapshot() }); });
app.post('/api/traffic/resume', (_req, res) => { sim.resumeTraffic(); res.json({ ok: true, snapshot: sim.getSnapshot() }); });
app.post('/api/traffic/stop', (_req, res) => { sim.stopTraffic(); res.json({ ok: true, snapshot: sim.getSnapshot() }); });
app.post('/api/traffic/reset', (_req, res) => { sim.resetExperiment(); res.json({ ok: true, snapshot: sim.getSnapshot() }); });

app.post('/api/route/select', (req, res) => {
  const snapshot = sim.setActiveRoutePair(req.body?.sourceId, req.body?.destinationId);
  res.json({ ok: true, snapshot });
});

app.post('/api/failure/link', (req, res) => {
  const result = sim.failLink(req.body?.linkId, req.body?.sourceId, req.body?.destinationId);
  res.status(result.ok ? 200 : 400).json({ ...result, snapshot: sim.getSnapshot() });
});
app.post('/api/failure/node', (req, res) => {
  const result = sim.failNode(req.body?.nodeId);
  res.status(result.ok ? 200 : 400).json({ ...result, snapshot: sim.getSnapshot() });
});
app.post('/api/failure/loss-pct', (req, res) => {
  sim.setPacketLossPct(req.body?.pct ?? 0);
  res.json({ ok: true, snapshot: sim.getSnapshot() });
});
app.post('/api/recovery/restore', (req, res) => {
  const result = req.body?.linkId ? sim.restoreLink(req.body.linkId) : sim.restoreAll();
  res.json({ ...result, snapshot: sim.getSnapshot() });
});

app.post('/api/congestion-control/activate', (_req, res) => {
  const snapshot = sim.activateCongestionControl();
  res.json({ ok: true, snapshot });
});
app.post('/api/congestion-control/deactivate', (_req, res) => {
  const snapshot = sim.deactivateCongestionControl();
  res.json({ ok: true, snapshot });
});
app.post('/api/congestion-control/compare', (_req, res) => {
  const comparison = sim.runCongestionControlComparison();
  res.json({ ok: true, comparison, snapshot: sim.getSnapshot() });
});
app.post('/api/congestion-control/shaper', (req, res) => {
  const snapshot = sim.updateShaperConfig(req.body || {});
  res.json({ ok: true, snapshot });
});

app.post('/api/benchmark/priority', (_req, res) => {
  const comparison = sim.runPriorityComparison();
  res.json({ ok: true, comparison, snapshot: sim.getSnapshot() });
});
app.post('/api/benchmark/run', (_req, res) => {
  const results = sim.runFullBenchmark();
  res.json({ ok: true, results, snapshot: sim.getSnapshot() });
});

app.post('/api/reset', (_req, res) => {
  sim.resetExperiment();
  res.json({ ok: true, snapshot: sim.getSnapshot() });
});

app.get('/api/export/csv', (_req, res) => {
  const snap = sim.getSnapshot();
  const header = 'Scenario,Delivery Ratio (%),Avg Delay (ms),Packet Loss (%),Recovery Time (s),Congestion Success (%),Emergency Msgs,Emergency Pkts,Dropped Pkts,Retransmissions,Avg Utilization (%)';
  const rows = SCENARIO_DEFINITIONS.map((d) => {
    const r = snap.scenarioResults[d.id];
    if (!r) return null;
    const rec = d.id === 'afterRecovery' ? r.recoveryTimeSec : 'N/A';
    return `"${r.label}",${r.deliveryRatio},${r.avgDelayMs},${r.packetLossPct},${rec},${r.congestionSuccessRate},${r.emergencyGenerated},${r.emergencyPackets},${r.droppedPackets},${r.retransmissions},${r.avgUtilization}`;
  }).filter(Boolean);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="emergency-link-results.csv"');
  res.send([header, ...rows].join('\n'));
});

// --- Socket.IO ---
io.on('connection', (socket) => {
  socket.emit('state:snapshot', sim.getSnapshot());
});

// --- Static React Production Build ---
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

httpServer.listen(PORT, () => {
  console.log(`EMERGENCY LINK server listening on http://localhost:${PORT}`);
});
