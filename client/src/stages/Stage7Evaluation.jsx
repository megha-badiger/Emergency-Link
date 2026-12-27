import React, { useState } from 'react';
import { BarChart3, Play, RefreshCw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StageFooter, StageHeader } from '../components/StageHeaderFooter.jsx';

const SCENARIO_ORDER = [
  'normal',
  'high',
  'heavy',
  'packetLoss',
  'linkFailure',
  'afterRecovery',
];

export function Stage7Evaluation({ snapshot, onRunBenchmark, onBack, onNext, onOpenProtocols }) {
  const [running, setRunning] = useState(false);

  const m = snapshot?.metrics;
  const results = snapshot?.scenarioResults || {};
  const chartData = SCENARIO_ORDER.map((id) => results[id]).filter(Boolean).map((r) => ({
    ...r,
    shortLabel: r.label.replace('Network ', '').replace('Increased ', '').replace('Primary ', ''),
  }));

  const handleBenchmark = async () => {
    setRunning(true);
    try {
      await onRunBenchmark();
    } finally {
      setRunning(false);
    }
  };

  return (
    <div>
      <StageHeader
        stageNum={7}
        title="Performance Evaluation & Scenario Comparison"
        description="All five assignment metrics are calculated strictly from recorded simulation events. Run the 6-scenario benchmark to populate comparative charts using isolated live simulation runs."
        networkStatus={snapshot?.networkStatus}
        onOpenProtocols={onOpenProtocols}
      />

      {/* Action Bar */}
      <div className="card" style={{ marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14.5, color: '#0F2744' }}>
            Live Simulation Benchmark Engine
          </div>
          <div style={{ fontSize: 12.5, color: '#64748B' }}>
            Executes all 6 scenarios (Normal, High, Heavy, Packet Loss, Link Failure, After Recovery) through the real discrete-tick engine with zero hardcoded values.
          </div>
        </div>
        <button className="btn btn-primary" onClick={handleBenchmark} disabled={running}>
          {running ? <RefreshCw size={16} className="spin" /> : <Play size={16} />}
          {running ? 'Running 6 Real Simulations…' : 'Run 6-Scenario Benchmark'}
        </button>
      </div>

      {/* The 5 Required Metric Cards */}
      <div className="grid-5" style={{ marginBottom: 16 }}>
        <div className="stat-card green">
          <div className="stat-label">1. Delivery Ratio</div>
          <div className="stat-value">{m?.deliveryRatio ?? 0}%</div>
          <div className="stat-sub">(Delivered ÷ Generated) × 100</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">2. Avg Delivery Delay</div>
          <div className="stat-value">{m?.avgDelayMs ?? 0} ms</div>
          <div className="stat-sub">Reception − Generation</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-label">3. Packet Loss</div>
          <div className="stat-value">{m?.packetLossPct ?? 0}%</div>
          <div className="stat-sub">(Dropped ÷ Transmitted) × 100</div>
        </div>
        <div className="stat-card navy">
          <div className="stat-label">4. Recovery Time</div>
          <div className="stat-value">{m?.recoveryTimeSec ?? 0} s</div>
          <div className="stat-sub">Detection → Restoration</div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">5. Congestion Success</div>
          <div className="stat-value">{m?.congestionSuccessRate ?? 0}%</div>
          <div className="stat-sub">Emergency success under load</div>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 36, marginBottom: 16 }}>
          <BarChart3 size={34} color="#0284C7" style={{ marginBottom: 8 }} />
          <div style={{ fontWeight: 700, fontSize: 16, color: '#0F2744', marginBottom: 6 }}>
            No Scenario Comparison Data Recorded Yet
          </div>
          <p style={{ color: '#64748B', fontSize: 13.5, maxWidth: 500, margin: '0 auto 14px' }}>
            Click <strong>Run 6-Scenario Benchmark</strong> to execute every scenario through the real simulation engine and display all 5 comparison charts and the full table.
          </p>
          <button className="btn btn-cyan" onClick={handleBenchmark} disabled={running}>
            <Play size={16} /> Execute Benchmark Now
          </button>
        </div>
      ) : (
        <>
          <div className="grid-2" style={{ marginBottom: 14 }}>
            <div className="card">
              <div className="card-title">Emergency Delivery Ratio Comparison (%)</div>
              <div style={{ width: '100%', height: 225 }}>
                <ResponsiveContainer>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="shortLabel" tick={{ fontSize: 10.5 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="deliveryRatio" name="Delivery Ratio (%)" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry) => <Cell key={entry.id} fill={entry.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-title">Average Message Delivery Delay (ms)</div>
              <div style={{ width: '100%', height: 225 }}>
                <ResponsiveContainer>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="shortLabel" tick={{ fontSize: 10.5 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="avgDelayMs" name="Avg Delay (ms)" fill="#0284C7" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid-3" style={{ marginBottom: 14 }}>
            <div className="card">
              <div className="card-title">Packet Loss Comparison (%)</div>
              <div style={{ width: '100%', height: 205 }}>
                <ResponsiveContainer>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="shortLabel" tick={{ fontSize: 9.5 }} />
                    <YAxis tick={{ fontSize: 10.5 }} />
                    <Tooltip />
                    <Bar dataKey="packetLossPct" name="Packet Loss (%)" fill="#EA580C" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-title">Network Recovery Time (s)</div>
              <div style={{ width: '100%', height: 205 }}>
                <ResponsiveContainer>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="shortLabel" tick={{ fontSize: 9.5 }} />
                    <YAxis tick={{ fontSize: 10.5 }} />
                    <Tooltip />
                    <Bar dataKey="recoveryTimeSec" name="Recovery Time (s)" fill="#0891B2" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-title">Congestion Success Rate (%)</div>
              <div style={{ width: '100%', height: 205 }}>
                <ResponsiveContainer>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="shortLabel" tick={{ fontSize: 9.5 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10.5 }} />
                    <Tooltip />
                    <Bar dataKey="congestionSuccessRate" name="Success Rate (%)" fill="#16A34A" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Experiment Comparison Table</div>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Scenario</th>
                    <th>Delivery Ratio</th>
                    <th>Avg Delay</th>
                    <th>Packet Loss</th>
                    <th>Recovery Time</th>
                    <th>Congestion Success</th>
                    <th>Emg Deliv / Gen</th>
                    <th>Retransmissions</th>
                  </tr>
                </thead>
                <tbody>
                  {chartData.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 700 }}>
                          <span style={{ width: 9, height: 9, borderRadius: '50%', background: r.color }} />
                          {r.label}
                        </span>
                      </td>
                      <td><strong>{r.deliveryRatio}%</strong></td>
                      <td>{r.avgDelayMs} ms</td>
                      <td>{r.packetLossPct}%</td>
                      <td>{r.recoveryTimeSec} s</td>
                      <td>{r.congestionSuccessRate}%</td>
                      <td>{r.emergencyDelivered} / {r.emergencyGenerated}</td>
                      <td>{r.retransmissions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <StageFooter
        onBack={onBack}
        backLabel="Back: Automatic Recovery"
        onNext={onNext}
        nextLabel="Next: Final Results & Report"
      />
    </div>
  );
}
