export const STAGES = [
  { id: 1, short: 'Network Setup', title: 'Network Setup' },
  { id: 2, short: 'Normal Transmission', title: 'Normal Packet Transmission' },
  { id: 3, short: 'Traffic & Congestion', title: 'Increasing Traffic & Congestion' },
  { id: 4, short: 'Failure & Recovery', title: 'Link Failure & Recovery' },
  { id: 5, short: 'Evaluation', title: 'Performance Evaluation' },
];

export const EMERGENCY_TYPES = [
  'Road Accident',
  'Medical Emergency',
  'Fire Emergency',
  'Rescue Request',
];

export const NODE_STYLE_MAP = {
  control: { color: '#0F2744', bg: '#E2E8F0', label: 'Control Centre' },
  ambulance: { color: '#DC2626', bg: '#FEE2E2', label: 'Ambulance' },
  hospital: { color: '#0284C7', bg: '#E0F2FE', label: 'Hospital' },
  police: { color: '#1D4ED8', bg: '#DBEAFE', label: 'Police Station' },
  fire: { color: '#EA580C', bg: '#FFEDD5', label: 'Fire Station' },
  server: { color: '#0891B2', bg: '#CFFAFE', label: 'Primary Server' },
  'backup-server': { color: '#0E7490', bg: '#E0F2FE', label: 'Backup Server' },
  router: { color: '#334155', bg: '#F1F5F9', label: 'Router' },
};
