import React, { useState } from 'react';
import { CheckCircle2, Play, Settings2 } from 'lucide-react';
import { DeviceIcon } from '../components/DeviceIcon.jsx';
import { StageFooter, StageHeader } from '../components/StageHeaderFooter.jsx';
import { NODE_STYLE_MAP } from '../lib/constants.js';

export function Stage1Setup({ snapshot, onSetup, onBack, onNext, onOpenProtocols }) {
  const [form, setForm] = useState({
    ambulances: snapshot?.setupConfig?.ambulances ?? 2,
    hospitals: snapshot?.setupConfig?.hospitals ?? 2,
    policeStations: snapshot?.setupConfig?.policeStations ?? 1,
    fireStations: snapshot?.setupConfig?.fireStations ?? 1,
    includeBackupServer: snapshot?.setupConfig?.includeBackupServer ?? true,
  });
  const [busy, setBusy] = useState(false);

  const handleSetup = async () => {
    setBusy(true);
    try {
      await onSetup(form);
    } finally {
      setBusy(false);
    }
  };

  const nodes = snapshot?.nodes || [];

  return (
    <div>
      <StageHeader
        stageNum={1}
        title="Emergency Environment Setup"
        description="Configure the emergency response units, core servers, and redundant routers before initializing the IPv4 communication mesh."
        networkStatus={snapshot?.networkStatus}
        onOpenProtocols={onOpenProtocols}
      />

      <div className="split-form">
        {/* Configuration Card */}
        <div className="card card-lg">
          <div className="card-title">
            <Settings2 size={18} color="#0284C7" /> Network Unit Configuration
          </div>
          <p className="card-sub">
            Adjust emergency services below. Core infrastructure (Control Centre, Primary Server, and 4 Redundant Routers) is automatically provisioned with dual-path links.
          </p>

          <div className="field">
            <label>
              <span>Ambulance Units</span>
              <span className="badge badge-red">{form.ambulances} unit(s)</span>
            </label>
            <input
              type="range"
              min="1"
              max="4"
              value={form.ambulances}
              onChange={(e) => setForm({ ...form, ambulances: Number(e.target.value) })}
              className="range"
            />
          </div>

          <div className="field">
            <label>
              <span>Hospitals</span>
              <span className="badge badge-cyan">{form.hospitals} unit(s)</span>
            </label>
            <input
              type="range"
              min="1"
              max="4"
              value={form.hospitals}
              onChange={(e) => setForm({ ...form, hospitals: Number(e.target.value) })}
              className="range"
            />
          </div>

          <div className="field">
            <label>
              <span>Police Stations</span>
              <span className="badge badge-navy">{form.policeStations} unit(s)</span>
            </label>
            <input
              type="range"
              min="1"
              max="3"
              value={form.policeStations}
              onChange={(e) => setForm({ ...form, policeStations: Number(e.target.value) })}
              className="range"
            />
          </div>

          <div className="field">
            <label>
              <span>Fire Stations</span>
              <span className="badge badge-orange">{form.fireStations} unit(s)</span>
            </label>
            <input
              type="range"
              min="1"
              max="3"
              value={form.fireStations}
              onChange={(e) => setForm({ ...form, fireStations: Number(e.target.value) })}
              className="range"
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13, fontWeight: 600, color: '#0F2744', margin: '12px 0 16px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={form.includeBackupServer}
              onChange={(e) => setForm({ ...form, includeBackupServer: e.target.checked })}
              style={{ width: 16, height: 16, accentColor: '#0284C7' }}
            />
            Include Backup Communication Server (Hot-Standby Failover)
          </label>

          <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={handleSetup} disabled={busy}>
            <Play size={18} /> {busy ? 'Initializing Mesh…' : 'Start Network Setup'}
          </button>

          {snapshot?.setupCompleted && (
            <div style={{
              marginTop: 14,
              padding: '12px 14px',
              borderRadius: 12,
              background: '#DCFCE7',
              border: '1px solid #86EFAC',
              color: '#166534',
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}>
              <CheckCircle2 size={20} style={{ flexShrink: 0 }} />
              <div>
                <strong>Network Setup Confirmed!</strong>
                <div style={{ fontSize: 12 }}>
                  Provisioned {snapshot.nodes.length} devices and {snapshot.links.length} redundant links across 6 IPv4 subnets.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Provisioned Device Inventory */}
        <div className="card card-lg">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
            <div className="card-title" style={{ margin: 0 }}>
              Provisioned Emergency Devices ({nodes.length})
            </div>
            <span className="badge badge-green">All Online • Ready</span>
          </div>
          <p className="card-sub">
            Includes Emergency Control Centre, Ambulances, Hospitals, Police Station, Fire Station, Primary &amp; Backup Servers, and 4 Network Routers.
          </p>

          <div className="grid-3" style={{ gap: 10 }}>
            {nodes.map((node) => {
              const st = NODE_STYLE_MAP[node.type] || NODE_STYLE_MAP.router;
              return (
                <div key={node.id} className="device-card">
                  <div className="device-icon" style={{ background: st.bg, color: st.color }}>
                    <DeviceIcon type={node.type} size={20} color={st.color} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0F2744', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {node.name}
                    </div>
                    <div className="mono" style={{ fontSize: 10.5, color: '#64748B' }}>
                      {node.ip}
                    </div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#16A34A', marginTop: 2 }}>
                      ● {st.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <StageFooter
        onBack={onBack}
        backLabel="Back to Home"
        onNext={onNext}
        nextLabel="Next: Network Architecture"
      />
    </div>
  );
}
