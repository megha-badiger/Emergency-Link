import React, { useState } from 'react';
import { Info, Link2, Network, Server } from 'lucide-react';
import { DeviceIcon } from '../components/DeviceIcon.jsx';
import { NetworkTopology } from '../components/NetworkTopology.jsx';
import { StageFooter, StageHeader } from '../components/StageHeaderFooter.jsx';
import { NODE_STYLE_MAP } from '../lib/constants.js';

export function Stage2Architecture({ snapshot, onBack, onNext, onOpenProtocols }) {
  const [selectedNodeId, setSelectedNodeId] = useState('ecc');
  const [selectedLinkId, setSelectedLinkId] = useState(null);

  const selectedNode = snapshot?.nodes?.find((n) => n.id === selectedNodeId) || null;
  const selectedLink = snapshot?.links?.find((l) => l.id === selectedLinkId) || null;

  const handleSelectNode = (node) => {
    setSelectedNodeId(node.id);
    setSelectedLinkId(null);
  };

  const handleSelectLink = (link) => {
    setSelectedLinkId(link.id);
    setSelectedNodeId(null);
  };

  const nodeNameById = (id) => snapshot?.nodes?.find((n) => n.id === id)?.shortName || id;

  return (
    <div>
      <StageHeader
        stageNum={2}
        title="Network Architecture & Redundant Topology"
        description="Click any device or communication link to inspect its IPv4 configuration, live packet counters, bandwidth, utilization, delay, and status."
        networkStatus={snapshot?.networkStatus}
        onOpenProtocols={onOpenProtocols}
      />

      <div className="split-main">
        {/* Main Interactive Topology */}
        <div className="card" style={{ padding: 12 }}>
          <NetworkTopology
            snapshot={snapshot}
            selectedNodeId={selectedNodeId}
            selectedLinkId={selectedLinkId}
            onSelectNode={handleSelectNode}
            onSelectLink={handleSelectLink}
          />
        </div>

        {/* Right Inspector Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {selectedNode && (
            <div className="card card-lg">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div
                  className="device-icon"
                  style={{
                    background: (NODE_STYLE_MAP[selectedNode.type] || NODE_STYLE_MAP.router).bg,
                    color: (NODE_STYLE_MAP[selectedNode.type] || NODE_STYLE_MAP.router).color,
                  }}
                >
                  <DeviceIcon
                    type={selectedNode.type}
                    size={22}
                    color={(NODE_STYLE_MAP[selectedNode.type] || NODE_STYLE_MAP.router).color}
                  />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15, color: '#0F2744' }}>{selectedNode.name}</div>
                  <div style={{ fontSize: 11.5, color: '#64748B' }}>Node Inspector • Click any link or node</div>
                </div>
              </div>

              <div className="kv-row"><span>Device Name</span><strong>{selectedNode.name}</strong></div>
              <div className="kv-row"><span>Device Type</span><strong>{(NODE_STYLE_MAP[selectedNode.type] || {}).label || selectedNode.type}</strong></div>
              <div className="kv-row"><span>IP Address</span><strong className="mono">{selectedNode.ip}</strong></div>
              <div className="kv-row"><span>Subnet Mask</span><strong className="mono">{selectedNode.subnetMask}</strong></div>
              <div className="kv-row"><span>Default Gateway</span><strong className="mono">{selectedNode.gateway}</strong></div>
              <div className="kv-row"><span>MAC Address</span><strong className="mono">{selectedNode.mac}</strong></div>
              <div className="kv-row">
                <span>Current Status</span>
                <span className={`badge ${selectedNode.status === 'failed' ? 'badge-red' : 'badge-green'}`}>
                  {selectedNode.status}
                </span>
              </div>
              <div className="kv-row"><span>Packets Sent</span><strong>{selectedNode.packetsSent}</strong></div>
              <div className="kv-row"><span>Packets Received</span><strong>{selectedNode.packetsReceived}</strong></div>
              <div style={{ marginTop: 10 }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#64748B', marginBottom: 6 }}>
                  Connected Devices ({selectedNode.connectedTo.length})
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {selectedNode.connectedTo.map((cid) => (
                    <span
                      key={cid}
                      className="badge badge-cyan"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedNodeId(cid)}
                    >
                      {nodeNameById(cid)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {selectedLink && (
            <div className="card card-lg">
              <div className="card-title">
                <Link2 size={18} color="#0284C7" /> Link Inspector: {selectedLink.id}
              </div>
              <div className="kv-row"><span>Source Node</span><strong>{nodeNameById(selectedLink.source)}</strong></div>
              <div className="kv-row"><span>Destination Node</span><strong>{nodeNameById(selectedLink.target)}</strong></div>
              <div className="kv-row"><span>Role</span><span className={`badge ${selectedLink.isBackup ? 'badge-cyan' : 'badge-green'}`}>{selectedLink.isBackup ? 'Backup Path' : 'Primary Path'}</span></div>
              <div className="kv-row"><span>Bandwidth</span><strong>{selectedLink.bandwidthMbps} Mbps</strong></div>
              <div className="kv-row"><span>Link Utilization</span><strong>{selectedLink.utilization}%</strong></div>
              <div className="kv-row"><span>Transmission Delay</span><strong>{selectedLink.baseDelayMs + (selectedLink.queueDelayMs || 0)} ms</strong></div>
              <div className="kv-row"><span>Packet Loss</span><strong>{selectedLink.packetLossRate}%</strong></div>
              <div className="kv-row">
                <span>Link Status</span>
                <span className={`badge ${selectedLink.status === 'failed' ? 'badge-red' : selectedLink.status === 'congested' ? 'badge-orange' : 'badge-green'}`}>
                  {selectedLink.status}
                </span>
              </div>
              <div className="kv-row"><span>Queue Depth</span><strong>{selectedLink.queueLength} / {selectedLink.queueCapacity}</strong></div>
              <div className="kv-row"><span>Transferred / Dropped</span><strong>{selectedLink.packetsTransferred} / {selectedLink.packetsDropped}</strong></div>
            </div>
          )}

          {/* Small Architecture Explanation */}
          <div className="card">
            <div className="card-title">
              <Info size={16} color="#0284C7" /> Architecture Highlights
            </div>
            <p style={{ margin: 0, fontSize: 12.5, color: '#475569', lineHeight: 1.55 }}>
              The network uses a <strong>dual-plane redundant diamond core</strong>. Every field unit (Ambulance, Fire, Police, Hospital) connects to both a <strong>Primary Edge Router</strong> and a separate <strong>Backup Core Router</strong>. If any primary link breaks, Dijkstra’s algorithm automatically redirects emergency packets through the surviving dashed-cyan path.
            </p>
          </div>
        </div>
      </div>

      {/* IPv4 Subnet Allocation Table */}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-title">
          <Network size={17} color="#0284C7" /> Private IPv4 Addressing &amp; Subnet Allocation Plan (<code className="mono">10.10.0.0/16</code>)
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Network Segment</th>
                <th>Subnet (CIDR)</th>
                <th>Subnet Mask</th>
                <th>Default Gateway</th>
                <th>Usable Range</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              {(snapshot?.subnetPlan || []).map((s) => (
                <tr key={s.cidr}>
                  <td><strong>{s.name}</strong></td>
                  <td className="mono">{s.cidr}</td>
                  <td className="mono">{s.mask}</td>
                  <td className="mono">{s.gateway}</td>
                  <td className="mono">{s.range}</td>
                  <td style={{ color: '#475569' }}>{s.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <StageFooter
        onBack={onBack}
        backLabel="Back: Setup"
        onNext={onNext}
        nextLabel="Next: Emergency Communication"
      />
    </div>
  );
}
