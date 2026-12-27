import React, { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const ORDER = ['normal', 'high', 'heavy', 'congestionPriority', 'afterRecovery'];

export function EvaluationBottom({ snapshot }) {
  const [chartMetric, setChartMetric] = useState('deliveryRatio');
  const results = snapshot?.scenarioResults || {};
  const rows = ORDER.map((id) => results[id]).filter(Boolean);

  if (rows.length === 0) {
    return (
      <div className="eval-empty">
        Click <strong>Run Performance Evaluation</strong> in the right panel to measure all 5 conditions (Normal Network, Increased Traffic, Congested Network, Congested + Priority, and After Failure &amp; Recovery) from actual simulation events.
      </div>
    );
  }

  const normal = results.normal;
  const heavy = results.heavy;
  const prio = results.congestionPriority;
  const rec = results.afterRecovery;

  return (
    <div className="eval-bottom-grid">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5, minHeight: 0 }}>
        <div style={{ overflow: 'auto', flex: 1 }}>
          <table className="data-table compact-table">
            <thead>
              <tr>
                <th>Condition</th>
                <th>Delivery %</th>
                <th>Delay (ms)</th>
                <th>Loss %</th>
                <th>Recovery (s)</th>
                <th>Congestion %</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.label}</strong></td>
                  <td>{r.deliveryRatio}%</td>
                  <td>{r.avgDelayMs} ms</td>
                  <td>{r.packetLossPct}%</td>
                  <td>{r.id === 'afterRecovery' ? `${r.recoveryTimeSec} s` : '—'}</td>
                  <td>{r.id === 'normal' ? '—' : `${r.congestionSuccessRate}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ fontSize: 10.6, color: '#334155', background: '#F8FAFC', borderRadius: 6, padding: '4px 8px' }}>
          {normal && heavy && prio && rec
            ? `Delivery dropped from ${normal.deliveryRatio}% to ${heavy.deliveryRatio}% under congestion; priority scheduling lifted it to ${prio.deliveryRatio}% and Dijkstra restored failed traffic in ${rec.recoveryTimeSec}s.`
            : 'All metrics above are recorded directly from actual simulation packet events.'}
        </div>
      </div>

      {/* Single Clean Readable Chart with Metric Switch */}
      <div className="mini-chart-box" style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <span className="mini-chart-title">
            {chartMetric === 'deliveryRatio' ? 'Delivery Ratio (%)' : chartMetric === 'avgDelayMs' ? 'Avg Delay (ms)' : 'Packet Loss (%)'}
          </span>
          <div style={{ display: 'flex', gap: 3 }}>
            {[
              { id: 'deliveryRatio', label: 'Delivery' },
              { id: 'avgDelayMs', label: 'Delay' },
              { id: 'packetLossPct', label: 'Loss' },
            ].map((btn) => (
              <button
                key={btn.id}
                onClick={() => setChartMetric(btn.id)}
                style={{
                  fontSize: 9.5,
                  fontWeight: 700,
                  padding: '2px 6px',
                  borderRadius: 4,
                  border: '1px solid #CBD5E1',
                  background: chartMetric === btn.id ? '#0F2744' : '#fff',
                  color: chartMetric === btn.id ? '#fff' : '#334155',
                  cursor: 'pointer',
                }}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
        <div style={{ flex: 1, width: '100%', minHeight: 112 }}>
          <ResponsiveContainer>
            <BarChart data={rows} margin={{ top: 4, right: 6, left: -18, bottom: 2 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#E2E8F0" />
              <XAxis dataKey="label" tick={{ fontSize: 8.5 }} interval={0} tickFormatter={(v) => v.split(' ')[0]} />
              <YAxis domain={chartMetric === 'deliveryRatio' ? [0, 100] : ['auto', 'auto']} tick={{ fontSize: 8.5 }} />
              <Tooltip />
              <Bar dataKey={chartMetric} radius={[4, 4, 0, 0]}>
                {rows.map((e) => <Cell key={e.id} fill={e.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
