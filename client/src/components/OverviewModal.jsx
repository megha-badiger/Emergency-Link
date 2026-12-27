import React from 'react';
import { Layers, ShieldCheck, X } from 'lucide-react';

export function OverviewModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Layers size={22} color="#0284C7" />
            <h2 style={{ margin: 0, fontSize: 20, color: '#0F2744' }}>
              Project Overview &amp; Computer Networks Architecture
            </h2>
          </div>
          <button className="btn btn-outline btn-sm" onClick={onClose}>
            <X size={15} /> Close
          </button>
        </div>

        <p style={{ fontSize: 13.5, color: '#475569', lineHeight: 1.55 }}>
          <strong>EMERGENCY LINK</strong> is a full-stack Computer Networks simulator demonstrating how emergency response services maintain reliable communication under high traffic congestion, elevated packet loss, and primary link failures through priority scheduling and Dijkstra-based automatic recovery.
        </p>

        <div className="card" style={{ background: '#F0F9FF', borderColor: '#BAE6FD', marginBottom: 14 }}>
          <div className="card-title" style={{ color: '#075985', marginBottom: 6 }}>
            <ShieldCheck size={16} /> Clear Layer Separation: Simulated Network vs Real Socket Transport
          </div>
          <div className="grid-2" style={{ gap: 12, fontSize: 12.5 }}>
            <div>
              <strong>Simulated Network Layer (Inside Backend Engine):</strong>
              <p style={{ margin: '4px 0 0', color: '#334155' }}>
                Virtual private IPv4 addressing (<code>10.10.x.x/24</code>), Ethernet framing, real CRC-16-CCITT verification, UDP+ACK/RTO &amp; TCP packet simulation, priority queues, bandwidth delay, and Dijkstra shortest-path failover.
              </p>
            </div>
            <div>
              <strong>Real Communication Channel (Live UI Streaming):</strong>
              <p style={{ margin: '4px 0 0', color: '#334155' }}>
                Node.js + Express REST API and Socket.IO WebSocket pushing real-time simulation snapshots and commands between browser and server.
              </p>
            </div>
          </div>
        </div>

        <h3 style={{ fontSize: 14.5, margin: '12px 0 8px', color: '#0F2744' }}>Layered Protocol Stack Implemented</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>OSI / TCP-IP Layer</th>
              <th>Protocol / Mechanism</th>
              <th>Role in Emergency Link</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Application Layer</strong></td>
              <td>Emergency Messaging Service</td>
              <td>Generates dispatch payloads with ID, incident type, location, description, and priority level.</td>
            </tr>
            <tr>
              <td><strong>Transport Layer</strong></td>
              <td>UDP (Emergency) &amp; TCP (Control)</td>
              <td>UDP minimizes alert latency while adding app-level ACKs + RTO retries; TCP guarantees ordered status updates, server sync &amp; reports.</td>
            </tr>
            <tr>
              <td><strong>Network Layer</strong></td>
              <td>IPv4 + Dijkstra Shortest Path</td>
              <td>Subnetted private addressing (<code>10.10.1–6.0/24</code>), dynamic link-cost calculation, and automatic backup rerouting excluding failed links.</td>
            </tr>
            <tr>
              <td><strong>Data Link Layer</strong></td>
              <td>Ethernet (0x0800) + CRC-16-CCITT</td>
              <td>Computes real 16-bit CRC checksum per frame (poly <code>0x1021</code>); detects corrupted frames and triggers drops/retransmissions.</td>
            </tr>
          </tbody>
        </table>

        <h3 style={{ fontSize: 14.5, margin: '16px 0 8px', color: '#0F2744' }}>Core Reliability Mechanisms</h3>
        <div className="grid-2" style={{ gap: 10, fontSize: 12.5 }}>
          <div className="card" style={{ padding: 12 }}>
            <strong>Priority-Based Scheduling</strong>
            <p style={{ margin: '4px 0 0', color: '#475569' }}>Dual-tier link queues always dequeue Critical/High/Medium emergency packets before Normal telemetry, and preempt Normal packets if buffers fill.</p>
          </div>
          <div className="card" style={{ padding: 12 }}>
            <strong>Error Control, ACK &amp; Retransmission</strong>
            <p style={{ margin: '4px 0 0', color: '#475569' }}>Every delivered emergency alert spawns a diamond ACK packet back to source. Timeout triggers automatic retransmission along the latest healthy route.</p>
          </div>
          <div className="card" style={{ padding: 12 }}>
            <strong>Flow &amp; Congestion Control</strong>
            <p style={{ margin: '4px 0 0', color: '#475569' }}>Utilization is calculated from transmitted bits vs link bandwidth budget. Links turn Orange at ≥70% load and increase queueing delay honestly.</p>
          </div>
          <div className="card" style={{ padding: 12 }}>
            <strong>Failure Detection &amp; Auto Recovery</strong>
            <p style={{ margin: '4px 0 0', color: '#475569' }}>Link failures immediately halt forwarding, run Dijkstra excluding failed edges, select a backup route, and log recovery time in seconds.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
