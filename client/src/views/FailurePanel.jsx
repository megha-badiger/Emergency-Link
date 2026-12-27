import React, { useEffect, useState } from 'react';
import { AlertOctagon, CheckCircle2, RefreshCw, ZapOff } from 'lucide-react';

export function FailurePanel({
  snapshot,
  selectedLinkId,
  onSelectLink,
  onFailLink,
  onRestoreLink,
}) {
  const [busy, setBusy] = useState(false);
  const links = snapshot?.links || [];
  const activePair = snapshot?.activePair;
  const routeLinkIds = new Set(activePair?.linkIds || []);
  const rec = snapshot?.recoveryState;
  const failedIds = snapshot?.failedLinkIds || [];

  const activeRouteLinks = links.filter((l) => routeLinkIds.has(l.id));
  const otherLinks = links.filter((l) => !routeLinkIds.has(l.id));

  // Auto-select a router-to-router link on the active route so Dijkstra failover works cleanly!
  useEffect(() => {
    if (!selectedLinkId && activeRouteLinks.length > 0) {
      const routerLink = activeRouteLinks.find((l) => {
        const s = snapshot?.nodes?.find((n) => n.id === l.source);
        const t = snapshot?.nodes?.find((n) => n.id === l.target);
        return s?.type === 'router' && t?.type === 'router';
      });
      onSelectLink((routerLink || activeRouteLinks[1] || activeRouteLinks[0]).id);
    }
  }, [activeRouteLinks.length, selectedLinkId, activePair?.sourceId, activePair?.destinationId]);

  const targetLinkId =
    selectedLinkId && links.some((l) => l.id === selectedLinkId)
      ? selectedLinkId
      : activeRouteLinks[1]?.id || activeRouteLinks[0]?.id || 'L09';

  const handleFailLink = async () => {
    setBusy(true);
    try { await onFailLink(targetLinkId); } finally { setBusy(false); }
  };

  const handleRestore = async () => {
    const linkToRestore = failedIds.includes(targetLinkId)
      ? targetLinkId
      : failedIds[0] || targetLinkId;
    await onRestoreLink(linkToRestore);
  };

  const steps = rec?.steps || [
    { id: 1, title: 'Failure Detected', status: 'pending' },
    { id: 2, title: 'Calculating Alternative Route', status: 'pending' },
    { id: 3, title: 'Alternative Route Selected', status: 'pending' },
    { id: 4, title: 'Communication Restored', status: 'pending' },
    { id: 5, title: 'Destination Acknowledgement', status: 'pending' },
  ];

  return (
    <div className="panel-inner">
      <div className="card compact-card">
        <div className="card-title">
          <span className="card-title-left"><ZapOff size={14} color="#DC2626" /> Link Failure &amp; Recovery</span>
        </div>

        {/* Display Active Route for Selected Source -> Destination */}
        <div style={{
          fontSize: 11,
          background: '#F0F9FF',
          border: '1px solid #BAE6FD',
          borderRadius: 8,
          padding: '6px 8px',
          marginBottom: 8,
          color: '#0C4A6E',
          lineHeight: 1.4,
        }}>
          <div><strong>{activePair?.sourceName} → {activePair?.destinationName}</strong></div>
          <div style={{ fontSize: 10.2, color: '#0369A1' }}>
            {activePair?.reachable
              ? activePair.routeNames.join(' → ')
              : 'No active route — restore a failed link'}
          </div>
        </div>

        <div className="field">
          <label>Select Link (Active Route Listed First)</label>
          <select className="select" value={targetLinkId} onChange={(e) => onSelectLink(e.target.value)}>
            {activeRouteLinks.length > 0 && (
              <optgroup label={`Active Route (${activePair?.sourceName} → ${activePair?.destinationName})`}>
                {activeRouteLinks.map((l) => (
                  <option key={l.id} value={l.id}>
                    ★ {l.id}: {l.label} [{l.status.toUpperCase()}]
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label="Other Network Links">
              {otherLinks.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.id}: {l.label} [{l.status.toUpperCase()}]
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <button className="btn btn-danger btn-sm" style={{ width: '100%' }} onClick={handleFailLink} disabled={busy}>
            <ZapOff size={13} /> Simulate Link Failure
          </button>
          <button
            className="btn btn-success btn-sm"
            style={{ width: '100%' }}
            onClick={handleRestore}
            disabled={failedIds.length === 0}
          >
            <RefreshCw size={13} /> Restore Link{failedIds.length > 0 ? ` (${failedIds.includes(targetLinkId) ? targetLinkId : failedIds[0]})` : ''}
          </button>
        </div>
      </div>

      <div className="card compact-card">
        <div className="card-title">Recovery Status</div>
        <div className="rec-list">
          {steps.map((s) => (
            <div key={s.id} className={`rec-row ${s.status}`}>
              {s.status === 'done' ? <CheckCircle2 size={13} /> : s.status === 'failed' ? <AlertOctagon size={13} /> : <span style={{ width: 13, textAlign: 'center' }}>{s.id}</span>}
              <span>{s.title}</span>
            </div>
          ))}
        </div>

        {rec && (
          <div style={{ marginTop: 8, fontSize: 10.9 }}>
            <div className="kv"><span>Failed</span><strong style={{ color: '#DC2626' }}>{rec.failedId}</strong></div>
            <div className="kv"><span>Original</span><strong>{rec.originalRoute?.join(' → ')}</strong></div>
            <div className="kv">
              <span>Alt Route</span>
              <strong style={{ color: rec.reachable ? '#0284C7' : '#DC2626' }}>
                {rec.reachable ? rec.alternativeRoute?.join(' → ') : 'Cannot be restored'}
              </strong>
            </div>
            <div className="kv"><span>Affected / Rerouted</span><strong>{rec.affectedPackets ?? 0} / {rec.reroutedPackets ?? 0} pkts</strong></div>
            <div className="kv"><span>Recovery Time</span><strong>{rec.recoveryTimeSec != null ? `${rec.recoveryTimeSec} s` : rec.reachable ? '…' : 'Unavailable'}</strong></div>
          </div>
        )}
      </div>
    </div>
  );
}
