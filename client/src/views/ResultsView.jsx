import React, { useState } from 'react';
import { BarChart3, Download, Play, RefreshCw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getExportUrl } from '../lib/socket.js';

const ORDER = [
  'normal',
  'high',
  'heavy',
  'congestionPriority',
  'packetLoss',
  'linkFailure',
  'afterRecovery',
];

export function ResultsView({ snapshot, onRunBenchmark }) {
  const [running, setRunning] = useState(false);

  const m = snapshot?.metrics;
  const results = snapshot?.scenarioResults || {};
  const cmp = snapshot?.priorityComparison;
  const rows = ORDER.map((id) => results[id]).filter(Boolean);

  const handleRun = async () => {
    setRunning(true);
    try { await onRunBenchmark(); } finally { setRunning(false); }
  };

  return (
    <div className="results-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0F2744' }}>5. Performance Evaluation</h1>
          <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#64748B' }}>
            All five assignment metrics computed from actual simulated packet events (packet loss avoids double-counting retransmissions).
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={handleRun} disabled={running}>
            {running ? <RefreshCw size={15} className="spin" /> : <Play size={15} />}
            {running ? 'Running 7 Experiments…' : 'Run 7-Scenario Evaluation'}
          </button>
          <a className="btn btn-outline" href={getExportUrl('csv')} download="emergency-link-results.csv">
            <Download size={15} /> Export CSV
          </a>
        </div>
      </div>

      {/* Exact 5 Required Metrics */}
      <div className="grid-5" style={{ marginBottom: 14 }}>
        <div className="stat-card green">
          <div className="stat-label">1. Delivery Ratio</div>
          <div className="stat-value">{m?.deliveryRatio ?? 0}%</div>
          <div className="stat-formula">Delivered / Generated × 100</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">2. Avg Delivery Delay</div>
          <div className="stat-value">{m?.avgDelayMs ?? 0} ms</div>
          <div className="stat-formula">Mean(t_recv − t_gen)</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-label">3. Packet Loss</div>
          <div className="stat-value">{m?.packetLossPct ?? 0}%</div>
          <div className="stat-formula">Unique Dropped / Generated × 100</div>
        </div>
        <div className="stat-card navy">
          <div className="stat-label">4. Recovery Time</div>
          <div className="stat-value">{m?.recoveryTimeSec ?? 0} s</div>
          <div className="stat-formula">t_restored − t_detected</div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">5. Congestion Success</div>
          <div className="stat-value">{m?.congestionSuccessRate ?? 0}%</div>
          <div className="stat-formula">Congestion Deliv / Gen × 100</div>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 34 }}>
          <BarChart3 size={30} color="#0284C7" style={{ marginBottom: 8 }} />
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>No Evaluation Data Yet</div>
          <div style={{ fontSize: 13, color: '#64748B', marginBottom: 12 }}>
            Click <strong>Run 7-Scenario Evaluation</strong> to run Normal, High, Heavy (FIFO), Priority Scheduling, Packet Loss, Link Failure, and After Recovery through the real simulation engine.
          </div>
          <button className="btn btn-cyan" onClick={handleRun} disabled={running}>
            <Play size={15} /> Run Benchmark Now
          </button>
        </div>
      ) : (
        <>
          <div className="card" style={{ marginBottom: 14, overflowX: 'auto' }}>
            <div className="card-title">Scenario Comparison Table</div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Condition</th>
                  <th>Delivery Ratio</th>
                  <th>Avg Delay</th>
                  <th>Packet Loss</th>
                  <th>Recovery Time</th>
                  <th>Congestion Success</th>
                  <th>Emg Pkts / Drops / Retries</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.label}</strong></td>
                    <td>{r.deliveryRatio}%</td>
                    <td>{r.avgDelayMs} ms</td>
                    <td>{r.packetLossPct}%</td>
                    <td>{(r.id === 'linkFailure' || r.id === 'afterRecovery') ? `${r.recoveryTimeSec} s` : 'N/A'}</td>
                    <td>{r.id === 'normal' ? 'N/A' : `${r.congestionSuccessRate}%`}</td>
                    <td className="mono">{r.emergencyPackets} / {r.droppedPackets} / {r.retransmissions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* All 5 Dedicated Charts */}
          <div className="grid-2" style={{ marginBottom: 14 }}>
            <div className="card">
              <div className="card-title">Emergency Delivery Ratio (%)</div>
              <div style={{ width: '100%', height: 210 }}>
                <ResponsiveContainer>
                  <BarChart data={rows}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="label" tick={{ fontSize: 9.5 }} interval={0} angle={-12} textAnchor="end" height={46} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10.5 }} />
                    <Tooltip />
                    <Bar dataKey="deliveryRatio" name="Delivery %" radius={[5, 5, 0, 0]}>
                      {rows.map((e) => <Cell key={e.id} fill={e.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-title">Message Delivery Delay (ms)</div>
              <div style={{ width: '100%', height: 210 }}>
                <ResponsiveContainer>
                  <BarChart data={rows}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="label" tick={{ fontSize: 9.5 }} interval={0} angle={-12} textAnchor="end" height={46} />
                    <YAxis tick={{ fontSize: 10.5 }} />
                    <Tooltip />
                    <Bar dataKey="avgDelayMs" name="Delay (ms)" fill="#0284C7" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid-3" style={{ marginBottom: 14 }}>
            <div className="card">
              <div className="card-title">Packet Loss (%)</div>
              <div style={{ width: '100%', height: 195 }}>
                <ResponsiveContainer>
                  <BarChart data={rows}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="label" tick={{ fontSize: 8.5 }} interval={0} angle={-18} textAnchor="end" height={48} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="packetLossPct" name="Loss %" fill="#EA580C" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-title">Recovery Time (s)</div>
              <div style={{ width: '100%', height: 195 }}>
                <ResponsiveContainer>
                  <BarChart data={rows.filter((r) => r.recoveryTimeSec > 0)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="recoveryTimeSec" name="Recovery (s)" fill="#0891B2" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-title">Congestion Success Rate (%)</div>
              <div style={{ width: '100%', height: 195 }}>
                <ResponsiveContainer>
                  <BarChart data={rows.filter((r) => r.id !== 'normal')}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="label" tick={{ fontSize: 8.5 }} interval={0} angle={-18} textAnchor="end" height={48} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="congestionSuccessRate" name="Success %" fill="#16A34A" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {cmp && (
            <div className="card" style={{ marginBottom: 14 }}>
              <div className="card-title">Fair Priority Scheduling Comparison (Same Network Load)</div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Experiment</th>
                    <th>Delivery Ratio</th>
                    <th>Avg Delay</th>
                    <th>Queue Waiting Time</th>
                    <th>Packet Loss</th>
                    <th>Congestion Success</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>{cmp.withoutPriority.label}</strong></td>
                    <td>{cmp.withoutPriority.deliveryRatio}%</td>
                    <td>{cmp.withoutPriority.avgDelayMs} ms</td>
                    <td>{cmp.withoutPriority.queueWaitMs} ms</td>
                    <td>{cmp.withoutPriority.packetLossPct}%</td>
                    <td>{cmp.withoutPriority.congestionSuccessRate}%</td>
                  </tr>
                  <tr style={{ background: '#F0FDF4' }}>
                    <td><strong>{cmp.withPriority.label}</strong></td>
                    <td><strong>{cmp.withPriority.deliveryRatio}%</strong></td>
                    <td><strong>{cmp.withPriority.avgDelayMs} ms</strong></td>
                    <td><strong>{cmp.withPriority.queueWaitMs} ms</strong></td>
                    <td>{cmp.withPriority.packetLossPct}%</td>
                    <td><strong>{cmp.withPriority.congestionSuccessRate}%</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          <div className="card">
            <div className="card-title">Key Observations</div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.8, color: '#334155', lineHeight: 1.65 }}>
              {results.normal && results.heavy && (
                <li>Under heavy congestion without priority handling, delivery fell from <strong>{results.normal.deliveryRatio}%</strong> to <strong>{results.heavy.deliveryRatio}%</strong> and delay rose from <strong>{results.normal.avgDelayMs} ms</strong> to <strong>{results.heavy.avgDelayMs} ms</strong>.</li>
              )}
              {results.heavy && results.congestionPriority && (
                <li>Enabling Weighted Fair Priority Scheduling under the exact same heavy congestion raised delivery to <strong>{results.congestionPriority.deliveryRatio}%</strong> and lowered delay to <strong>{results.congestionPriority.avgDelayMs} ms</strong>.</li>
              )}
              {results.linkFailure && results.afterRecovery && (
                <li>After failing primary link <strong>L09</strong>, Dijkstra calculated a surviving alternate route and restored communication in <strong>{results.afterRecovery.recoveryTimeSec} s</strong>.</li>
              )}
              {results.packetLoss && (
                <li>With <strong>20%</strong> injected packet loss, CRC-16 error checks + bounded UDP ACK retransmissions triggered <strong>{results.packetLoss.retransmissions}</strong> retry(ies) to keep delivery at <strong>{results.packetLoss.deliveryRatio}%</strong>.</li>
              )}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
