import React, { useMemo, useState } from 'react';
import { CheckCircle2, Layers, Send, Zap } from 'lucide-react';
import { NetworkTopology } from '../components/NetworkTopology.jsx';
import { StageFooter, StageHeader } from '../components/StageHeaderFooter.jsx';
import { EMERGENCY_TYPES, PRIORITY_OPTIONS } from '../lib/constants.js';

export function Stage3Communication({ snapshot, onSendMessage, onBack, onNext, onOpenProtocols }) {
  const nodes = snapshot?.nodes || [];
  const sourceOptions = useMemo(
    () => nodes.filter((n) => ['ambulance', 'control', 'police', 'fire'].includes(n.type)),
    [nodes]
  );
  const destOptions = useMemo(
    () => nodes.filter((n) => ['hospital', 'police', 'fire', 'control'].includes(n.type)),
    [nodes]
  );

  const [form, setForm] = useState({
    sourceId: 'amb-1',
    destinationId: 'hosp-1',
    emergencyType: 'Road Accident',
    customEmergencyId: '',
    location: 'NH-44 Junction, Sector 7',
    description: 'Multi-vehicle collision. Requesting trauma bay readiness and priority corridor.',
    priority: 'CRITICAL',
  });
  const [sending, setSending] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await onSendMessage({
        ...form,
        isEmergency: true,
        protocol: 'UDP',
      });
    } finally {
      setSending(false);
    }
  };

  const handleBurst = async () => {
    const batch = [
      { sourceId: sourceOptions[0]?.id || 'amb-1', destinationId: destOptions[0]?.id || 'hosp-1', emergencyType: 'Road Accident', priority: 'CRITICAL', location: 'Sector 7 Highway' },
      { sourceId: sourceOptions.find((n) => n.id === 'fire-1')?.id || sourceOptions[0]?.id || 'amb-1', destinationId: 'ecc', emergencyType: 'Fire Accident', priority: 'HIGH', location: 'Industrial Zone B' },
      { sourceId: sourceOptions.find((n) => n.id === 'pol-1')?.id || sourceOptions[0]?.id || 'amb-1', destinationId: destOptions[1]?.id || 'ecc', emergencyType: 'Rescue Operation', priority: 'MEDIUM', location: 'Central Metro Gate' },
    ];
    for (const item of batch) {
      await onSendMessage({
        ...item,
        description: 'Simultaneous multi-agency emergency dispatch test.',
        isEmergency: true,
        protocol: 'UDP',
      });
    }
  };

  const messages = snapshot?.messages || [];
  const latestMsg = messages[0];

  const getStatusBadge = (status) => {
    if (status === 'Delivered') return 'badge-green';
    if (status === 'Failed') return 'badge-red';
    if (status === 'Retrying') return 'badge-orange';
    return 'badge-cyan';
  };

  return (
    <div>
      <StageHeader
        stageNum={3}
        title="Emergency Communication Dispatch"
        description="Compose and transmit priority emergency packets across the redundant IPv4 mesh. Watch route selection, Ethernet CRC-16 framing, hop-by-hop animation, and returning ACKs."
        networkStatus={snapshot?.networkStatus}
        onOpenProtocols={onOpenProtocols}
      />

      <div className="split-form">
        {/* Emergency Dispatch Form */}
        <form className="card card-lg" onSubmit={handleSend}>
          <div className="card-title">
            <Send size={18} color="#DC2626" /> Emergency Request Dispatch
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            <div className="field">
              <label>Emergency Source</label>
              <select
                className="select"
                value={form.sourceId}
                onChange={(e) => setForm({ ...form, sourceId: e.target.value })}
              >
                {sourceOptions.map((n) => (
                  <option key={n.id} value={n.id}>{n.name}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Destination</label>
              <select
                className="select"
                value={form.destinationId}
                onChange={(e) => setForm({ ...form, destinationId: e.target.value })}
              >
                {destOptions.map((n) => (
                  <option key={n.id} value={n.id}>{n.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            <div className="field">
              <label>Emergency Type</label>
              <select
                className="select"
                value={form.emergencyType}
                onChange={(e) => setForm({ ...form, emergencyType: e.target.value })}
              >
                {EMERGENCY_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Priority Level</label>
              <select
                className="select"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            <div className="field">
              <label>Emergency ID (optional)</label>
              <input
                className="input mono"
                placeholder="Auto (e.g. EMG-1001)"
                value={form.customEmergencyId}
                onChange={(e) => setForm({ ...form, customEmergencyId: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Emergency Location</label>
              <input
                className="input"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="field">
            <label>Description</label>
            <textarea
              className="textarea"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <button type="submit" className="btn btn-danger btn-lg" style={{ width: '100%' }} disabled={sending}>
            <Send size={18} /> SEND EMERGENCY MESSAGE
          </button>

          <button
            type="button"
            className="btn btn-outline"
            style={{ width: '100%', marginTop: 9 }}
            onClick={handleBurst}
          >
            <Zap size={16} color="#EA580C" /> Send 3 Simultaneous Messages
          </button>

          {latestMsg && (
            <div style={{
              marginTop: 14,
              padding: '10px 12px',
              borderRadius: 12,
              background: '#F8FAFC',
              border: '1px solid #DBE4EF',
              fontSize: 12,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <strong className="mono">{latestMsg.id}</strong>
                <span className={`badge ${getStatusBadge(latestMsg.status)}`}>{latestMsg.status}</span>
              </div>
              <div style={{ color: '#334155', marginBottom: 4 }}>
                <strong>Route:</strong> {latestMsg.routeNames?.join(' → ') || 'Unavailable'}
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', color: '#64748B', fontSize: 11.5 }}>
                <span>Protocol: <strong>{latestMsg.protocol}</strong></span>
                <span>CRC-16: <strong className="mono">{latestMsg.crc16 || '—'}</strong></span>
                <span>Delay: <strong>{latestMsg.delayMs ? `${latestMsg.delayMs} ms` : 'In Transit'}</strong></span>
                <span>ACK: <strong style={{ color: latestMsg.ackReceived ? '#16A34A' : '#64748B' }}>{latestMsg.ackReceived ? 'Received ✓' : 'Pending'}</strong></span>
              </div>
            </div>
          )}
        </form>

        {/* Live Animated Topology + Status Strip */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ padding: 10 }}>
            <NetworkTopology snapshot={snapshot} compact />
          </div>

          <div className="card">
            <div className="card-title">
              <Layers size={16} color="#0284C7" /> Live Dispatch Pipeline (Generated → Queued → Transmitting → Delivered / Failed)
            </div>
            <div style={{ overflowX: 'auto', maxHeight: 205 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Source → Destination</th>
                    <th>Priority</th>
                    <th>Route</th>
                    <th>CRC</th>
                    <th>Delay</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {messages.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', color: '#64748B', padding: 18 }}>
                        No emergency messages sent yet. Click <strong>SEND EMERGENCY MESSAGE</strong> to start!
                      </td>
                    </tr>
                  ) : (
                    messages.slice(0, 10).map((m) => (
                      <tr key={m.id}>
                        <td className="mono"><strong>{m.id}</strong></td>
                        <td>{m.sourceName} → {m.destinationName}</td>
                        <td>
                          <span className={`badge ${m.priority === 'CRITICAL' ? 'badge-red' : m.priority === 'HIGH' ? 'badge-orange' : 'badge-cyan'}`}>
                            {m.priority}
                          </span>
                        </td>
                        <td style={{ fontSize: 11.5 }}>{m.routeNames?.join(' → ') || 'None'}</td>
                        <td className="mono" style={{ fontSize: 11 }}>{m.crc16 || '—'}</td>
                        <td>{m.delayMs ? `${m.delayMs} ms` : '…'}</td>
                        <td>
                          <span className={`badge ${getStatusBadge(m.status)}`}>
                            {m.status === 'Delivered' && <CheckCircle2 size={10} />}
                            {m.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Live Communication Log */}
      <div className="card" style={{ marginTop: 14 }}>
        <div className="card-title">Live Communication Log</div>
        <div className="log-box" style={{ maxHeight: 165 }}>
          {(snapshot?.commLogs || []).slice(0, 20).map((log) => (
            <div key={log.id} className={`log-item ${log.level}`}>
              <span className="log-time">{log.timestamp}</span>
              {log.text}
            </div>
          ))}
        </div>
      </div>

      <StageFooter
        onBack={onBack}
        backLabel="Back: Topology"
        onNext={onNext}
        nextLabel="Next: Traffic Monitoring"
      />
    </div>
  );
}
