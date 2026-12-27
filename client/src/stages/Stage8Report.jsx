import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Play,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { StageFooter, StageHeader } from '../components/StageHeaderFooter.jsx';
import { getExportUrl } from '../lib/socket.js';

export function Stage8Report({ snapshot, onRunAnother, onResetSimulation, onBack, onOpenProtocols }) {
  const [showPreview, setShowPreview] = useState(false);

  const m = snapshot?.metrics;
  const t = m?.totals || {};
  const res = snapshot?.scenarioResults || {};

  const observations = [];
  if (res.normal && res.heavy) {
    observations.push(`Delay shifted from ${res.normal.avgDelayMs} ms (Normal) to ${res.heavy.avgDelayMs} ms (Heavy Congestion) while priority queueing kept emergency delivery at ${res.heavy.deliveryRatio}%.`);
  }
  if (res.packetLoss) {
    observations.push(`Under Increased Packet Loss (${res.packetLoss.packetLossPct}% measured), CRC-16 + ACK/RTO triggered ${res.packetLoss.retransmissions} automatic retransmission(s).`);
  }
  if (res.linkFailure && res.afterRecovery) {
    observations.push(`After primary link failure, Dijkstra's shortest-path algorithm restored backup connectivity in ${res.afterRecovery.recoveryTimeSec} s with ${res.afterRecovery.deliveryRatio}% delivery ratio.`);
  }
  if (t.crcErrors > 0) {
    observations.push(`Data Link Layer CRC-16-CCITT caught and dropped ${t.crcErrors} corrupted Ethernet frame(s).`);
  }
  if (observations.length === 0) {
    observations.push(`Session recorded ${t.emergencyMessagesDelivered || 0}/${t.emergencyMessagesGenerated || 0} emergency deliveries (${m?.deliveryRatio ?? 0}%) with average delay of ${m?.avgDelayMs ?? 0} ms.`);
    observations.push('Run the 6-scenario benchmark in Stage 7 for complete comparative observations across every condition.');
  }

  return (
    <div>
      <StageHeader
        stageNum={8}
        title="Final Results & Academic Experiment Report"
        description="Review consolidated session metrics, compare initial versus recovered network performance, and export your CSV dataset or full 12-section report."
        networkStatus={snapshot?.networkStatus}
        onOpenProtocols={onOpenProtocols}
      />

      {/* Overall Summary Banner */}
      <div className="card card-lg" style={{
        marginBottom: 16,
        background: 'linear-gradient(135deg, #0F2744 0%, #1A3B63 60%, #0E7490 100%)',
        color: '#fff',
        border: 'none',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#7DD3FC', marginBottom: 4 }}>
              Overall Network Status
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShieldCheck size={26} color="#4ADE80" /> {snapshot?.networkStatus}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a className="btn btn-cyan" href={getExportUrl('csv')} download="emergency-link-results.csv">
              <Download size={16} /> Download Results as CSV
            </a>
            <a className="btn btn-success" href={getExportUrl('report')} download="emergency-link-experiment-report.md">
              <FileText size={16} /> Generate Experiment Summary
            </a>
          </div>
        </div>
      </div>

      {/* Consolidated Metrics */}
      <div className="grid-3" style={{ marginBottom: 16 }}>
        <div className="stat-card navy">
          <div className="stat-label">Emergency Messages</div>
          <div className="stat-value" style={{ fontSize: 22 }}>
            {t.emergencyMessagesDelivered || 0} / {t.emergencyMessagesGenerated || 0}
          </div>
          <div className="stat-sub">Delivered / Generated ({t.emergencyMessagesFailed || 0} Failed)</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Packets (Tx / Lost)</div>
          <div className="stat-value" style={{ fontSize: 22 }}>
            {t.incomingPackets || 0} / {t.droppedPackets || 0}
          </div>
          <div className="stat-sub">Average Packet Loss: {m?.packetLossPct ?? 0}%</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Delay / Recovery / Congestion</div>
          <div className="stat-value" style={{ fontSize: 19 }}>
            {m?.avgDelayMs ?? 0}ms • {m?.recoveryTimeSec ?? 0}s • {m?.congestionSuccessRate ?? 0}%
          </div>
          <div className="stat-sub">Avg Delay • Recovery Time • Success Rate</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        {/* Initial vs Recovered Comparison */}
        <div className="card">
          <div className="card-title">Initial vs Recovered Network Comparison</div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Metric</th>
                <th>Initial (Normal)</th>
                <th>During Failure</th>
                <th>After Recovery</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Delivery Ratio</strong></td>
                <td>{res.normal ? `${res.normal.deliveryRatio}%` : `${m?.deliveryRatio ?? 0}%`}</td>
                <td>{res.linkFailure ? `${res.linkFailure.deliveryRatio}%` : '—'}</td>
                <td>{res.afterRecovery ? `${res.afterRecovery.deliveryRatio}%` : '—'}</td>
              </tr>
              <tr>
                <td><strong>Avg Delivery Delay</strong></td>
                <td>{res.normal ? `${res.normal.avgDelayMs} ms` : `${m?.avgDelayMs ?? 0} ms`}</td>
                <td>{res.linkFailure ? `${res.linkFailure.avgDelayMs} ms` : '—'}</td>
                <td>{res.afterRecovery ? `${res.afterRecovery.avgDelayMs} ms` : '—'}</td>
              </tr>
              <tr>
                <td><strong>Packet Loss</strong></td>
                <td>{res.normal ? `${res.normal.packetLossPct}%` : `${m?.packetLossPct ?? 0}%`}</td>
                <td>{res.linkFailure ? `${res.linkFailure.packetLossPct}%` : '—'}</td>
                <td>{res.afterRecovery ? `${res.afterRecovery.packetLossPct}%` : '—'}</td>
              </tr>
              <tr>
                <td><strong>Recovery Time</strong></td>
                <td>0 s</td>
                <td>{res.linkFailure ? `${res.linkFailure.recoveryTimeSec} s` : '—'}</td>
                <td>{res.afterRecovery ? `${res.afterRecovery.recoveryTimeSec} s` : `${m?.recoveryTimeSec ?? 0} s`}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Dynamic Observations */}
        <div className="card">
          <div className="card-title">
            <CheckCircle2 size={17} color="#16A34A" /> Key Experimental Observations
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#334155', lineHeight: 1.65 }}>
            {observations.map((o, idx) => (
              <li key={idx} style={{ marginBottom: 6 }}>{o}</li>
            ))}
          </ul>
          <div style={{ marginTop: 12 }}>
            <button className="btn btn-outline btn-sm" onClick={() => setShowPreview((v) => !v)}>
              <FileText size={14} /> {showPreview ? 'Hide' : 'Preview'} 12-Section Report Outline
            </button>
          </div>
        </div>
      </div>

      {showPreview && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-title">Included Sections in Downloadable Experiment Report (<code className="mono">.md</code>)</div>
          <div className="grid-4" style={{ gap: 8, fontSize: 12.5 }}>
            {[
              '1. Problem Statement',
              '2. Objectives',
              '3. Network Requirements',
              '4. Network Architecture',
              '5. IP Addressing Scheme',
              '6. Protocol Selection & Justification',
              '7. Implementation Details',
              '8. Experimental Scenarios',
              '9. Performance Metrics',
              '10. Observations',
              '11. Results',
              '12. Conclusion',
            ].map((sec) => (
              <div key={sec} style={{ padding: '8px 10px', background: '#F8FAFC', borderRadius: 8, border: '1px solid #DBE4EF', fontWeight: 600, color: '#0F2744' }}>
                {sec}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <StageFooter
        onBack={onBack}
        backLabel="Back: Performance Evaluation"
        extra={
          <>
            <button className="btn btn-primary" onClick={onRunAnother}>
              <Play size={16} /> Run Another Experiment
            </button>
            <button className="btn btn-danger" onClick={onResetSimulation}>
              <RotateCcw size={16} /> Reset Simulation
            </button>
          </>
        }
      />
    </div>
  );
}
