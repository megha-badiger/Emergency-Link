import React, { useState } from 'react';
import { BarChart3, Download, Play, RefreshCw } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getExportUrl } from '../lib/socket.js';

const CONDITIONS = [
  { id: 'normal', label: 'Normal Network', color: '#16A34A' },
  { id: 'high', label: 'Increased Traffic', color: '#EA580C' },
  { id: 'heavy', label: 'Congested Network', color: '#DC2626' },
  { id: 'congestionPriority', label: 'Congested + Priority Scheduling', color: '#0284C7' },
  { id: 'afterRecovery', label: 'Link Failure and Recovery', color: '#0891B2' },
];

export function EvaluationView({ snapshot, onRunBenchmark }) {
  const [running, setRunning] = useState(false);
  const results = snapshot?.scenarioResults || {};
  const hasAny = Object.keys(results).length > 0;
  const testedRows = CONDITIONS.map((c) => results[c.id]).filter(Boolean);
  const activePair = snapshot?.activePair;

  const handleRun = async () => {
    setRunning(true);
    try { await onRunBenchmark(); } finally { setRunning(false); }
  };

  const normal = results.normal;
  const high = results.high;
  const heavy = results.heavy;
  const prio = results.congestionPriority;
  const rec = results.afterRecovery;

  return (
    <div className="eval-full-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0F2744' }}>
            5. Performance Evaluation
          </h1>
          <p style={{ margin: '3px 0 0', fontSize: 13, color: '#475569' }}>
            Active communication evaluated: <strong>{activePair?.sourceName || 'Ambulance 1'} → {activePair?.destinationName || 'City Hospital'}</strong> • Actual simulation measurements only.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={handleRun} disabled={running}>
            {running ? <RefreshCw size={15} className="spin" /> : <Play size={15} />}
            {running ? 'Running All 5 Experiments…' : 'Run All 5 Experiments'}
          </button>
          <a className="btn btn-outline" href={getExportUrl('csv')} download="emergency-link-results.csv">
            <Download size={15} /> Export CSV
          </a>
        </div>
      </div>

      {/* Clear 5-Condition Comparison Table (shows "Not tested" instead of fake 0s!) */}
      <div className="card" style={{ marginBottom: 14, overflowX: 'auto' }}>
        <div className="card-title">Performance Comparison Across 5 Network Conditions</div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Network Condition</th>
              <th>Delivery Ratio (%)</th>
              <th>Delay (ms)</th>
              <th>Packet Loss (%)</th>
              <th>Recovery Time (s)</th>
              <th>Success Rate (%)</th>
            </tr>
          </thead>
          <tbody>
            {CONDITIONS.map((c) => {
              const r = results[c.id];
              return (
                <tr key={c.id}>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                      <span style={{ width: 9, height: 9, borderRadius: '50%', background: c.color }} />
                      {c.label}
                    </span>
                  </td>
                  <td>{r ? <strong>{r.deliveryRatio}%</strong> : <span className="muted-tag">Not tested</span>}</td>
                  <td>{r ? `${r.avgDelayMs} ms` : <span className="muted-tag">Not tested</span>}</td>
                  <td>{r ? `${r.packetLossPct}%` : <span className="muted-tag">Not tested</span>}</td>
                  <td>{r ? (c.id === 'afterRecovery' ? `${r.recoveryTimeSec} s` : 'N/A') : <span className="muted-tag">Not tested</span>}</td>
                  <td>{r ? (c.id === 'normal' ? 'N/A' : `${r.congestionSuccessRate}%`) : <span className="muted-tag">Not tested</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!hasAny ? (
        <div className="card" style={{ textAlign: 'center', padding: 34 }}>
          <BarChart3 size={34} color="#0284C7" style={{ marginBottom: 8 }} />
          <div style={{ fontSize: 16, fontWeight: 700, color: '#0F2744', marginBottom: 6 }}>
            Experiments Not Yet Run
          </div>
          <p style={{ fontSize: 13.5, color: '#64748B', maxWidth: 520, margin: '0 auto 14px' }}>
            Click <strong>Run All 5 Experiments</strong> above to execute every condition through the live discrete-tick simulation engine using <strong>{activePair?.sourceName} → {activePair?.destinationName}</strong> and populate all charts and conclusions.
          </p>
          <button className="btn btn-cyan" onClick={handleRun} disabled={running}>
            <Play size={15} /> Run Experiments Now
          </button>
        </div>
      ) : (
        <>
          {/* Readable Side-by-Side Comparison Charts */}
          <div className="grid-2" style={{ marginBottom: 14 }}>
            <div className="card">
              <div className="card-title">Delivery Ratio (%) vs Packet Loss (%)</div>
              <div style={{ width: '100%', height: 225 }}>
                <ResponsiveContainer>
                  <BarChart data={testedRows}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="label" tick={{ fontSize: 9.5 }} interval={0} tickFormatter={(v) => v.split(' ').slice(0, 2).join(' ')} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="deliveryRatio" name="Delivery Ratio (%)" fill="#16A34A" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="packetLossPct" name="Packet Loss (%)" fill="#DC2626" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-title">Average Message Delivery Delay (ms)</div>
              <div style={{ width: '100%', height: 225 }}>
                <ResponsiveContainer>
                  <BarChart data={testedRows}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="label" tick={{ fontSize: 9.5 }} interval={0} tickFormatter={(v) => v.split(' ').slice(0, 2).join(' ')} />
                    <YAxis tick={{ fontSize: 11 }} unit="ms" />
                    <Tooltip />
                    <Bar dataKey="avgDelayMs" name="Avg Delay (ms)" radius={[5, 5, 0, 0]}>
                      {testedRows.map((entry) => <Cell key={entry.id} fill={entry.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Observations & Conclusion */}
          <div className="card" style={{ background: '#F8FAFC' }}>
            <div className="card-title">Analysis &amp; Conclusion</div>
            <ul style={{ margin: '0 0 8px', paddingLeft: 18, fontSize: 13, color: '#334155', lineHeight: 1.65 }}>
              {normal && high && (
                <li><strong>Traffic Impact:</strong> Increasing traffic raised average delay from <strong>{normal.avgDelayMs} ms</strong> to <strong>{high.avgDelayMs} ms</strong> and packet loss from <strong>{normal.packetLossPct}%</strong> to <strong>{high.packetLossPct}%</strong>.</li>
              )}
              {heavy && prio && (
                <li><strong>Priority Scheduling Improvement:</strong> Under heavy congestion, delivery ratio {prio.deliveryRatio >= heavy.deliveryRatio ? 'improved' : 'changed'} from <strong>{heavy.deliveryRatio}%</strong> (FIFO) to <strong>{prio.deliveryRatio}%</strong> (Priority), and average delay {prio.avgDelayMs <= heavy.avgDelayMs ? 'decreased' : 'changed'} from <strong>{heavy.avgDelayMs} ms</strong> to <strong>{prio.avgDelayMs} ms</strong>.</li>
              )}
              {rec && (
                <li><strong>Automatic Route Recovery:</strong> After link failure, Dijkstra’s algorithm calculated an alternative path and restored communication in <strong>{rec.recoveryTimeSec} s</strong>, achieving <strong>{rec.deliveryRatio}%</strong> delivery ratio.</li>
              )}
            </ul>
            <div style={{ fontSize: 12.8, color: '#0F2744', borderTop: '1px solid #DBE4EF', paddingTop: 8 }}>
              <strong>Conclusion:</strong> Combining <strong>priority-based packet scheduling</strong> with <strong>Dijkstra-driven alternative routing</strong> significantly improves emergency communication reliability during both heavy congestion and active link failures.
            </div>
          </div>
        </>
      )}
    </div>
  );
}
