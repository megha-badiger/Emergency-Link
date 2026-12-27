/**
 * Shared constants, subnet plan, thresholds, and scenario definitions
 * for EMERGENCY LINK (15-node hierarchical redundant network).
 */

export const VIEWBOX = { width: 1180, height: 600 };

export const THRESHOLDS = {
  highUtilizationPct: 70,
  congestionPct: 90,
};

export const SUBNET_PLAN = [
  {
    name: 'Central Control & Backup Servers',
    cidr: '10.10.1.0/24',
    mask: '255.255.255.0',
    gateway: '10.10.1.1',
    range: '10.10.1.10 – 10.10.1.25',
    purpose: 'Emergency Control Centre, Primary Server & Backup Server',
  },
  {
    name: 'Core & Aggregation Routing',
    cidr: '10.10.2.0/24',
    mask: '255.255.255.0',
    gateway: '10.10.2.1',
    range: '10.10.2.1 – 10.10.2.10',
    purpose: 'Core Router, Primary Router, Secondary Router & Access Routers 1–3',
  },
  {
    name: 'Mobile Ambulance Fleet',
    cidr: '10.10.3.0/24',
    mask: '255.255.255.0',
    gateway: '10.10.3.1',
    range: '10.10.3.10 – 10.10.3.20',
    purpose: 'Ambulance 1 & Ambulance 2 via Access Router 1',
  },
  {
    name: 'Medical Services (Hospitals)',
    cidr: '10.10.4.0/24',
    mask: '255.255.255.0',
    gateway: '10.10.4.1',
    range: '10.10.4.10 – 10.10.4.20',
    purpose: 'City Hospital & General Hospital via Access Router 3',
  },
  {
    name: 'Emergency Departments',
    cidr: '10.10.5.0/24',
    mask: '255.255.255.0',
    gateway: '10.10.5.1',
    range: '10.10.5.10 – 10.10.5.20',
    purpose: 'Police Station & Fire Station via Access Router 2',
  },
];

export const EMERGENCY_TYPES = [
  'Road Accident',
  'Medical Emergency',
  'Fire Emergency',
  'Rescue Request',
];

export const PRIORITY_LEVELS = {
  HIGH: { label: 'High Priority (Emergency)', rank: 1, color: '#0284C7', rtoMs: 1850, maxRetries: 3 },
  CRITICAL: { label: 'High Priority (Emergency)', rank: 1, color: '#0284C7', rtoMs: 1850, maxRetries: 3 },
  NORMAL: { label: 'Normal Priority (Background)', rank: 2, color: '#64748B', rtoMs: 2200, maxRetries: 0 },
};

export const TRAFFIC_MODES = {
  normal: {
    id: 'normal',
    label: 'Normal Traffic',
    description: 'Baseline traffic (<70% utilization, green links).',
    packetRate: 6,
    bandwidthMbps: 10,
    packetSizeBytes: 512,
    queueCapacity: 16,
    packetLossProb: 0.0,
    simultaneousMessages: 1,
  },
  high: {
    id: 'high',
    label: 'High Traffic',
    description: 'Heavy background competition pushing core links to 70–90% (orange).',
    packetRate: 26,
    bandwidthMbps: 10,
    packetSizeBytes: 768,
    queueCapacity: 12,
    packetLossProb: 0.05,
    simultaneousMessages: 2,
  },
  heavy: {
    id: 'heavy',
    label: 'Heavy Congestion',
    description: 'Saturated queues & links >90% (red warning) with drops and delays.',
    packetRate: 52,
    bandwidthMbps: 8,
    packetSizeBytes: 1024,
    queueCapacity: 8,
    packetLossProb: 0.12,
    simultaneousMessages: 3,
  },
};

export const PACKET_LOSS_OPTIONS = [0, 5, 10, 20, 30];

export const SCENARIO_DEFINITIONS = [
  { id: 'normal', label: 'Normal Network', color: '#16A34A' },
  { id: 'high', label: 'Increased Traffic', color: '#EA580C' },
  { id: 'heavy', label: 'Congested Network', color: '#DC2626' },
  { id: 'congestionPriority', label: 'Congested + Priority', color: '#0284C7' },
  { id: 'afterRecovery', label: 'After Failure & Recovery', color: '#0891B2' },
];

export const DEFAULT_SETUP = {
  bandwidthMbps: 10,
  packetSizeBytes: 512,
  queueCapacity: 14,
  baseDelayMs: 10,
  highThresholdPct: THRESHOLDS.highUtilizationPct,
  congestionThresholdPct: THRESHOLDS.congestionPct,
  emergencyPayloadBytes: 3072, // 6 visible packets per emergency message at 512 B
};

export const TICK_INTERVAL_MS = 100;
