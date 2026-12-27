import React, { useState } from 'react';
import { AlertTriangle, Flame, RefreshCw, ShieldAlert, ZapOff } from 'lucide-react';
import { NetworkTopology } from '../components/NetworkTopology.jsx';
import { StageFooter, StageHeader } from '../components/StageHeaderFooter.jsx';

export function Stage5Failure({
  snapshot,
  onFailLink,
  onSetLossLevel,
  onRestoreAll,
  onSendMessage,
  onBack,
  onNext,
  onOpenProtocols,
}) {
  const links = snapshot?.links || [];
  const primaryLinks = links.filter((l) => !l.isBackup);
  const [selectedLinkId, setSelectedLinkId] = useState('L-R2-ECC');
  const [busy, setBusy] = useState(false);

  const m = snapshot?.metrics;
  const t = m?.totals || {};
  const failedIds = snapshot?.failedLinkIds || [];

  const handleFail = async () => {
    if (!selectedLinkId) return;
    setBusy(true);
    try {
      await onFailLink(selectedLinkId);
    } finally {
      setBusy(false);
    }
  };

  const handleTestProbe = async () => {
    await onSendMessage({
      sourceId: 'amb-1',
      destinationId: 'hosp-1',
      emergencyType: 'Medical Emergency',
      location: 'Failure Test Probe',
      description: 'Testing live delivery, ACK, and retransmission during active fault/loss experiment.',
      priority: 'CRITICAL',
      isEmergency: true,
      protocol: 'UDP',
    });
  };

  const lossLevels = [
    { id: 'low', label: 'Low (2%)', color: '#16A34A' },
    { id: 'medium', label: 'Medium (15%)', color: '#CA8A04' },
    { id: 'high', label: 'High (35%)', color: '#DC2626' },
  ];

  return (
    <div>
      <StageHeader
        stageNum={5}
        title="Network Failure Simulation"
        description="Trigger a primary link failure or increase packet loss to evaluate fault detection, CRC-16 drops, ACK timeouts, and retransmission behavior."
        networkStatus={snapshot?.networkStatus}
        onOpenProtocols={onOpenProtocols}
      />

      {failedIds.length > 0 && (
        <div style={{
          marginBottom: 14,
          padding: '12px 16px',
          borderRadius: 12,
          background: '#FEF2F2',
          border: '1.5px solid #FCA5A5',
          color: '#991B1B',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={20} />
            <div>
              <strong>Active Failure Detected: {failedIds.join(', ')}</strong>
              <div style={{ fontSize: 12 }}>
                Packets are blocked on the failed link(s). Advance to <strong>Stage 6</strong> to inspect the Dijkstra automatic recovery sequence!
              </div>
            </div>
          </div>
          <button className="btn btn-success btn-sm" onClick={onRestoreAll}>
            <RefreshCw size={14} /> Restore All Links
          </button>
        </div>
      )}

      <div className="split-form">
        {/* Experiments A & B */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card card-lg">
            <div className="card-title">
              <ZapOff size={18} color="#DC2626" /> Experiment A: Primary Link Failure
            </div>
            <p className="card-sub">
              Select a communication link to sever. Routing immediately stops using the failed edge and initiates automatic failure detection and recovery.
            </p>
            <div className="field">
              <label>Select Communication Link</label>
              <select
                className="select"
                value={selectedLinkId}
                onChange={(e) => setSelectedLinkId(e.target.value)}
              >
                {primaryLinks.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.id} — {l.label} ({l.status.toUpperCase()})
                  </option>
                ))}
                <optgroup label="Backup Links (Test Isolation)">
                  {links.filter((l) => l.isBackup).map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.id} — {l.label} ({l.status.toUpperCase()})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={handleFail} disabled={busy}>
                <ZapOff size={16} /> Simulate Link Failure
              </button>
              <button className="btn btn-outline" onClick={onRestoreAll}>
                <RefreshCw size={15} /> Restore
              </button>
            </div>
          </div>

          <div className="card card-lg">
            <div className="card-title">
              <Flame size={18} color="#EA580C" /> Experiment B: Increased Packet Loss
            </div>
            <p className="card-sub">
              Inject frame corruption (CRC-16 mismatch) to observe UDP ACK timeouts and automatic retransmissions.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 12 }}>
              {lossLevels.map((lvl) => {
                const active = snapshot?.packetLossLevel === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    className="btn btn-sm"
                    style={{
                      background: active ? lvl.color : '#fff',
                      color: active ? '#fff' : '#0F2744',
                      borderColor: active ? lvl.color : '#C2D1E2',
                      padding: '9px 6px',
                    }}
                    onClick={() => onSetLossLevel(lvl.id)}
                  >
                    {lvl.label}
                  </button>
                );
              })}
            </div>
            <button className="btn btn-cyan" style={{ width: '100%' }} onClick={handleTestProbe}>
              <ShieldAlert size={16} /> Send Emergency Test Probe
            </button>
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            <div className="stat-card navy">
              <div className="stat-label">Transmitted / Dropped</div>
              <div className="stat-value" style={{ fontSize: 20 }}>
                {t.incomingPackets || 0} / <span style={{ color: '#DC2626' }}>{t.droppedPackets || 0}</span>
              </div>
              <div className="stat-sub">CRC errors: {t.crcErrors || 0}</div>
            </div>
            <div className="stat-card orange">
              <div className="stat-label">Retries / Failed Msgs</div>
              <div className="stat-value" style={{ fontSize: 20 }}>
                {t.retransmissions || 0} / <span style={{ color: '#DC2626' }}>{t.emergencyMessagesFailed || 0}</span>
              </div>
              <div className="stat-sub">ACK received: {t.acksReceived || 0}</div>
            </div>
          </div>
        </div>

        {/* Live Topology & Failure Log */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ padding: 10 }}>
            <NetworkTopology
              snapshot={snapshot}
              selectedLinkId={selectedLinkId}
              onSelectLink={(l) => setSelectedLinkId(l.id)}
              compact
            />
          </div>

          <div className="card">
            <div className="card-title">Live Failure &amp; Retransmission Log</div>
            <div className="log-box" style={{ maxHeight: 195 }}>
              {(snapshot?.failureLogs || []).length === 0 ? (
                <div className="log-item">No failure events yet. Simulate a link outage or increase packet loss above.</div>
              ) : (
                snapshot.failureLogs.map((log) => (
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
        backLabel="Back: Traffic"
        onNext={onNext}
        nextLabel="Next: Automatic Recovery"
      />
    </div>
  );
}
