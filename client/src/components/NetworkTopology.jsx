import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NODE_STYLE_MAP } from '../lib/constants.js';
import { DeviceIcon } from './DeviceIcon.jsx';

export function NetworkTopology({
  snapshot,
  selectedNodeId,
  selectedLinkId,
  onSelectNode,
  onSelectLink,
  showTrafficLabels = false,
}) {
  const nodes = snapshot?.nodes || [];
  const links = snapshot?.links || [];
  const rawPackets = snapshot?.inFlightPackets || [];
  const drops = snapshot?.recentDrops || [];
  const isPaused = Boolean(snapshot?.isPaused);

  // Smooth 60 FPS interpolation of real backend in-flight packets (no fake packets!)
  const snapshotTimeRef = useRef(performance.now());
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    snapshotTimeRef.current = performance.now();
    setElapsedMs(0);
  }, [snapshot]);

  useEffect(() => {
    if (isPaused || rawPackets.length === 0) return undefined;
    let rafId = 0;
    const loop = (now) => {
      setElapsedMs(Math.min(260, now - snapshotTimeRef.current));
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, rawPackets.length]);

  const nodeMap = useMemo(() => {
    const m = new Map();
    nodes.forEach((n) => m.set(n.id, n));
    return m;
  }, [nodes]);

  const getLinkVisual = (link) => {
    const isSelected = selectedLinkId === link.id;
    const srcFailed = nodeMap.get(link.source)?.status === 'failed';
    const dstFailed = nodeMap.get(link.target)?.status === 'failed';

    if (link.status === 'failed' || srcFailed || dstFailed) {
      return {
        stroke: '#DC2626',
        width: isSelected ? 6 : 4,
        dash: '7 6',
        animated: false,
        glow: 'rgba(220,38,38,0.28)',
        tag: link.status === 'failed' ? 'FAILED' : 'DOWN',
        tagBg: '#DC2626',
      };
    }
    if (link.backupActive) {
      return {
        stroke: '#0284C7',
        width: isSelected ? 6.2 : 4.8,
        dash: '10 6',
        animated: true,
        glow: 'rgba(2,132,199,0.38)',
        tag: 'ALT ROUTE',
        tagBg: '#0284C7',
      };
    }
    if (link.status === 'congested') {
      return {
        stroke: '#DC2626',
        width: isSelected ? 6 : 4.8,
        dash: '',
        animated: false,
        glow: 'rgba(220,38,38,0.26)',
        tag: `${link.id} – ${link.utilization}%`,
        tagBg: '#DC2626',
      };
    }
    if (link.status === 'high') {
      return {
        stroke: '#EA580C',
        width: isSelected ? 5.8 : 4.2,
        dash: '',
        animated: false,
        glow: 'rgba(234,88,12,0.24)',
        tag: `${link.id} – ${link.utilization}%`,
        tagBg: '#EA580C',
      };
    }
    if (link.highlighted) {
      return {
        stroke: '#06B6D4',
        width: isSelected ? 5.8 : 4.2,
        dash: '9 5',
        animated: true,
        glow: 'rgba(6,182,212,0.28)',
        tag: showTrafficLabels && link.utilization >= 10 ? `${link.id} – ${link.utilization}%` : null,
        tagBg: '#0284C7',
      };
    }
    if (link.isBackup) {
      return {
        stroke: '#16A34A',
        width: isSelected ? 4.8 : 2.3,
        dash: '6 5',
        animated: false,
        glow: 'none',
        tag: showTrafficLabels && link.utilization >= 30 ? `${link.id} – ${link.utilization}%` : null,
        tagBg: '#15803D',
      };
    }
    return {
      stroke: '#16A34A',
      width: isSelected ? 5.4 : 3.2,
      dash: '',
      animated: false,
      glow: 'none',
      tag: showTrafficLabels && link.utilization >= 10 ? `${link.id} – ${link.utilization}%` : null,
      tagBg: '#16A34A',
    };
  };

  return (
    <div className="topo-wrap">
      <svg
        viewBox="0 0 1180 600"
        className="topo-svg"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Structured 15-node emergency communication network topology"
      >
        <defs>
          <pattern id="nocGrid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#EDF2F8" strokeWidth="0.9" />
          </pattern>
          <filter id="nodeShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2.5" stdDeviation="3.5" floodColor="#0F2744" floodOpacity="0.12" />
          </filter>
          <filter id="pktGlow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="2.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="0" y="0" width="1180" height="600" fill="url(#nocGrid)" />

        {/* Subtle Logical Architecture Zones */}
        <rect x="330" y="24" width="520" height="106" rx="18" fill="rgba(224,242,254,0.34)" stroke="#BAE6FD" strokeDasharray="5 5" strokeWidth="1.2" />
        <text x="590" y="40" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0369A1" letterSpacing="1.1">
          CENTRAL CONTROL &amp; BACKUP INFRASTRUCTURE
        </text>

        <rect x="200" y="148" width="780" height="312" rx="22" fill="rgba(241,245,249,0.52)" stroke="#CBD5E1" strokeDasharray="5 5" strokeWidth="1.2" />
        <text x="590" y="164" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#475569" letterSpacing="1.1">
          CORE &amp; ACCESS ROUTING LAYER
        </text>

        <text x="96" y="162" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#B91C1C" letterSpacing="1">
          AMBULANCES
        </text>
        <text x="1084" y="162" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0369A1" letterSpacing="1">
          MEDICAL SERVICES
        </text>
        <text x="590" y="586" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#475569" letterSpacing="1.1">
          EMERGENCY DEPARTMENTS
        </text>

        {/* Communication Links */}
        <g>
          {links.map((link) => {
            const a = nodeMap.get(link.source);
            const b = nodeMap.get(link.target);
            if (!a || !b) return null;
            const vis = getLinkVisual(link);
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            const isSelected = selectedLinkId === link.id;

            return (
              <g
                key={link.id}
                onClick={() => onSelectLink && onSelectLink(link)}
                style={{ cursor: 'pointer' }}
              >
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="transparent" strokeWidth="18" />

                {(vis.glow !== 'none' || isSelected) && (
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={isSelected ? '#0F2744' : vis.glow}
                    strokeWidth={vis.width + (isSelected ? 7 : 5)}
                    strokeLinecap="round"
                    opacity={isSelected ? 0.25 : 1}
                  />
                )}

                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={vis.stroke}
                  strokeWidth={vis.width}
                  strokeLinecap="round"
                  strokeDasharray={vis.dash || undefined}
                  className={vis.animated ? 'flow-dash' : undefined}
                />

                {/* Utilization Pill */}
                {vis.tag && (
                  <g transform={`translate(${mx}, ${my})`}>
                    <rect
                      x={vis.tag.length > 7 ? -38 : vis.tag.length > 5 ? -32 : -24}
                      y="-9.5"
                      width={vis.tag.length > 7 ? 76 : vis.tag.length > 5 ? 64 : 48}
                      height="19"
                      rx="9.5"
                      fill={vis.tagBg}
                      stroke="#fff"
                      strokeWidth="1.4"
                    />
                    <text y="3.3" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff">
                      {vis.tag}
                    </text>
                  </g>
                )}

                {/* Selected Link Pill */}
                {isSelected && !vis.tag && (
                  <g transform={`translate(${mx}, ${my})`}>
                    <rect x="-44" y="-10" width="88" height="20" rx="10" fill="#0F2744" stroke="#fff" strokeWidth="1.5" />
                    <text y="3.5" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#fff">
                      {link.id}: {link.utilization}% (Q:{link.queueLength})
                    </text>
                  </g>
                )}

                {/* Failed X */}
                {link.status === 'failed' && (
                  <g transform={`translate(${mx}, ${my - 19})`}>
                    <circle r="8.5" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
                    <path d="M -3 -3 L 3 3 M 3 -3 L -3 3" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
                  </g>
                )}
              </g>
            );
          })}
        </g>

        {/* Visible Red DROP Markers */}
        <g pointerEvents="none">
          {drops.map((d) => {
            const alpha = Math.max(0.15, d.ttl / (d.maxTtl || 18));
            const expand = ((d.maxTtl || 18) - d.ttl) * 1.4;
            return (
              <g key={d.id} transform={`translate(${d.x}, ${d.y})`}>
                <circle r={11 + expand} fill="none" stroke="#DC2626" strokeWidth="2.4" opacity={alpha} />
                <circle r="5.5" fill="#DC2626" stroke="#fff" strokeWidth="1.4" opacity={alpha} />
                <text y="-14" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#DC2626" opacity={alpha}>
                  DROP
                </text>
              </g>
            );
          })}
        </g>

        {/* Smooth 60 FPS Animated Packets (Strictly on actual calculated routes with directional lanes!) */}
        <g pointerEvents="none">
          {rawPackets.map((pkt) => {
            const from = nodeMap.get(pkt.fromId);
            const to = nodeMap.get(pkt.toId);
            if (!from || !to) return null;

            const dur = Math.max(250, pkt.durationMs || 800);
            const t = Math.max(0, Math.min(1, pkt.progress + (isPaused ? 0 : elapsedMs / dur)));

            // Directional perpendicular offset so opposing simultaneous packets never collide!
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len;
            const ny = dx / len;
            const lane = pkt.isAck ? -7.5 : pkt.isEmergency ? 6.5 : -5.5;

            const px = from.x + dx * t + nx * lane;
            const py = from.y + dy * t + ny * lane;

            if (pkt.isAck) {
              return (
                <g key={pkt.id} transform={`translate(${px}, ${py})`} filter="url(#pktGlow)">
                  <polygon points="0,-7.5 7.5,0 0,7.5 -7.5,0" fill="#16A34A" stroke="#fff" strokeWidth="1.7" />
                </g>
              );
            }

            if (pkt.isEmergency) {
              const fill = pkt.isRetry ? '#EA580C' : '#0284C7';
              return (
                <g key={pkt.id} transform={`translate(${px}, ${py})`} filter="url(#pktGlow)">
                  <circle r="13" fill={fill} opacity="0.22" />
                  <circle r="9.2" fill={fill} stroke="#fff" strokeWidth="2.1" />
                  <text y="3.2" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#fff">
                    {pkt.isRetry ? 'R' : 'E'}
                  </text>
                </g>
              );
            }

            return (
              <g key={pkt.id} transform={`translate(${px}, ${py})`}>
                <circle r="6.4" fill="#475569" stroke="#fff" strokeWidth="1.5" />
              </g>
            );
          })}
        </g>

        {/* 15 Network Nodes + Ordered Router Queue Slot Boxes */}
        <g>
          {nodes.map((node) => {
            const style = NODE_STYLE_MAP[node.type] || NODE_STYLE_MAP.router;
            const isControl = node.type === 'control';
            const isRouter = node.type === 'router';
            const isSelected = selectedNodeId === node.id;
            const isFailed = node.status === 'failed';
            const r = isControl ? 28 : isRouter ? 23 : 24;

            return (
              <g
                key={node.id}
                className="node-group"
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => onSelectNode && onSelectNode(node)}
              >
                {node.congested && !isFailed && (
                  <circle
                    r={r + 11}
                    fill="rgba(220,38,38,0.12)"
                    stroke="#DC2626"
                    strokeWidth="2.4"
                    strokeDasharray="4 3"
                  />
                )}

                {isSelected && (
                  <circle
                    r={r + 8}
                    fill="rgba(2,132,199,0.14)"
                    stroke="#0284C7"
                    strokeWidth="2.4"
                    strokeDasharray="5 3"
                  />
                )}

                <circle
                  className="node-housing"
                  r={r}
                  fill={isFailed ? '#FEE2E2' : '#FFFFFF'}
                  stroke={isFailed ? '#DC2626' : isSelected ? '#0284C7' : style.color}
                  strokeWidth={isControl ? 3.2 : 2.5}
                  filter="url(#nodeShadow)"
                />
                <circle r={r - 5.5} fill={isFailed ? '#FECACA' : style.bg} />

                <circle
                  cx={r - 5}
                  cy={-r + 5}
                  r="4.8"
                  fill={isFailed ? '#DC2626' : '#16A34A'}
                  stroke="#fff"
                  strokeWidth="1.6"
                />

                {/* Persistent Router Queue Panel with ACTUAL ORDERED WAITING PACKET DOTS (Blue=Emg, Grey=BG) */}
                {!isFailed && isRouter && (() => {
                  const qCap = Math.max(1, node.queueCapacity || snapshot?.params?.queueCapacity || 14);
                  const qLen = node.queueLength || 0;
                  const pct = Math.min(1, qLen / qCap);
                  const dots = node.queuedDots || [];
                  const qColor = pct >= 0.85 ? '#DC2626' : pct >= 0.5 ? '#EA580C' : qLen > 0 ? '#0284C7' : '#16A34A';
                  const bx = node.x >= 700 ? r + 8 : -r - 68;
                  const by = -18;
                  return (
                    <g transform={`translate(${bx}, ${by})`}>
                      <rect
                        width="60"
                        height="34"
                        rx="6"
                        fill="rgba(255,255,255,0.97)"
                        stroke={pct >= 0.85 ? '#DC2626' : '#CBD5E1'}
                        strokeWidth={pct >= 0.85 ? 1.8 : 1.1}
                      />
                      <text x="30" y="10.5" textAnchor="middle" fontSize="8.6" fontWeight="800" fill={pct >= 0.85 ? '#DC2626' : '#0F2744'}>
                        Q: {qLen}/{qCap}
                      </text>
                      {/* Fill Bar */}
                      <rect x="5" y="14" width="50" height="5" rx="2.5" fill="#E2E8F0" />
                      <rect x="5" y="14" width={Math.max(qLen > 0 ? 4 : 0, Math.round(50 * pct))} height="5" rx="2.5" fill={qColor} />
                      {/* Actual ordered queued packet dots (left = next to dequeue!) */}
                      {Array.from({ length: 7 }).map((_, i) => {
                        const item = dots[i];
                        return (
                          <circle
                            key={i}
                            cx={9 + i * 7}
                            cy="26"
                            r="2.6"
                            fill={item === 'H' ? '#0284C7' : item === 'N' ? '#64748B' : '#E2E8F0'}
                          />
                        );
                      })}
                    </g>
                  );
                })()}

                {/* Busy end-device queue counter */}
                {!isFailed && !isRouter && node.queueLength > 0 && (
                  <g transform={`translate(${-r - 4}, ${-r + 4})`}>
                    <rect x="-17" y="-8.5" width="34" height="16" rx="8" fill={node.queueLength >= 6 ? '#DC2626' : '#0284C7'} stroke="#fff" strokeWidth="1.3" />
                    <text y="2.8" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fff">
                      Q:{node.queueLength}
                    </text>
                  </g>
                )}

                {isFailed && (
                  <text y="5" textAnchor="middle" fontSize="18" fontWeight="900" fill="#DC2626">×</text>
                )}

                {!isFailed && (
                  <foreignObject x={-11} y={-11} width="22" height="22" pointerEvents="none">
                    <div style={{ width: 22, height: 22, display: 'grid', placeItems: 'center' }}>
                      <DeviceIcon type={node.type} size={isControl ? 19 : 16} color={style.color} />
                    </div>
                  </foreignObject>
                )}

                <g transform={`translate(0, ${r + 14})`}>
                  <rect
                    x="-58"
                    y="-9"
                    width="116"
                    height="18"
                    rx="5"
                    fill="rgba(255,255,255,0.95)"
                    stroke={isFailed ? '#FCA5A5' : '#DCE6F1'}
                    strokeWidth="1"
                  />
                  <text y="3.2" textAnchor="middle" fontSize="10" fontWeight="700" fill={isFailed ? '#991B1B' : '#0F2744'}>
                    {node.shortName || node.name}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Compact Legend */}
      <div className="topo-legend">
        <span className="legend-item"><span className="legend-line" style={{ background: '#16A34A' }} /> Normal</span>
        <span className="legend-item"><span className="legend-line" style={{ background: '#EA580C' }} /> High</span>
        <span className="legend-item"><span className="legend-line" style={{ background: '#DC2626' }} /> Congested</span>
        <span className="legend-item"><span className="legend-line broken" /> Failed</span>
        <span className="legend-item"><span className="legend-line dashed-green" /> Backup</span>
        <span className="legend-item"><span className="legend-line" style={{ background: '#0284C7' }} /> Active/Alt</span>
        <span className="legend-item" style={{ marginLeft: 'auto', color: '#0F2744' }}>
          <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#0284C7', color: '#fff', fontSize: 7.5, fontWeight: 900, display: 'inline-grid', placeItems: 'center' }}>E</span> Emergency
          <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#475569', display: 'inline-block', marginLeft: 7 }} /> Background
          <span style={{ width: 8.5, height: 8.5, transform: 'rotate(45deg)', background: '#16A34A', display: 'inline-block', marginLeft: 7 }} /> ACK
          <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#DC2626', display: 'inline-block', marginLeft: 7 }} /> Drop
        </span>
      </div>
    </div>
  );
}
