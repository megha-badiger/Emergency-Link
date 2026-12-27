import React from 'react';
import { Clock, X } from 'lucide-react';

export function PacketMonitor({ snapshot, packets = [], selectedPacket, onSelectPacket, onCloseModal }) {
  const m = snapshot?.metrics;
  const t = m?.totals || {};
  const inTransit = snapshot?.inFlightPackets?.length || 0;
  const simSec = ((snapshot?.simTimeMs || 0) / 1000).toFixed(1);

  const statusBadge = (status) => {
    if (status === 'DELIVERED' || status === 'ACKNOWLEDGED' || status === 'RECEIVED') return 'badge-green';
    if (status === 'DROPPED' || status === 'FAILED') return 'badge-red';
    if (status === 'RETRANSMITTED') return 'badge-orange';
    return 'badge-cyan';
  };

  return (
    <div className="packet-strip">
      <div className="packet-strip-head" style={{ flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <strong>Live Packet Monitor</strong>
          <span className="mono" style={{ fontSize: 10.5, color: '#0284C7', fontWeight: 700 }}>
            t+{simSec}s{snapshot?.isPaused ? ' (PAUSED)' : ''}
          </span>
        </div>
        <div className="pkt-counters">
          <span>Gen: <strong>{t.uniquePacketsGenerated || 0}</strong></span>
          <span>Transit: <strong style={{ color: '#0284C7' }}>{inTransit}</strong></span>
          <span>Queued: <strong style={{ color: '#EA580C' }}>{m?.totalQueueLength || 0}</strong></span>
          <span>Delivered: <strong style={{ color: '#16A34A' }}>{t.uniquePacketsDelivered || 0}</strong></span>
          <span>Dropped: <strong style={{ color: '#DC2626' }}>{t.uniquePacketsDropped || 0}</strong></span>
          <span>Retries: <strong style={{ color: '#D97706' }}>{t.retransmissions || 0}</strong></span>
        </div>
      </div>

      <div className="packet-table-scroll">
        <table className="data-table compact-table">
          <thead>
            <tr>
              <th>Packet ID</th>
              <th>Source</th>
              <th>Destination</th>
              <th>Current Node</th>
              <th>Status</th>
              <th>Delay</th>
            </tr>
          </thead>
          <tbody>
            {packets.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: '#64748B', padding: 12 }}>
                  Waiting for packets…
                </td>
              </tr>
            ) : (
              packets.slice(0, 25).map((p) => (
                <tr
                  key={p.id}
                  onClick={() => onSelectPacket && onSelectPacket(p)}
                  style={{ cursor: 'pointer' }}
                >
                  <td className="mono">
                    <span style={{
                      display: 'inline-block',
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: p.priority === 'HIGH' ? '#0284C7' : '#64748B',
                      marginRight: 5,
                    }} />
                    <strong>{p.id}</strong>
                  </td>
                  <td>{p.srcName}</td>
                  <td>{p.dstName}</td>
                  <td>{p.currentNodeName}</td>
                  <td><span className={`badge ${statusBadge(p.status)}`}>{p.status}</span></td>
                  <td className="mono">{p.delayMs != null ? `${p.delayMs} ms` : '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Packet Journey & Timeline Modal */}
      {selectedPacket && (
        <div className="modal-backdrop" onClick={onCloseModal}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, color: '#0F2744' }} className="mono">{selectedPacket.id}</h3>
                <div style={{ fontSize: 12, color: '#64748B' }}>
                  Message: {selectedPacket.msgId} • {selectedPacket.sizeBytes} bytes • Hops: {selectedPacket.hops || 0} • Delay: {selectedPacket.delayMs} ms • CRC-16: <span className="mono">{selectedPacket.crc16 || '—'}</span>
                </div>
              </div>
              <button className="btn btn-outline btn-sm" onClick={onCloseModal}>
                <X size={14} /> Close
              </button>
            </div>

            <div className="card" style={{ marginBottom: 12, background: '#F8FAFC' }}>
              <div className="kv"><span>Source → Destination</span><strong>{selectedPacket.srcName} ({selectedPacket.srcIp}) → {selectedPacket.dstName} ({selectedPacket.dstIp})</strong></div>
              <div className="kv"><span>Full Route</span><strong>{selectedPacket.routeNames?.join(' → ') || 'Unavailable'}</strong></div>
              <div className="kv"><span>Priority / Retries</span><strong>{selectedPacket.priority} • {selectedPacket.retries} retry(ies)</strong></div>
              {selectedPacket.dropReason && (
                <div className="kv"><span>Last Drop</span><strong style={{ color: '#DC2626' }}>{selectedPacket.dropReason} ({selectedPacket.lastDropLinkId || '—'})</strong></div>
              )}
              <div className="kv"><span>Status</span><span className={`badge ${statusBadge(selectedPacket.status)}`}>{selectedPacket.status}</span></div>
            </div>

            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Clock size={14} color="#0284C7" /> Packet Journey &amp; Event Timeline
            </div>
            <div style={{ maxHeight: 280, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {(selectedPacket.timeline || []).map((ev, i) => (
                <div key={i} className="timeline-row">
                  <span className="mono" style={{ fontSize: 10.5, color: '#64748B', minWidth: 58 }}>{ev.at}</span>
                  <span className={`badge ${statusBadge(ev.state)}`}>{ev.state}</span>
                  <span style={{ fontSize: 12, color: '#334155' }}>{ev.detail}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
