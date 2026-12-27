/**
 * Structured 15-Node Hierarchical Redundant Emergency Communication Network.
 *
 * Logical layers (left → right & top → center):
 * - A. Central Control & Backup (top center): Primary Server, Emergency Control Centre, Backup Server, Core Router
 * - B. Routing Infrastructure (middle ring): Access Router 1, Primary Router, Secondary Router, Access Router 2, Access Router 3
 * - C. Emergency End Devices (edges):
 *      Left (Field/Mobile): Ambulance 1, Ambulance 2
 *      Bottom (Emergency Depts): Fire Station, Police Station
 *      Right (Medical Services): City Hospital, General Hospital
 *
 * Transmission Medium: Fiber-optic Ethernet backbone (core/servers), redundant copper/microwave
 * Ethernet access links, LTE/5G wireless uplink from mobile ambulances to Access Router 1.
 */

import { DEFAULT_SETUP } from './constants.js';

function makeMac(a, b) {
  const hex = (n) => n.toString(16).toUpperCase().padStart(2, '0');
  return `02:45:4C:${hex(a)}:${hex(b)}:01`;
}

export function buildTopology(rawConfig = {}) {
  const bw = clamp(Number(rawConfig.bandwidthMbps ?? DEFAULT_SETUP.bandwidthMbps), 2, 100);
  const qCap = clamp(Number(rawConfig.queueCapacity ?? DEFAULT_SETUP.queueCapacity), 4, 50);
  const d = clamp(Number(rawConfig.baseDelayMs ?? DEFAULT_SETUP.baseDelayMs), 2, 50);
  const pktSize = clamp(Number(rawConfig.packetSizeBytes ?? DEFAULT_SETUP.packetSizeBytes), 128, 2048);

  const config = {
    bandwidthMbps: bw,
    packetSizeBytes: pktSize,
    queueCapacity: qCap,
    baseDelayMs: d,
    highThresholdPct: rawConfig.highThresholdPct ?? DEFAULT_SETUP.highThresholdPct,
    congestionThresholdPct: rawConfig.congestionThresholdPct ?? DEFAULT_SETUP.congestionThresholdPct,
    emergencyPayloadBytes: rawConfig.emergencyPayloadBytes ?? DEFAULT_SETUP.emergencyPayloadBytes,
  };

  const nodes = [];
  const links = [];

  const addNode = (node) => {
    nodes.push({
      packetsSent: 0,
      packetsReceived: 0,
      packetsDropped: 0,
      queueLength: 0,
      highQueueLen: 0,
      normalQueueLen: 0,
      status: 'active',
      connectedTo: [],
      ...node,
    });
  };

  const addLink = (link) => {
    const maxBw = link.bandwidthMbps ?? bw;
    links.push({
      bandwidthMbps: maxBw,
      incomingTrafficMbps: 0,
      currentTrafficMbps: 0,
      availableBandwidthMbps: maxBw,
      utilization: 0,
      baseDelayMs: link.baseDelayMs ?? d,
      transmissionDelayMs: 0,
      queueDelayMs: 0,
      avgTransmissionDelayMs: link.baseDelayMs ?? d,
      delaySumMs: 0,
      delaySamples: 0,
      packetLossRate: 0,
      status: 'active', // 'active' | 'high' | 'congested' | 'failed'
      isBackup: link.role === 'backup',
      medium: link.medium || (link.role === 'backup' ? 'Redundant Fiber / Microwave' : 'Fiber-Optic Ethernet'),
      packetsTransferred: 0,
      packetsDropped: 0,
      incomingBitsWindow: 0,
      outgoingBitsWindow: 0,
      highQueue: [],
      normalQueue: [],
      fifoQueue: [],
      highBurstCount: 0, // anti-starvation counter
      queueCapacity: qCap,
      packetsInFlight: 0,
      ...link,
    });
  };

  // --- A. Central Communication Infrastructure (Top Center) ---
  addNode({
    id: 'srv-primary',
    name: 'Primary Communication Server',
    shortName: 'Primary Server',
    type: 'server',
    group: 'Central Control',
    ip: '10.10.1.20',
    subnetMask: '255.255.255.0',
    gateway: '10.10.1.1',
    mac: makeMac(1, 20),
    x: 410,
    y: 80,
  });

  addNode({
    id: 'ecc',
    name: 'Emergency Control Centre',
    shortName: 'Control Centre',
    type: 'control',
    group: 'Central Control',
    ip: '10.10.1.10',
    subnetMask: '255.255.255.0',
    gateway: '10.10.1.1',
    mac: makeMac(1, 10),
    x: 590,
    y: 78,
  });

  addNode({
    id: 'srv-backup',
    name: 'Backup Communication Server',
    shortName: 'Backup Server',
    type: 'backup-server',
    group: 'Backup Infrastructure',
    ip: '10.10.1.21',
    subnetMask: '255.255.255.0',
    gateway: '10.10.1.1',
    mac: makeMac(1, 21),
    x: 770,
    y: 80,
  });

  addNode({
    id: 'r-core',
    name: 'Core Router',
    shortName: 'Core Router',
    type: 'router',
    group: 'Core Network',
    ip: '10.10.2.1',
    subnetMask: '255.255.255.0',
    gateway: '10.10.2.1',
    mac: makeMac(2, 1),
    x: 590,
    y: 192,
  });

  // --- B. Network Routing Infrastructure ---
  addNode({
    id: 'r-primary',
    name: 'Primary Router',
    shortName: 'Primary Router',
    type: 'router',
    group: 'Core Network',
    ip: '10.10.2.2',
    subnetMask: '255.255.255.0',
    gateway: '10.10.2.1',
    mac: makeMac(2, 2),
    x: 445,
    y: 300,
  });

  addNode({
    id: 'r-secondary',
    name: 'Secondary Router',
    shortName: 'Secondary Router',
    type: 'router',
    group: 'Backup Infrastructure',
    ip: '10.10.2.3',
    subnetMask: '255.255.255.0',
    gateway: '10.10.2.1',
    mac: makeMac(2, 3),
    x: 735,
    y: 300,
  });

  addNode({
    id: 'ar-1',
    name: 'Access Router 1',
    shortName: 'Access Router 1',
    type: 'router',
    group: 'Core Network',
    ip: '10.10.2.11',
    subnetMask: '255.255.255.0',
    gateway: '10.10.2.2',
    mac: makeMac(2, 11),
    x: 270,
    y: 300,
  });

  addNode({
    id: 'ar-2',
    name: 'Access Router 2',
    shortName: 'Access Router 2',
    type: 'router',
    group: 'Core Network',
    ip: '10.10.2.12',
    subnetMask: '255.255.255.0',
    gateway: '10.10.2.2',
    mac: makeMac(2, 12),
    x: 590,
    y: 412,
  });

  addNode({
    id: 'ar-3',
    name: 'Access Router 3',
    shortName: 'Access Router 3',
    type: 'router',
    group: 'Core Network',
    ip: '10.10.2.13',
    subnetMask: '255.255.255.0',
    gateway: '10.10.2.3',
    mac: makeMac(2, 13),
    x: 910,
    y: 300,
  });

  // --- C. Emergency End Devices ---
  addNode({
    id: 'amb-1',
    name: 'Ambulance 1',
    shortName: 'Ambulance 1',
    type: 'ambulance',
    group: 'Medical Services',
    ip: '10.10.3.10',
    subnetMask: '255.255.255.0',
    gateway: '10.10.3.1',
    mac: makeMac(3, 10),
    x: 96,
    y: 210,
  });

  addNode({
    id: 'amb-2',
    name: 'Ambulance 2',
    shortName: 'Ambulance 2',
    type: 'ambulance',
    group: 'Medical Services',
    ip: '10.10.3.11',
    subnetMask: '255.255.255.0',
    gateway: '10.10.3.1',
    mac: makeMac(3, 11),
    x: 96,
    y: 390,
  });

  addNode({
    id: 'fire-1',
    name: 'Fire Station',
    shortName: 'Fire Station',
    type: 'fire',
    group: 'Emergency Departments',
    ip: '10.10.5.11',
    subnetMask: '255.255.255.0',
    gateway: '10.10.5.1',
    mac: makeMac(5, 11),
    x: 430,
    y: 525,
  });

  addNode({
    id: 'pol-1',
    name: 'Police Station',
    shortName: 'Police Station',
    type: 'police',
    group: 'Emergency Departments',
    ip: '10.10.5.10',
    subnetMask: '255.255.255.0',
    gateway: '10.10.5.1',
    mac: makeMac(5, 10),
    x: 750,
    y: 525,
  });

  addNode({
    id: 'hosp-1',
    name: 'City Hospital',
    shortName: 'City Hospital',
    type: 'hospital',
    group: 'Medical Services',
    ip: '10.10.4.10',
    subnetMask: '255.255.255.0',
    gateway: '10.10.4.1',
    mac: makeMac(4, 10),
    x: 1084,
    y: 210,
  });

  addNode({
    id: 'hosp-2',
    name: 'General Hospital',
    shortName: 'General Hospital',
    type: 'hospital',
    group: 'Medical Services',
    ip: '10.10.4.11',
    subnetMask: '255.255.255.0',
    gateway: '10.10.4.1',
    mac: makeMac(4, 11),
    x: 1084,
    y: 390,
  });

  // --- Central Control & Server Links ---
  addLink({ id: 'L01', source: 'srv-primary', target: 'ecc', bandwidthMbps: Math.max(bw * 2, 20), baseDelayMs: 4, role: 'primary', label: 'Primary Server ↔ Control Centre', medium: '10G Fiber' });
  addLink({ id: 'L02', source: 'ecc', target: 'r-core', bandwidthMbps: Math.max(bw * 2, 20), baseDelayMs: 5, role: 'primary', label: 'Control Centre ↔ Core Router', medium: '10G Fiber' });
  addLink({ id: 'L03', source: 'srv-backup', target: 'ecc', bandwidthMbps: Math.max(bw * 2, 20), baseDelayMs: 7, role: 'backup', label: 'Backup Server ↔ Control Centre', medium: 'Standby Fiber' });
  addLink({ id: 'L04', source: 'srv-backup', target: 'r-secondary', bandwidthMbps: bw, baseDelayMs: 12, role: 'backup', label: 'Backup Server ↔ Secondary Router', medium: 'Standby Fiber' });
  addLink({ id: 'L05', source: 'srv-primary', target: 'r-primary', bandwidthMbps: bw, baseDelayMs: 11, role: 'backup', label: 'Primary Server ↔ Primary Router', medium: 'Standby Fiber' });

  // --- Core & Dual-Router Backbone Links ---
  addLink({ id: 'L06', source: 'r-core', target: 'r-primary', bandwidthMbps: bw, baseDelayMs: d, role: 'primary', label: 'Core Router ↔ Primary Router' });
  addLink({ id: 'L07', source: 'r-core', target: 'r-secondary', bandwidthMbps: bw, baseDelayMs: d + 4, role: 'backup', label: 'Core Router ↔ Secondary Router' });
  addLink({ id: 'L08', source: 'r-primary', target: 'r-secondary', bandwidthMbps: bw, baseDelayMs: d + 2, role: 'backup', label: 'Primary Router ↔ Secondary Router' });

  // --- Aggregation: Access Routers ↔ Primary / Secondary Routers ---
  addLink({ id: 'L09', source: 'ar-1', target: 'r-primary', bandwidthMbps: bw, baseDelayMs: d, role: 'primary', label: 'Access Router 1 ↔ Primary Router' });
  addLink({ id: 'L10', source: 'ar-1', target: 'r-core', bandwidthMbps: Math.max(4, Math.round(bw * 0.85)), baseDelayMs: d + 11, role: 'backup', label: 'Access Router 1 ↔ Core Router' });
  addLink({ id: 'L11', source: 'ar-1', target: 'ar-2', bandwidthMbps: Math.max(4, Math.round(bw * 0.85)), baseDelayMs: d + 9, role: 'backup', label: 'Access Router 1 ↔ Access Router 2' });

  addLink({ id: 'L12', source: 'ar-2', target: 'r-primary', bandwidthMbps: bw, baseDelayMs: d, role: 'primary', label: 'Access Router 2 ↔ Primary Router' });
  addLink({ id: 'L13', source: 'ar-2', target: 'r-secondary', bandwidthMbps: bw, baseDelayMs: d + 5, role: 'backup', label: 'Access Router 2 ↔ Secondary Router' });

  addLink({ id: 'L14', source: 'ar-3', target: 'r-primary', bandwidthMbps: bw, baseDelayMs: d, role: 'primary', label: 'Access Router 3 ↔ Primary Router' });
  addLink({ id: 'L15', source: 'ar-3', target: 'r-secondary', bandwidthMbps: bw, baseDelayMs: d + 4, role: 'backup', label: 'Access Router 3 ↔ Secondary Router' });
  addLink({ id: 'L16', source: 'ar-3', target: 'ar-2', bandwidthMbps: Math.max(4, Math.round(bw * 0.85)), baseDelayMs: d + 10, role: 'backup', label: 'Access Router 3 ↔ Access Router 2' });

  // --- Access Layer: End Devices → Access Routers (NOT directly to central server!) ---
  addLink({ id: 'L17', source: 'amb-1', target: 'ar-1', bandwidthMbps: bw, baseDelayMs: d + 1, role: 'primary', label: 'Ambulance 1 ↔ Access Router 1', medium: 'LTE / 5G Wireless' });
  addLink({ id: 'L18', source: 'amb-2', target: 'ar-1', bandwidthMbps: bw, baseDelayMs: d + 1, role: 'primary', label: 'Ambulance 2 ↔ Access Router 1', medium: 'LTE / 5G Wireless' });
  addLink({ id: 'L19', source: 'fire-1', target: 'ar-2', bandwidthMbps: bw, baseDelayMs: d + 1, role: 'primary', label: 'Fire Station ↔ Access Router 2', medium: 'Ethernet LAN' });
  addLink({ id: 'L20', source: 'pol-1', target: 'ar-2', bandwidthMbps: bw, baseDelayMs: d + 1, role: 'primary', label: 'Police Station ↔ Access Router 2', medium: 'Ethernet LAN' });
  addLink({ id: 'L21', source: 'hosp-1', target: 'ar-3', bandwidthMbps: bw, baseDelayMs: d + 1, role: 'primary', label: 'City Hospital ↔ Access Router 3', medium: 'Fiber Ethernet' });
  addLink({ id: 'L22', source: 'hosp-2', target: 'ar-3', bandwidthMbps: bw, baseDelayMs: d + 1, role: 'primary', label: 'General Hospital ↔ Access Router 3', medium: 'Fiber Ethernet' });

  // Populate connectedTo lists
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  links.forEach((l) => {
    const a = nodeMap.get(l.source);
    const b = nodeMap.get(l.target);
    if (a && !a.connectedTo.includes(l.target)) a.connectedTo.push(l.target);
    if (b && !b.connectedTo.includes(l.source)) b.connectedTo.push(l.source);
  });

  return { config, nodes, links };
}

function clamp(v, min, max) {
  if (Number.isNaN(v)) return min;
  return Math.max(min, Math.min(max, v));
}
