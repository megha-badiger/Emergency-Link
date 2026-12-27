import React, { useState } from 'react';
import { Activity, AlertTriangle, Pause, Play, Plus, RotateCcw, ShieldCheck, Square } from 'lucide-react';

export function TrafficPanel({
  snapshot,
  onSetMode,
  onTrafficAction,
  onActivateCC,
  onDeactivateCC,
  onCompareCC,
  onSendEmergency,
}) {
  const [comparing, setComparing] = useState(false);

  const mode = snapshot?.trafficMode || 'normal';
  const ccOn = Boolean(snapshot?.congestionControlActive);
  const congDetected = Boolean(snapshot?.congestionDetected);
  const congRouters = snapshot?.congestedRouterNames || [];
  const shaper = snapshot?.shaper || {};
  const ccCmp = snapshot?.ccComparison;

  // Live router queue breakdown (Emergency vs Background)
  const routers = (snapshot?.nodes || []).filter((n) => n.type === 'router');
  const emgQ = routers.reduce((s, r) => s + (r.highQueueLen || 0), 0);
  const bgQ = routers.reduce((s, r) => s + (r.normalQueueLen || 0), 0);

  const handleCompare = async () => {
    setComparing(true);
    try { await onCompareCC(); } finally { setComparing(false); }
  };

  return (
    <div className="panel-inner">
      {/* Live Congestion Detection Banner */}
      {congDetected && (
        <div style={{
          padding: '7px 9px',
          borderRadius: 9,
          background: '#FEF2F2',
          border: '1.5px solid #FCA5A5',
          color: '#991B1B',
          fontSize: 11,
          lineHeight: 1.35,
          display: 'flex',
          gap: 7,
          alignItems: 'flex-start',
        }}>
          <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>Congestion detected at {congRouters.join(', ') || 'Router'}.</strong>
            <div>Incoming packet rate exceeds available transmission capacity.</div>
          </div>
        </div>
      )}

      {/* A. Traffic & Congestion Controls */}
      <div className="card compact-card">
        <div className="card-title">
          <span className="card-title-left"><Activity size={14} color="#EA580C" /> Traffic &amp; Load</span>
          <span className={`badge ${snapshot?.trafficRunning ? 'badge-green' : snapshot?.isPaused ? 'badge-orange' : 'badge-navy'}`}>
            {snapshot?.params?.packetRate || 6} pkt/s
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, marginBottom: 6 }}>
          {[
            { id: 'normal', label: 'Normal', color: '#16A34A' },
            { id: 'high', label: 'High', color: '#EA580C' },
            { id: 'heavy', label: 'Congested', color: '#DC2626' },
          ].map((md) => (
            <button
              key={md.id}
              className="btn btn-sm"
              style={{
                padding: '5px 3px',
                fontSize: 10.8,
                background: mode === md.id ? md.color : '#fff',
                color: mode === md.id ? '#fff' : '#0F2744',
                borderColor: mode === md.id ? md.color : '#C2D1E2',
              }}
              onClick={() => onSetMode(md.id)}
            >
              {md.label}
            </button>
          ))}
        </div>

        <button className="btn btn-orange btn-sm" style={{ width: '100%', marginBottom: 5, fontSize: 11.2 }} onClick={() => onTrafficAction('increase')}>
          <Plus size={12} /> Increase Background Traffic
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, marginBottom: 5 }}>
          {!snapshot?.trafficRunning ? (
            <button className="btn btn-success btn-sm" style={{ gridColumn: 'span 2', padding: '5px 4px', fontSize: 10.8 }} onClick={() => onTrafficAction(snapshot?.isPaused ? 'resume' : 'start')}>
              <Play size={11} /> {snapshot?.isPaused ? 'Resume' : 'Start'}
            </button>
          ) : (
            <button className="btn btn-outline btn-sm" style={{ gridColumn: 'span 2', padding: '5px 4px', fontSize: 10.8 }} onClick={() => onTrafficAction('pause')}>
              <Pause size={11} /> Pause
            </button>
          )}
          <button className="btn btn-outline btn-sm" style={{ padding: '5px 4px', fontSize: 10.8 }} onClick={() => onTrafficAction('stop')} title="Stop">
            <Square size={10} /> Stop
          </button>
          <button className="btn btn-outline btn-sm" style={{ padding: '5px 4px', fontSize: 10.8 }} onClick={() => onTrafficAction('reset')} title="Reset">
            <RotateCcw size={11} />
          </button>
        </div>

        <button className="btn btn-cyan btn-sm" style={{ width: '100%', fontSize: 11 }} onClick={onSendEmergency}>
          Send Emergency Message
        </button>
      </div>

      {/* B. Congestion Control (Priority Queue + Token Bucket Shaper + Alt Routing) */}
      <div className="card compact-card" style={{ borderColor: ccOn ? '#86EFAC' : '#CBD5E1', background: ccOn ? '#F0FDF4' : '#FFFFFF' }}>
        <div className="card-title" style={{ marginBottom: 6 }}>
          <span className="card-title-left"><ShieldCheck size={14} color={ccOn ? '#16A34A' : '#0284C7'} /> Congestion Control</span>
          <span className={`badge ${ccOn ? 'badge-green' : 'badge-navy'}`}>{ccOn ? 'ACTIVE' : 'OFF'}</span>
        </div>

        {!ccOn ? (
          <button className="btn btn-primary btn-sm" style={{ width: '100%', marginBottom: 7 }} onClick={onActivateCC}>
            <ShieldCheck size={14} /> Activate Congestion Control
          </button>
        ) : (
          <button className="btn btn-outline btn-sm" style={{ width: '100%', marginBottom: 7 }} onClick={onDeactivateCC}>
            Disable Congestion Control (FIFO)
          </button>
        )}

        {/* Dual Queue Counts */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginBottom: 6, fontSize: 10.6 }}>
          <div style={{ background: '#E0F2FE', color: '#075985', borderRadius: 6, padding: '4px 6px', textAlign: 'center', fontWeight: 700 }}>
            Emergency Q: {emgQ}
          </div>
          <div style={{ background: '#F1F5F9', color: '#334155', borderRadius: 6, padding: '4px 6px', textAlign: 'center', fontWeight: 700 }}>
            Background Q: {bgQ}
          </div>
        </div>

        {/* Token Bucket Shaper Status */}
        <div style={{ fontSize: 10.4, background: '#F8FAFC', border: '1px solid #DBE4EF', borderRadius: 7, padding: '5px 7px', marginBottom: 6, color: '#334155', lineHeight: 1.4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: '#0F2744' }}>
            <span>Token Bucket Shaper</span>
            <span>{shaper.enabled ? `${shaper.refillRatePerSec} pkt/s cap` : 'Bypassed'}</span>
          </div>
          <div>
            BG Rate: <strong>{shaper.offeredRatePps ?? 0}</strong> → <strong>{shaper.admittedRatePps ?? 0} pkt/s</strong>
            {shaper.enabled && <> • Tokens: <strong>{shaper.tokens ?? 0}</strong> • Wait: <strong>{shaper.waitingCount ?? 0}</strong></>}
          </div>
        </div>

        {/* Before vs After Comparison */}
        <button className="btn btn-cyan btn-sm" style={{ width: '100%', fontSize: 10.9 }} onClick={handleCompare} disabled={comparing}>
          {comparing ? 'Measuring Before vs After…' : 'Compare Congested vs Controlled'}
        </button>

        {ccCmp && (
          <div style={{ marginTop: 6 }}>
            <table className="data-table compact-table" style={{ fontSize: 10 }}>
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Congested</th>
                  <th>Control</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Emg Delivery</td>
                  <td>{ccCmp.congested.deliveryRatio}%</td>
                  <td><strong style={{ color: '#166534' }}>{ccCmp.afterControl.deliveryRatio}%</strong></td>
                </tr>
                <tr>
                  <td>Emg Delay</td>
                  <td>{ccCmp.congested.avgDelayMs} ms</td>
                  <td><strong>{ccCmp.afterControl.avgDelayMs} ms</strong></td>
                </tr>
                <tr>
                  <td>Packet Loss</td>
                  <td>{ccCmp.congested.packetLossPct}%</td>
                  <td>{ccCmp.afterControl.packetLossPct}%</td>
                </tr>
                <tr>
                  <td>BG Rate</td>
                  <td>{ccCmp.congested.bgThroughputPps} pkt/s</td>
                  <td>{ccCmp.afterControl.bgThroughputPps} pkt/s</td>
                </tr>
                <tr>
                  <td>Router Q</td>
                  <td>{ccCmp.congested.queueOccupancyPct}%</td>
                  <td>{ccCmp.afterControl.queueOccupancyPct}%</td>
                </tr>
              </tbody>
            </table>
            <div style={{ fontSize: 9.8, color: '#475569', marginTop: 4, lineHeight: 1.32 }}>
              Priority scheduling protects emergency service; token-bucket shaping limits excessive background traffic (some loss can remain under extreme load).
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
