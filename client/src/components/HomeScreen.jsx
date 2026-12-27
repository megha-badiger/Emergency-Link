import React from 'react';
import { Activity, ArrowRight, Play, Radio, ShieldCheck, ZapOff } from 'lucide-react';

export function HomeScreen({ onStart }) {
  const demos = [
    { icon: Radio, title: '1. Normal Transmission', text: 'Multi-packet emergency dispatch with live hop-by-hop routing and ACKs.' },
    { icon: Activity, title: '2. Traffic & Congestion', text: 'Increasing background traffic filling router queues and causing drops.' },
    { icon: ShieldCheck, title: '3. Priority Scheduling', text: 'Emergency packets served preferentially ahead of background streams.' },
    { icon: ZapOff, title: '4. Link Failure & Recovery', text: 'Dijkstra recalculates an alternate route and redirects active packets.' },
  ];

  return (
    <section className="home-screen">
      <div className="home-left">
        <div className="home-kicker">
          <Radio size={14} /> Computer Networks Project
        </div>
        <h1 className="home-title">
          EMERGENCY <span>LINK</span>
        </h1>
        <div style={{ fontSize: 19, fontWeight: 700, color: '#1A3B63', marginTop: 8 }}>
          Reliable Emergency Communication Network Simulation
        </div>
        <p className="home-subtitle">
          A network simulation system that demonstrates emergency packet transmission, increasing network traffic, congestion, packet loss and automatic network recovery.
        </p>

        <div className="home-actions" style={{ marginBottom: 24 }}>
          <button className="btn btn-primary btn-lg" onClick={onStart}>
            <Play size={18} /> Start Simulation <ArrowRight size={17} />
          </button>
        </div>

        {/* Small Project Overview of the 4 Main Demonstrations */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 10,
          maxWidth: 560,
        }}>
          {demos.map((d) => {
            const Icon = d.icon;
            return (
              <div
                key={d.title}
                style={{
                  background: 'rgba(255,255,255,0.88)',
                  border: '1px solid #DBE4EF',
                  borderRadius: 11,
                  padding: '9px 11px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800, color: '#0F2744', marginBottom: 2 }}>
                  <Icon size={14} color="#0284C7" /> {d.title}
                </div>
                <div style={{ fontSize: 11.2, color: '#475569', lineHeight: 1.38 }}>{d.text}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="home-right">
        <div className="home-visual" aria-label="Emergency communication network architecture illustration">
          <svg viewBox="0 0 600 390" style={{ width: '100%', height: 'auto', display: 'block' }}>
            <defs>
              <pattern id="hg" width="28" height="28" patternUnits="userSpaceOnUse">
                <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#E8EFF7" strokeWidth="0.9" />
              </pattern>
            </defs>
            <rect width="600" height="390" rx="14" fill="url(#hg)" />
            <rect x="150" y="20" width="300" height="68" rx="14" fill="rgba(224,242,254,0.45)" stroke="#BAE6FD" strokeDasharray="4 4" />
            <rect x="105" y="106" width="390" height="202" rx="16" fill="rgba(241,245,249,0.55)" stroke="#CBD5E1" strokeDasharray="4 4" />

            <line x1="215" y1="54" x2="300" y2="54" stroke="#16A34A" strokeWidth="2.8" />
            <line x1="385" y1="54" x2="300" y2="54" stroke="#16A34A" strokeWidth="2.4" strokeDasharray="5 5" />
            <line x1="300" y1="54" x2="300" y2="140" stroke="#16A34A" strokeWidth="3" />
            <line x1="300" y1="140" x2="225" y2="215" stroke="#0284C7" strokeWidth="3.2" className="flow-dash" />
            <line x1="300" y1="140" x2="375" y2="215" stroke="#16A34A" strokeWidth="2.4" strokeDasharray="5 5" />
            <line x1="225" y1="215" x2="375" y2="215" stroke="#16A34A" strokeWidth="2.4" strokeDasharray="5 5" />
            <line x1="150" y1="215" x2="225" y2="215" stroke="#0284C7" strokeWidth="3" className="flow-dash" />
            <line x1="375" y1="215" x2="450" y2="215" stroke="#0284C7" strokeWidth="3" className="flow-dash" />
            <line x1="225" y1="215" x2="300" y2="280" stroke="#16A34A" strokeWidth="2.8" />
            <line x1="375" y1="215" x2="300" y2="280" stroke="#16A34A" strokeWidth="2.2" strokeDasharray="5 5" />
            <line x1="58" y1="175" x2="150" y2="215" stroke="#16A34A" strokeWidth="2.8" />
            <line x1="58" y1="255" x2="150" y2="215" stroke="#16A34A" strokeWidth="2.8" />
            <line x1="542" y1="175" x2="450" y2="215" stroke="#16A34A" strokeWidth="2.8" />
            <line x1="542" y1="255" x2="450" y2="215" stroke="#16A34A" strokeWidth="2.8" />
            <line x1="230" y1="348" x2="300" y2="280" stroke="#16A34A" strokeWidth="2.8" />
            <line x1="370" y1="348" x2="300" y2="280" stroke="#16A34A" strokeWidth="2.8" />

            <circle r="7" fill="#0284C7" stroke="#fff" strokeWidth="2">
              <animate attributeName="cx" values="58;150;225;375;450;542" dur="3.4s" repeatCount="indefinite" />
              <animate attributeName="cy" values="255;215;215;215;215;255" dur="3.4s" repeatCount="indefinite" />
            </circle>

            {[
              { x: 215, y: 54, label: 'Primary', c: '#0891B2' },
              { x: 300, y: 54, label: 'Control Centre', c: '#0F2744', big: true },
              { x: 385, y: 54, label: 'Backup', c: '#0E7490' },
              { x: 300, y: 140, label: 'Core Router', c: '#334155' },
              { x: 150, y: 215, label: 'AR-1', c: '#334155' },
              { x: 225, y: 215, label: 'Primary R', c: '#334155' },
              { x: 375, y: 215, label: 'Secondary R', c: '#334155' },
              { x: 450, y: 215, label: 'AR-3', c: '#334155' },
              { x: 300, y: 280, label: 'AR-2', c: '#334155' },
              { x: 58, y: 175, label: 'Amb 1', c: '#DC2626' },
              { x: 58, y: 255, label: 'Amb 2', c: '#DC2626' },
              { x: 542, y: 175, label: 'City Hosp', c: '#0284C7' },
              { x: 542, y: 255, label: 'Gen Hosp', c: '#0284C7' },
              { x: 230, y: 348, label: 'Fire', c: '#EA580C' },
              { x: 370, y: 348, label: 'Police', c: '#1D4ED8' },
            ].map((n) => (
              <g key={n.label} transform={`translate(${n.x}, ${n.y})`}>
                <circle r={n.big ? 16 : 12} fill="#fff" stroke={n.c} strokeWidth="2.5" />
                <circle r="3.5" fill={n.c} />
                <text y={n.big ? 28 : 23} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0F2744">
                  {n.label}
                </text>
              </g>
            ))}
            <text x="300" y="378" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#64748B">
              15-Node Redundant Emergency Communication Network Architecture
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
}
