export type IpVersionMode = 'auto' | 'ipv4' | 'ipv6';
export type ThemeMode = 'light' | 'dark' | 'system';
export type DynamicPalette = 'teal' | 'ocean' | 'emerald' | 'indigo';
export type AppTab = 'ping' | 'history' | 'network' | 'android';

export interface PingConfig {
  host: string;
  packetCount: number; // 1 to 100, default 4
  packetSize: number; // 32 to 65500 bytes, default 56
  intervalSec: number; // 0.2 to 5 sec, default 1
  timeoutSec: number; // 1 to 30 sec, default 5
  ipVersion: IpVersionMode;
  runInBackground: boolean;
  showInStatusBar: boolean;
}

export interface PingPacketResult {
  sequence: number;
  host: string;
  resolvedIp: string | null;
  ipVersion: 'IPv4' | 'IPv6' | null;
  rttMs: number | null;
  ttl: number | null;
  packetSize: number;
  success: boolean;
  method: 'ICMP' | 'TCP' | 'DNS' | 'CLIENT';
  errorCode?: string | null;
  errorMessage?: string | null;
  timestamp: number;
}

export interface PingStats {
  sent: number;
  received: number;
  lost: number;
  lossPercent: number;
  minMs: number | null;
  maxMs: number | null;
  avgMs: number | null;
  jitterMs: number | null;
}

export interface PingSession {
  id: string;
  host: string;
  resolvedIp: string | null;
  ipVersion: 'IPv4' | 'IPv6' | null;
  startedAt: number;
  completedAt: number;
  config: PingConfig;
  packets: PingPacketResult[];
  stats: PingStats;
  cancelled: boolean;
}

export interface NetworkSummaryInfo {
  connected: boolean;
  connectionState: 'متصل' | 'قطع' | 'محدود';
  networkType: 'Wi-Fi' | 'Mobile' | 'Ethernet' | 'Offline';
  ssidOrInterface: string;
  ipv4: string;
  ipv6: string;
  gateway: string;
  dnsServers: string[];
  signalStrengthPercent: number | null; // 0..100 for Wi-Fi / Mobile
  signalDbm: number | null;
  effectiveType?: string;
  downlinkMbps?: number | null;
  internetLatencyMs: number | null;
  checkedAt: number;
}

export interface AppSettings {
  theme: ThemeMode;
  palette: DynamicPalette;
  browserNotifications: boolean;
  alertOnHighLoss: boolean;
  alertOnDisconnect: boolean;
}

export interface PingoNotificationItem {
  id: string;
  kind: 'ongoing' | 'complete' | 'warning';
  title: string;
  body: string;
  timestamp: number;
  sessionId?: string;
}
