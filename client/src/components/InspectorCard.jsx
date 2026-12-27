import React from 'react';
import { Link2, Server } from 'lucide-react';
import { NODE_STYLE_MAP } from '../lib/constants.js';
import { DeviceIcon } from './DeviceIcon.jsx';

export function InspectorCard({ snapshot, selectedNodeId, selectedLinkId, onSelectNode }) {
  const nodes = snapshot?.nodes || [];
  const links = snapshot?.links || [];
  const nodeName = (id) => nodes.find((n) => n.id === id)?.shortName || id;

  const node = selectedNodeId ? nodes.find((n) => n.id === selectedNodeId) : null;
  const link = selectedLinkId ? links.find((l) => l.id === selectedLinkId) : null;

  if (link) {
    const statusLabel =
      link.status === 'failed'
        ? 'Failed'
        : link.status === 'congested'
          ? 'Congestion Warning'
          : link.status === 'high'
            ? 'High Utilization'
            : 'Normal';
    const badgeCls =
      link.status === 'failed' || link.status === 'congested'
        ? 'badge-red'
        : link.status === 'high'
          ? 'badge-orange'
          : 'badge-green';

    return (
      <div className="card">
        <div className="card-title">
          <span className="card-title-left"><Link2 size={14} color="#0284C7" /> Link {link.id}</span>
          <span className={`badge ${badgeCls}`}>{statusLabel}</span>
        </div>
        <div className="kv"><span>Source → Dest</span><strong>{nodeName(link.source)} ↔ {nodeName(link.target)}</strong></div>
        <div className="kv"><span>Bandwidth</span><strong>{link.bandwidthMbps} Mbps</strong></div>
        <div className="kv"><span>Current Traffic</span><strong>{link.currentTrafficMbps ?? 0} Mbps</strong></div>
        <div className="kv"><span>Available BW</span><strong>{link.availableBandwidthMbps ?? link.bandwidthMbps} Mbps</strong></div>
        <div className="kv"><span>Utilization</span><strong>{link.utilization}%</strong></div>
        <div className="kv"><span>Queue (H / N)</span><strong>{link.queueLength}/{link.queueCapacity} ({link.highQueueLen}/{link.normalQueueLen})</strong></div>
        <div className="kv"><span>Avg Tx Delay</span><strong>{link.avgTransmissionDelayMs ?? link.baseDelayMs} ms</strong></div>
        <div className="kv"><span>Packet Loss</span><strong>{link.packetLossRate}% ({link.packetsDropped} drops)</strong></div>
      </div>
    );
  }

  if (node) {
    const st = NODE_STYLE_MAP[node.type] || NODE_STYLE_MAP.router;
    return (
      <div className="card">
        <div className="card-title">
          <span className="card-title-left">
            <DeviceIcon type={node.type} size={14} color={st.color} /> {node.shortName || node.name}
          </span>
          <span className={`badge ${node.status === 'failed' ? 'badge-red' : 'badge-green'}`}>{node.status}</span>
        </div>
        <div className="kv"><span>Node Type</span><strong>{st.label} ({node.group})</strong></div>
        <div className="kv"><span>IPv4 Address</span><strong className="mono">{node.ip}</strong></div>
        <div className="kv"><span>Subnet Mask</span><strong className="mono">{node.subnetMask}</strong></div>
        <div className="kv"><span>Default Gateway</span><strong className="mono">{node.gateway}</strong></div>
        <div className="kv"><span>Sent / Recv / Drop</span><strong>{node.packetsSent} / {node.packetsReceived} / <span style={{ color: '#DC2626' }}>{node.packetsDropped}</span></strong></div>
        <div style={{ marginTop: 6 }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748B', marginBottom: 4 }}>Connected Neighbours</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {node.connectedTo.map((cid) => (
              <span
                key={cid}
                className="badge badge-cyan"
                style={{ cursor: 'pointer' }}
                onClick={() => onSelectNode && onSelectNode(cid)}
              >
                {nodeName(cid)}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ fontSize: 12, color: '#64748B' }}>
      <Server size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
      Click any node or link on the topology to inspect details.
    </div>
  );
}
