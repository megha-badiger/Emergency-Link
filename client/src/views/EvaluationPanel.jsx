import React, { useState } from 'react';
import { Download, Play, RefreshCw } from 'lucide-react';
import { getExportUrl } from '../lib/socket.js';

export function EvaluationPanel({ snapshot, onRunBenchmark }) {
  const [running, setRunning] = useState(false);
  const m = snapshot?.metrics;

  const handleRun = async () => {
    setRunning(true);
    try { await onRunBenchmark(); } finally { setRunning(false); }
  };

  return (
    <div className="panel-inner">
      <div className="card compact-card">
        <div className="card-title">5 Required Metrics</div>

        <div className="metric-stack">
          <div className="metric-row green">
            <div>
              <div className="metric-name">1. Delivery Ratio</div>
              <div className="metric-sub">Delivered / Generated × 100</div>
            </div>
            <div className="metric-val">{m?.deliveryRatio ?? 0}%</div>
          </div>

          <div className="metric-row cyan">
            <div>
              <div className="metric-name">2. Avg Delivery Delay</div>
              <div className="metric-sub">Mean(t_recv − t_gen)</div>
            </div>
            <div className="metric-val">{m?.avgDelayMs ?? 0} ms</div>
          </div>

          <div className="metric-row orange">
            <div>
              <div className="metric-name">3. Packet Loss</div>
              <div className="metric-sub">Unique Dropped / Generated</div>
            </div>
            <div className="metric-val">{m?.packetLossPct ?? 0}%</div>
          </div>

          <div className="metric-row navy">
            <div>
              <div className="metric-name">4. Recovery Time</div>
              <div className="metric-sub">Failure → Restoration</div>
            </div>
            <div className="metric-val">{m?.recoveryTimeSec ?? 0} s</div>
          </div>

          <div className="metric-row red">
            <div>
              <div className="metric-name">5. Congestion Success</div>
              <div className="metric-sub">Emergency Success in Load</div>
            </div>
            <div className="metric-val">{m?.congestionSuccessRate ?? 0}%</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
          <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={handleRun} disabled={running}>
            {running ? <RefreshCw size={14} className="spin" /> : <Play size={14} />}
            {running ? 'Running Evaluation…' : 'Run Performance Evaluation'}
          </button>
          <a className="btn btn-outline btn-sm" style={{ width: '100%' }} href={getExportUrl('csv')} download="emergency-link-results.csv">
            <Download size={14} /> Export Results (CSV)
          </a>
        </div>
      </div>
    </div>
  );
}
