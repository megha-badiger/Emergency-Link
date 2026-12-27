import React, { useState } from 'react';
import { CheckCircle2, Pause, Play, Send } from 'lucide-react';

export function CommunicationPanel({
  snapshot,
  sourceId,
  destinationId,
  onChangeSource,
  onChangeDestination,
  onSendMessage,
  onTrafficAction,
}) {
  const [description, setDescription] = useState('Road accident — urgent medical support');
  const [busy, setBusy] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSendMessage({
        sourceId,
        destinationId,
        description,
        isEmergency: true,
        protocol: 'UDP',
      });
    } finally {
      setBusy(false);
    }
  };

  const messages = snapshot?.messages || [];

  return (
    <div className="panel-inner">
      <form className="card compact-card" onSubmit={handleSend}>
        <div className="card-title">
          <span className="card-title-left"><Send size={14} color="#0284C7" /> Normal Packet Transmission</span>
        </div>

        <div className="field">
          <label>Source</label>
          <select className="select" value={sourceId} onChange={(e) => onChangeSource(e.target.value)}>
            <option value="amb-1">Ambulance 1</option>
            <option value="amb-2">Ambulance 2</option>
            <option value="pol-1">Police Station</option>
            <option value="fire-1">Fire Station</option>
          </select>
        </div>

        <div className="field">
          <label>Destination</label>
          <select className="select" value={destinationId} onChange={(e) => onChangeDestination(e.target.value)}>
            <option value="hosp-1">City Hospital</option>
            <option value="hosp-2">General Hospital</option>
            <option value="ecc">Control Centre</option>
            <option value="pol-1">Police Station</option>
            <option value="fire-1">Fire Station</option>
          </select>
        </div>

        <div className="field">
          <label>Message Description</label>
          <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        <button type="submit" className="btn btn-cyan" style={{ width: '100%', marginBottom: 6 }} disabled={busy}>
          <Send size={14} /> Send Message (6 Packets)
        </button>

        <button
          type="button"
          className="btn btn-outline btn-sm"
          style={{ width: '100%' }}
          onClick={() => onTrafficAction(snapshot?.trafficRunning ? 'pause' : snapshot?.isPaused ? 'resume' : 'start')}
        >
          {snapshot?.trafficRunning ? <><Pause size={13} /> Pause Continuous Stream</> : <><Play size={13} /> {snapshot?.isPaused ? 'Resume Stream' : 'Start Continuous Stream'}</>}
        </button>
      </form>

      {messages.length > 0 && (
        <div className="card compact-card" style={{ flex: 1, overflowY: 'auto' }}>
          <div className="card-title">Delivery Status</div>
          {messages.slice(0, 6).map((m) => (
            <div key={m.id} className="msg-item">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong className="mono">{m.id} ({m.totalParts} pkts)</strong>
                <span className={`badge ${m.status === 'DELIVERED' ? 'badge-green' : m.status === 'FAILED' ? 'badge-red' : 'badge-cyan'}`}>
                  {m.status === 'DELIVERED' && <CheckCircle2 size={9} />} {m.status}
                </span>
              </div>
              <div style={{ fontSize: 11, color: '#0F2744', marginTop: 2 }}>{m.sourceName} → {m.destinationName}</div>
              <div style={{ fontSize: 10.5, color: '#64748B', marginTop: 2 }}>
                {m.delayMs ? `${m.delayMs} ms` : 'In Transit'} • Delivered {m.receivedParts}/{m.totalParts} • ACK {m.ackedParts}/{m.totalParts}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
