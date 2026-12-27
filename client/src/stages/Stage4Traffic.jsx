import React from 'react';
import {
  Activity,
  BarChart3,
  Pause,
  Play,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StageFooter, StageHeader } from '../components/StageHeaderFooter.jsx';

export function Stage4Traffic({
  snapshot,
  onSetMode,
  onUpdateParams,
  onStart,
  onPause,
  onResume,
  onResetTraffic,
  onBack,
  onNext,
  onOpenProtocols,
}) {
  const m = snapshot?.metrics;
  const t = m?.totals || {};
  const params = snapshot?.params || {};
  const history = snapshot?.trafficHistory || [];
  const mode = snapshot?.trafficMode || 'normal';

  const modes = [
    { id: 'normal', title: 'Normal Traffic', desc: '6 pkt/s • 1% loss', color: '#16A34A', bg: '#DCFCE7' },
    { id: 'high', title: 'High Traffic', desc: '22 pkt/s • 6% loss', color: '#0284C7', bg: '#E0F2FE' },
    { id: 'heavy', title: 'Heavy Congestion', desc: '48 pkt/s • 16% loss', color: '#EA580C', bg: '#FFEDD5' },
  ];

  return (
    <div>
      <StageHeader
        stageNum={4}
        title="Network Traffic Monitoring & Congestion Control"
        description="Increase traffic load to observe strict priority scheduling, queue buildup, queueing delay, link utilization, and packet loss in real time."
        networkStatus={snapshot?.networkStatus}
        onOpenProtocols={onOpenProtocols}
      />

      {/* Traffic Mode Selector + Transport Controls */}
      <div className="card" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {modes.map((md) => (
              <button
                key={md.id}
                onClick={() => onSetMode(md.id)}
                className="btn"
                style={{
                  background: mode === md.id ? md.color : '#fff',
                  color: mode === md.id ? '#fff' : '#0F2744',
                  borderColor: mode === md.id ? md.color : '#C2D1E2',
                  boxShadow: mode === md.id ? '0 4px 12px rgba(15,39,68,0.16)' : 'none',
                }}
              >
                <span>{md.title}</span>
                <span style={{ fontSize: 11, opacity: 0.88 }}>({md.desc})</span>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {!snapshot?.trafficRunning && !snapshot?.isPaused && (
              <button className="btn btn-success" onClick={onStart}>
                <Play size={16} /> Start Traffic
              </button>
            )}
            {snapshot?.trafficRunning && (
              <button className="btn btn-warning" onClick={onPause}>
                <Pause size={16} /> Pause Traffic
              </button>
            )}
            {snapshot?.isPaused && (
              <button className="btn btn-success" onClick={onResume}>
                <Play size={16} /> Resume Traffic
              </button>
            )}
            <button className="btn btn-outline" onClick={onResetTraffic}>
              <RotateCcw size={16} /> Reset
            </button>
          </div>
        </div>
      </div>

      {/* Live 9-Metric Grid (strictly event-derived!) */}
      <div className="grid-5" style={{ marginBottom: 14 }}>
        <div className="stat-card navy">
          <div className="stat-label">Incoming Packets</div>
          <div className="stat-value">{t.incomingPackets || 0}</div>
          <div className="stat-sub">Enqueued at source</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Outgoing Packets</div>
          <div className="stat-value">{t.outgoingPackets || 0}</div>
          <div className="stat-sub">Hop forwards completed</div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">Emergency / Normal</div>
          <div className="stat-value" style={{ fontSize: 21 }}>
            {t.emergencyPacketsGenerated || 0} <span style={{ color: '#94A3B8', fontWeight: 500 }}>/</span> {t.normalPacketsGenerated || 0}
          </div>
          <div className="stat-sub">Priority vs telemetry</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Successfully Sent</div>
          <div className="stat-value">{t.successfullyTransmitted || 0}</div>
          <div className="stat-sub">End-to-end delivered</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-label">Dropped Packets</div>
          <div className="stat-value">{t.droppedPackets || 0}</div>
          <div className="stat-sub">CRC: {t.crcErrors || 0} • Q: {t.queueDrops || 0}</div>
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: 14 }}>
        <div className="stat-card">
          <div className="stat-label">Packets Waiting in Queue</div>
          <div className="stat-value">{m?.queueWaiting || 0}</div>
          <div className="stat-sub">Across all active link buffers</div>
        </div>
        <div className="stat-card navy">
          <div className="stat-label">Network Utilization</div>
          <div className="stat-value">{m?.avgUtilization || 0}%</div>
          <div className="stat-sub">Computed from bits vs link capacity</div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">Current Packet Loss</div>
          <div className="stat-value">{m?.packetLossPct || 0}%</div>
          <div className="stat-sub">Dropped ÷ Total Transmitted</div>
        </div>
      </div>

      <div className="split-form">
        {/* Controls */}
        <div className="card">
          <div className="card-title">
            <Sliders size={17} color="#0284C7" /> Traffic Parameters
          </div>

          <div className="field">
            <label><span>Packet Generation Rate</span><strong>{params.packetRate} pkt/s</strong></label>
            <input type="range" min="1" max="60" value={params.packetRate || 6}
              onChange={(e) => onUpdateParams({ packetRate: Number(e.target.value) })} className="range" />
          </div>
          <div className="field">
            <label><span>Network Bandwidth Scale</span><strong>{params.bandwidthMbps} Mbps</strong></label>
            <input type="range" min="1" max="20" value={params.bandwidthMbps || 10}
              onChange={(e) => onUpdateParams({ bandwidthMbps: Number(e.target.value) })} className="range" />
          </div>
          <div className="field">
            <label><span>Packet Size</span><strong>{params.packetSizeBytes} bytes</strong></label>
            <input type="range" min="128" max="2048" step="64" value={params.packetSizeBytes || 512}
              onChange={(e) => onUpdateParams({ packetSizeBytes: Number(e.target.value) })} className="range" />
          </div>
          <div className="field">
            <label><span>Queue Capacity</span><strong>{params.queueCapacity} pkts/link</strong></label>
            <input type="range" min="6" max="50" value={params.queueCapacity || 24}
              onChange={(e) => onUpdateParams({ queueCapacity: Number(e.target.value) })} className="range" />
          </div>
          <div className="field">
            <label><span>Packet Loss Probability</span><strong>{Math.round((params.packetLossProb || 0) * 100)}%</strong></label>
            <input type="range" min="0" max="50" value={Math.round((params.packetLossProb || 0) * 100)}
              onChange={(e) => onUpdateParams({ packetLossProb: Number(e.target.value) / 100 })} className="range" />
          </div>
          <div className="field">
            <label><span>Simultaneous Emergency Load</span><strong>{params.simultaneousMessages} streams</strong></label>
            <input type="range" min="1" max="8" value={params.simultaneousMessages || 1}
              onChange={(e) => onUpdateParams({ simultaneousMessages: Number(e.target.value) })} className="range" />
          </div>
        </div>

        {/* Real-time Recharts Graphs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card">
            <div className="card-title">
              <Activity size={17} color="#0284C7" /> Real-Time Emergency vs Normal Traffic
            </div>
            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer>
                <AreaChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Area type="monotone" dataKey="normal" name="Normal Traffic" stroke="#0284C7" fill="#BAE6FD" strokeWidth={2} />
                  <Area type="monotone" dataKey="emergency" name="Emergency Traffic" stroke="#DC2626" fill="#FECACA" strokeWidth={2.2} />
                  <Area type="monotone" dataKey="dropped" name="Dropped Packets" stroke="#EA580C" fill="#FED7AA" strokeWidth={1.8} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <div className="card-title">
              <BarChart3 size={17} color="#0891B2" /> Queue Depth, Utilization (%) &amp; Packet Loss (%)
            </div>
            <div style={{ width: '100%', height: 210 }}>
              <ResponsiveContainer>
                <LineChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="utilization" name="Utilization %" stroke="#0F2744" strokeWidth={2.4} dot={false} />
                  <Line type="monotone" dataKey="queueLength" name="Queue Length" stroke="#0891B2" strokeWidth={2.2} dot={false} />
                  <Line type="monotone" dataKey="packetLossPct" name="Packet Loss %" stroke="#DC2626" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <StageFooter
        onBack={onBack}
        backLabel="Back: Dispatch"
        onNext={onNext}
        nextLabel="Next: Failure Simulation"
      />
    </div>
  );
}
