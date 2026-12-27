import React from 'react';
import {
  Ambulance,
  Building2,
  Database,
  Flame,
  Network,
  Radio,
  Server,
  Shield,
} from 'lucide-react';

export function DeviceIcon({ type, size = 20, color = 'currentColor' }) {
  switch (type) {
    case 'control':
      return <Radio size={size} color={color} strokeWidth={2.2} />;
    case 'ambulance':
      return <Ambulance size={size} color={color} strokeWidth={2.1} />;
    case 'hospital':
      return <Building2 size={size} color={color} strokeWidth={2.1} />;
    case 'police':
      return <Shield size={size} color={color} strokeWidth={2.1} />;
    case 'fire':
      return <Flame size={size} color={color} strokeWidth={2.1} />;
    case 'server':
      return <Server size={size} color={color} strokeWidth={2.1} />;
    case 'backup-server':
      return <Database size={size} color={color} strokeWidth={2.1} />;
    case 'router':
    default:
      return <Network size={size} color={color} strokeWidth={2.1} />;
  }
}
