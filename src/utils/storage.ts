import { AppSettings, PingConfig, PingSession } from '../types/pingo';

const HISTORY_KEY = 'pingo_history_v1';
const CONFIG_KEY = 'pingo_last_config_v1';
const SETTINGS_KEY = 'pingo_settings_v1';

export const DEFAULT_PING_CONFIG: PingConfig = {
  host: '8.8.8.8',
  packetCount: 4,
  packetSize: 56,
  intervalSec: 1,
  timeoutSec: 5,
  ipVersion: 'auto',
  runInBackground: true,
  showInStatusBar: true,
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  theme: 'light',
  palette: 'teal',
  browserNotifications: false,
  alertOnHighLoss: true,
  alertOnDisconnect: true,
};

export function loadLastConfig(): PingConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return DEFAULT_PING_CONFIG;
    const parsed = JSON.parse(raw) as Partial<PingConfig>;
    return {
      ...DEFAULT_PING_CONFIG,
      ...parsed,
      packetCount: Math.max(1, Math.min(100, Number(parsed.packetCount ?? 4))),
      packetSize: Math.max(32, Math.min(65500, Number(parsed.packetSize ?? 56))),
      intervalSec: Math.max(0.2, Math.min(5, Number(parsed.intervalSec ?? 1))),
      timeoutSec: Math.max(1, Math.min(30, Number(parsed.timeoutSec ?? 5))),
    };
  } catch {
    return DEFAULT_PING_CONFIG;
  }
}

export function saveLastConfig(config: PingConfig): void {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore quota errors
  }
}

export function loadAppSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_APP_SETTINGS;
    return { ...DEFAULT_APP_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}

export function saveAppSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota errors
  }
}

export function loadHistory(): PingSession[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PingSession[]) : [];
  } catch {
    return [];
  }
}

export function saveHistory(sessions: PingSession[]): void {
  try {
    // Keep most recent 200 sessions to stay well inside localStorage quota
    localStorage.setItem(HISTORY_KEY, JSON.stringify(sessions.slice(0, 200)));
  } catch {
    // Ignore quota errors
  }
}
