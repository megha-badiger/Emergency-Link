import React from 'react';
import {
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  RefreshCw,
  Route,
  Zap,
} from 'lucide-react';
import { NetworkTopology } from '../components/NetworkTopology.jsx';
import { StageFooter, StageHeader } from '../components/StageHeaderFooter.jsx';

export function Stage6Recovery({
  snapshot,
  onFailLink,
  onRestoreAll,
  onBack,
  onNext,
  onOpenProtocols,
}) {
  const rec = snapshot?.recoveryState;
  const steps = rec?.steps || [
    { id: 1, title: 'Failure Detected', status: 'pending' },
    { id: 2, title: 'Route Recalculation', status: 'pending' },
    { id: 3, title: 'Backup Route Selected', status: 'pending' },
    { id: 4, title: 'Communication Restored', status: 'pending' },
  ];

  const triggerDemoRecovery = async () => {
    await onRestoreAll();
    setTimeout(() => {
      onFailLink('L-R2-ECC');
    }, 220);
  };

  return (
    <div>
      <StageHeader
        stageNum={6}
        title="Automatic Network Recovery (Dijkstra Failover)"
        description="Watch real-time failure detection, shortest-path recalculation excluding failed links, backup route activation, and restored emergency packet transmission."
        networkStatus={snapshot?.networkStatus}
        onOpenProtocols={onOpenProtocols}
      />

      {/* Recovery Status Sequence Highlight */}
      <div className="card card-lg" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div className="card-title" style={{ margin: 0 }}>
            <GitBranch size={18} color="#0891B2" /> Recovery Sequence Monitor
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-cyan btn-sm" onClick={triggerDemoRecovery}>
              <Zap size={14} /> Run Live Failover Demo (Break L-R2-ECC)
            </button>
            <button className="btn btn-success btn-sm" onClick={onRestoreAll}>
              <RefreshCw size={14} /> Restore Failed Link(s)
            </button>
          </div>
        </div>

        <div className="rec-flow">
          {steps.map((s) => (
            <div key={s.id} className={`rec-step ${s.status}`}>
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                {s.status === 'done' ? (
                  <CheckCircle2 size={22} color="#16A34A" />
                ) : s.status === 'failed' ? (
                  <AlertOctagon size={22} color="#DC2626" />
                ) : (
                  <Route size={22} color={s.status === 'active' ? '#0284C7' : '#94A3B8'} />
                )}
              </div>
              <strong>{s.title}</strong>
              <small>
                {s.status === 'done'
                  ? 'Completed'
                  : s.status === 'active'
                    ? 'In Progress…'
                    : s.status === 'failed'
                      ? 'Unavailable'
                      : 'Waiting'}
              </small>
            </div>
          ))}
        </div>

        {rec && (
          <div className="grid-3" style={{ marginTop: 10 }}>
            <div className="stat-card red">
              <div className="stat-label">Failed Component</div>
              <div className="stat-value" style={{ fontSize: 16 }}>{rec.failedComponent}</div>
              <div className="stat-sub">Excluded from Dijkstra graph</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Recovery Status &amp; Hops</div>
              <div className="stat-value" style={{ fontSize: 16 }}>
                {rec.status}
              </div>
              <div className="stat-sub">
                {rec.reachable ? `${rec.hops} hop(s) on alternate path` : 'No surviving route exists!'}
              </div>
            </div>
            <div className="stat-card green">
              <div className="stat-label">Recovery Time</div>
              <div className="stat-value">
                {rec.recoveryTimeSec != null ? `${rec.recoveryTimeSec} s` : rec.step === 5 ? 'N/A' : 'Calculating…'}
              </div>
              <div className="stat-sub">Detection → Restoration</div>
            </div>
          </div>
        )}
      </div>

      <div className="split-main">
        {/* Highlighted Recovery Topology */}
        <div className="card" style={{ padding: 12 }}>
          <NetworkTopology snapshot={snapshot} highlightBackupMode />
        </div>

        {/* Route Comparison & Timestamped Log */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card">
            <div className="card-title">Original vs Alternative Route</div>
            {!rec ? (
              <p className="card-sub" style={{ margin: 0 }}>
                Click <strong>Run Live Failover Demo</strong> above (or fail any link in Stage 5) to see Dijkstra’s original route, failed component, and newly selected backup path.
              </p>
            ) : (
              <div>
                <div style={{ padding: '10px', borderRadius: 10, background: '#FEF2F2', border: '1px solid #FECACA', marginBottom: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#991B1B', textTransform: 'uppercase' }}>Original Route (Disrupted)</div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: '#0F2744', marginTop: 4 }}>
                    {rec.originalRoute?.join(' → ') || 'N/A'}
                  </div>
                </div>
                <div style={{ textAlign: 'center', margin: '4px 0', color: '#0284C7' }}>
                  <ArrowRight size={16} style={{ transform: 'rotate(90deg)' }} />
                </div>
                <div style={{
                  padding: '10px',
                  borderRadius: 10,
                  background: rec.reachable ? '#ECFEFF' : '#FEF2F2',
                  border: `1px solid ${rec.reachable ? '#67E8F9' : '#FCA5A5'}`,
                }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: rec.reachable ? '#0E7490' : '#991B1B', textTransform: 'uppercase' }}>
                    {rec.reachable ? 'Selected Backup Route (Dijkstra)' : 'Communication Unavailable'}
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0F2744', marginTop: 4 }}>
                    {rec.reachable ? rec.alternativeRoute?.join(' → ') : 'No alternative route available between endpoints.'}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-title">Recovery Log (with Timestamps)</div>
            <div className="log-box" style={{ maxHeight: 230 }}>
              {(snapshot?.recoveryLogs || []).length === 0 ? (
                <div className="log-item">Waiting for a failure/recovery event.</div>
              ) : (
                snapshot.recoveryLogs.map((log) => (
                  <div key={log.id} className={`log-item ${log.level}`}>
                    <span className="log-time">{log.timestamp}</span>
                    {log.text}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <StageFooter
        onBack={onBack}
        backLabel="Back: Failure Simulation"
        onNext={onNext}
        nextLabel="Next: Performance Evaluation"
      />
    </div>
  );
}
