import React from 'react';
import { ArrowRight, Link2, Server } from 'lucide-react';
import { NODE_STYLE_MAP } from '../lib/constants.js';
import { DeviceIcon } from '../components/DeviceIcon.jsx';

export function SetupPanel({
  snapshot,
  selectedNodeId,
  selectedLinkId,
  onSelectNode,
  sourceId,
  destinationId,
  onChangeSource,
  onChangeDestination,
  onStartCommunication,
}) {
  const nodes = snapshot?.nodes || [];
  const links = snapshot?.links || [];
  const nodeName = (id) => nodes.find((n) => n.id === id)?.shortName || id;
  const node = selectedNodeId ? nodes.find((n) => n.id === selectedNodeId) : null;
  const link = selectedLinkId ? links.find((l) => l.id === selectedLinkId) : null;

  return (
    <div className="panel-inner">
      {/* Primary Stage 1 Action: Select Source & Destination -> Start Communication */}
      <div className="card compact-card">
        <div className="card-title">Start Normal Communication</div>
        <div className="field">
          <label>Source Device</label>
          <select className="select" value={sourceId} onChange={(e) => onChangeSource(e.target.value)}>
            <option value="amb-1">Ambulance 1 (10.10.3.10)</option>
            <option value="amb-2">Ambulance 2 (10.10.3.11)</option>
            <option value="fire-1">Fire Station (10.10.5.11)</option>
            <option value="pol-1">Police Station (10.10.5.10)</option>
          </select>
        </div>
        <div className="field">
          <label>Destination Device</label>
          <select className="select" value={destinationId} onChange={(e) => onChangeDestination(e.target.value)}>
            <option value="hosp-1">City Hospital (10.10.4.10)</option>
            <option value="hosp-2">General Hospital (10.10.4.11)</option>
            <option value="ecc">Control Centre (10.10.1.10)</option>
            <option value="pol-1">Police Station (10.10.5.10)</option>
            <option value="fire-1">Fire Station (10.10.5.11)</option>
          </select>
        </div>
        <button className="btn btn-primary" style={{ width: '100%' }} onClick={onStartCommunication}>
          Start Communication <ArrowRight size={15} />
        </button>
      </div>

      {/* Selected Node or Link Basic Details */}
      {link ? (
        <div className="card compact-card">
          <div className="card-title">
            <span className="card-title-left"><Link2 size={14} color="#0284C7" /> Link {link.id}</span>
            <span className="badge badge-green">Active</span>
          </div>
          <div className="kv"><span>Path</span><strong>{nodeName(link.source)} ↔ {nodeName(link.target)}</strong></div>
          <div className="kv"><span>Type</span><strong>{link.isBackup ? 'Backup Path' : 'Primary Path'}</strong></div>
          <div className="kv"><span>Bandwidth</span><strong>{link.bandwidthMbps} Mbps</strong></div>
          <div className="kv"><span>Queue Capacity</span><strong>{link.queueCapacity} packets</strong></div>
        </div>
      ) : node ? (
        <div className="card compact-card">
          <div className="card-title">
            <span className="card-title-left">
              <DeviceIcon type={node.type} size={14} color={(NODE_STYLE_MAP[node.type] || NODE_STYLE_MAP.router).color} />
              {node.shortName || node.name}
            </span>
            <span className="badge badge-green">Healthy</span>
          </div>
          <div className="kv"><span>IPv4 Address</span><strong className="mono">{node.ip}</strong></div>
          <div className="kv"><span>Subnet Mask</span><strong className="mono">{node.subnetMask}</strong></div>
          <div className="kv"><span>Gateway</span><strong className="mono">{node.gateway}</strong></div>
          <div className="kv"><span>Queue Capacity</span><strong>{snapshot?.params?.queueCapacity ?? 14} packets</strong></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
            {node.connectedTo.map((cid) => (
              <span key={cid} className="badge badge-cyan" style={{ cursor: 'pointer' }} onClick={() => onSelectNode(cid)}>
                {nodeName(cid)}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="card compact-card" style={{ fontSize: 12, color: '#64748B' }}>
          <Server size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Click any node or link to view IPv4, bandwidth &amp; queue details.
        </div>
      )}

      {/* Brief Reference */}
      <details className="card compact-card details-box">
        <summary>IPv4 Subnets &amp; Network Defaults</summary>
        <div style={{ fontSize: 11, color: '#475569', lineHeight: 1.5, marginTop: 6 }}>
          <div><code className="mono">10.10.1.0/24</code> Control &amp; Servers</div>
          <div><code className="mono">10.10.2.0/24</code> Core &amp; Access Routers</div>
          <div><code className="mono">10.10.3.0/24</code> Ambulances</div>
          <div><code className="mono">10.10.4.0/24</code> Hospitals</div>
          <div><code className="mono">10.10.5.0/24</code> Police &amp; Fire</div>
          <div style={{ marginTop: 4 }}>Default Bandwidth: <strong>{snapshot?.params?.bandwidthMbps ?? 10} Mbps</strong> • Packet Size: <strong>{snapshot?.params?.packetSizeBytes ?? 512} B</strong></div>
        </div>
      </details>
    </div>
  );
}
