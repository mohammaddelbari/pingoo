import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Code2, History, Radio, Settings, Wifi } from 'lucide-react';
import { AndroidProjectView } from './components/AndroidProjectView';
import { HistoryView } from './components/HistoryView';
import { NetworkView } from './components/NetworkView';
import { NotificationBanner } from './components/NotificationBanner';
import { PingView } from './components/PingView';
import { SettingsModal } from './components/SettingsModal';
import {
  AppSettings,
  AppTab,
  NetworkSummaryInfo,
  PingConfig,
  PingPacketResult,
  PingSession,
  PingoNotificationItem,
} from './types/pingo';
import {
  computePingStats,
  formatPercentPersian,
  toPersianDigits,
  validateHost,
} from './utils/persian';
import {
  loadAppSettings,
  loadHistory,
  loadLastConfig,
  saveAppSettings,
  saveHistory,
  saveLastConfig,
} from './utils/storage';

interface NavigatorConnectionLike {
  type?: string;
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

function getBrowserConnection(): NavigatorConnectionLike | null {
  const nav = navigator as Navigator & {
    connection?: NavigatorConnectionLike;
    mozConnection?: NavigatorConnectionLike;
    webkitConnection?: NavigatorConnectionLike;
  };
  return nav.connection ?? nav.mozConnection ?? nav.webkitConnection ?? null;
}

const PingoLogo: React.FC = () => (
  <svg
    width="30"
    height="30"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="shrink-0"
  >
    <rect width="32" height="32" rx="10" fill="var(--accent-500)" />
    <circle cx="16" cy="16" r="9" stroke="white" strokeOpacity="0.38" strokeWidth="1.8" />
    <circle cx="16" cy="16" r="5" stroke="white" strokeOpacity="0.72" strokeWidth="1.8" />
    <circle cx="16" cy="16" r="2.2" fill="white" />
  </svg>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('ping');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [config, setConfig] = useState<PingConfig>(() => loadLastConfig());
  const [settings, setSettings] = useState<AppSettings>(() => loadAppSettings());
  const [history, setHistory] = useState<PingSession[]>(() => loadHistory());
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  const [isRunning, setIsRunning] = useState(false);
  const [packets, setPackets] = useState<PingPacketResult[]>([]);
  const [activeHostIp, setActiveHostIp] = useState<string | null>(null);
  const [activeError, setActiveError] = useState<string | null>(null);

  const [networkInfo, setNetworkInfo] = useState<NetworkSummaryInfo | null>(null);
  const [networkLoading, setNetworkLoading] = useState(false);

  const [notifications, setNotifications] = useState<PingoNotificationItem[]>([]);

  const abortRef = useRef<AbortController | null>(null);
  const runningHostRef = useRef<string>(config.host);

  const stats = useMemo(() => computePingStats(packets), [packets]);

  // Sync theme (Light / Dark / System) & Dynamic Material You palette
  useEffect(() => {
    saveAppSettings(settings);
    const root = document.documentElement;
    root.setAttribute('data-palette', settings.palette);

    const applyTheme = () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldBeDark =
        settings.theme === 'dark' || (settings.theme === 'system' && prefersDark);
      root.classList.toggle('dark', shouldBeDark);
    };

    applyTheme();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', applyTheme);
    return () => mq.removeEventListener('change', applyTheme);
  }, [settings]);

  // Persist last Ping config (DataStore Preferences equivalent)
  useEffect(() => {
    saveLastConfig(config);
  }, [config]);

  // Persist history (Room Database equivalent)
  useEffect(() => {
    saveHistory(history);
  }, [history]);

  const pushNotification = useCallback(
    (item: Omit<PingoNotificationItem, 'id' | 'timestamp'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const fullItem: PingoNotificationItem = {
        ...item,
        id,
        timestamp: Date.now(),
      };
      setNotifications((prev) => [fullItem, ...prev].slice(0, 3));

      if (
        settings.browserNotifications &&
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(item.title, { body: item.body });
        } catch {
          // Ignore browser notification restrictions
        }
      }

      // Auto-dismiss non-ongoing notifications after 7s
      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, 7000);
    },
    [settings.browserNotifications]
  );

  // Fetch Network Summary combining real server network info + browser navigator.connection
  const fetchNetworkSummary = useCallback(async () => {
    setNetworkLoading(true);
    const browserOnline = navigator.onLine;
    const conn = getBrowserConnection();

    try {
      const resp = await fetch('/api/network');
      if (!resp.ok) throw new Error('Network API unavailable');
      const data = await resp.json();

      let netType: NetworkSummaryInfo['networkType'] = data.networkType;
      if (!browserOnline) {
        netType = 'Offline';
      } else if (conn?.type === 'wifi') {
        netType = 'Wi-Fi';
      } else if (conn?.type === 'cellular') {
        netType = 'Mobile';
      } else if (conn?.type === 'ethernet') {
        netType = 'Ethernet';
      }

      // Derive signal strength estimate when Wi-Fi/Mobile info is available via Network Information API
      let signalPercent: number | null = null;
      let signalDbm: number | null = null;
      if (netType === 'Wi-Fi' || netType === 'Mobile' || conn?.downlink) {
        const downlink = conn?.downlink ?? 10;
        signalPercent = Math.max(25, Math.min(100, Math.round((downlink / 10) * 85)));
        signalDbm = Math.round(-90 + (signalPercent / 100) * 42);
      }

      setNetworkInfo({
        connected: browserOnline && Boolean(data.connected),
        connectionState: !browserOnline ? 'قطع' : data.connectionState,
        networkType: netType,
        ssidOrInterface:
          netType === 'Wi-Fi'
            ? conn?.effectiveType
              ? `Wi-Fi (${conn.effectiveType.toUpperCase()})`
              : data.interfaceName
            : data.interfaceName,
        ipv4: data.ipv4,
        ipv6: data.ipv6,
        gateway: data.gateway,
        dnsServers: Array.isArray(data.dnsServers) ? data.dnsServers : [],
        signalStrengthPercent: signalPercent,
        signalDbm,
        effectiveType: conn?.effectiveType,
        downlinkMbps: conn?.downlink ?? null,
        internetLatencyMs: data.internetLatencyMs,
        checkedAt: Date.now(),
      });
    } catch {
      setNetworkInfo({
        connected: browserOnline,
        connectionState: browserOnline ? 'محدود' : 'قطع',
        networkType: browserOnline ? 'Wi-Fi' : 'Offline',
        ssidOrInterface: 'نامشخص',
        ipv4: 'نامشخص',
        ipv6: 'غیرفعال',
        gateway: 'نامشخص',
        dnsServers: ['8.8.8.8', '1.1.1.1'],
        signalStrengthPercent: null,
        signalDbm: null,
        internetLatencyMs: null,
        checkedAt: Date.now(),
      });
    } finally {
      setNetworkLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNetworkSummary();

    const handleOnline = () => {
      fetchNetworkSummary();
    };
    const handleOffline = () => {
      fetchNetworkSummary();
      if (settings.alertOnDisconnect) {
        pushNotification({
          kind: 'warning',
          title: 'قطع اتصال شبکه',
          body: 'اتصال اینترنت دستگاه قطع شد. لطفاً Wi-Fi یا داده همراه را بررسی کنید.',
        });
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const conn = getBrowserConnection();
    conn?.addEventListener?.('change', fetchNetworkSummary);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      conn?.removeEventListener?.('change', fetchNetworkSummary);
    };
  }, [fetchNetworkSummary, pushNotification, settings.alertOnDisconnect]);

  const stopPing = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const runPingSession = useCallback(
    async (overrideConfig?: PingConfig) => {
      const targetConfig = overrideConfig ?? config;
      const validation = validateHost(targetConfig.host);
      if (!validation.valid) {
        setActiveError(validation.errorMessage ?? 'آدرس میزبان نامعتبر است.');
        return;
      }

      if (!navigator.onLine) {
        setActiveError('اتصال به شبکه برقرار نیست.');
        if (settings.alertOnDisconnect) {
          pushNotification({
            kind: 'warning',
            title: 'قطع اتصال شبکه',
            body: 'برای اجرای Ping لازم است به اینترنت متصل باشید.',
          });
        }
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const cleanHost = validation.cleaned;
      runningHostRef.current = cleanHost;

      setIsRunning(true);
      setPackets([]);
      setActiveHostIp(null);
      setActiveError(null);

      const startedAt = Date.now();
      const collected: PingPacketResult[] = [];
      let cancelled = false;
      let resolvedIp: string | null = null;
      let ipVersion: 'IPv4' | 'IPv6' | null = null;

      try {
        for (let seq = 1; seq <= targetConfig.packetCount; seq++) {
          if (controller.signal.aborted) {
            cancelled = true;
            break;
          }

          let pkt: PingPacketResult;
          try {
            const resp = await fetch('/api/ping', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              signal: controller.signal,
              body: JSON.stringify({
                host: cleanHost,
                packetSize: targetConfig.packetSize,
                timeoutSec: targetConfig.timeoutSec,
                ipVersion: targetConfig.ipVersion,
              }),
            });

            const data = await resp.json();
            if (data.resolvedIp) resolvedIp = data.resolvedIp;
            if (data.ipVersion) ipVersion = data.ipVersion;
            if (resolvedIp) setActiveHostIp(resolvedIp);

            pkt = {
              sequence: seq,
              host: cleanHost,
              resolvedIp: data.resolvedIp ?? resolvedIp,
              ipVersion: data.ipVersion ?? ipVersion,
              rttMs: typeof data.rttMs === 'number' ? data.rttMs : null,
              ttl: typeof data.ttl === 'number' ? data.ttl : null,
              packetSize: targetConfig.packetSize,
              success: Boolean(data.success),
              method: data.method ?? 'TCP',
              errorCode: data.errorCode ?? null,
              errorMessage: data.errorMessage ?? null,
              timestamp: Date.now(),
            };

            if (!pkt.success && data.errorMessage) {
              setActiveError(data.errorMessage);
              // Stop early on hard validation / DNS / restricted address errors
              if (
                data.errorCode === 'INVALID_HOST' ||
                data.errorCode === 'RESTRICTED_ADDRESS' ||
                data.errorCode === 'IP_VERSION_MISMATCH' ||
                data.errorCode === 'ENOTFOUND'
              ) {
                collected.push(pkt);
                setPackets([...collected]);
                break;
              }
            }
          } catch (err: unknown) {
            if ((err as Error)?.name === 'AbortError') {
              cancelled = true;
              break;
            }
            pkt = {
              sequence: seq,
              host: cleanHost,
              resolvedIp,
              ipVersion,
              rttMs: null,
              ttl: null,
              packetSize: targetConfig.packetSize,
              success: false,
              method: 'CLIENT',
              errorCode: 'NETWORK_ERROR',
              errorMessage: 'خطا در ارتباط با سرویس Ping',
              timestamp: Date.now(),
            };
          }

          collected.push(pkt);
          setPackets([...collected]);

          if (seq < targetConfig.packetCount && !controller.signal.aborted) {
            await new Promise<void>((resolve) => {
              const timer = setTimeout(resolve, Math.round(targetConfig.intervalSec * 1000));
              controller.signal.addEventListener(
                'abort',
                () => {
                  clearTimeout(timer);
                  resolve();
                },
                { once: true }
              );
            });
          }
        }
      } finally {
        setIsRunning(false);
        const finalStats = computePingStats(collected);

        if (collected.length > 0) {
          const sessionId = `sess-${Date.now()}`;
          const newSession: PingSession = {
            id: sessionId,
            host: cleanHost,
            resolvedIp,
            ipVersion,
            startedAt,
            completedAt: Date.now(),
            config: { ...targetConfig, host: cleanHost },
            packets: collected,
            stats: finalStats,
            cancelled,
          };
          setHistory((prev) => [newSession, ...prev]);

          if (finalStats.lossPercent > 50 && settings.alertOnHighLoss) {
            pushNotification({
              kind: 'warning',
              title: 'هشدار اتلاف بسته بالا',
              body: `اتلاف بسته برای ${cleanHost} برابر با ${formatPercentPersian(finalStats.lossPercent)} بود.`,
              sessionId,
            });
          }

          pushNotification({
            kind: 'complete',
            title: cancelled ? 'Ping متوقف شد' : 'Ping کامل شد',
            body: `Ping به ${cleanHost} — ${toPersianDigits(finalStats.received)} موفق از ${toPersianDigits(finalStats.sent)}`,
            sessionId,
          });
        }
      }
    },
    [config, pushNotification, settings.alertOnDisconnect, settings.alertOnHighLoss]
  );

  const handleReRunHost = (host: string) => {
    const nextConfig = { ...config, host };
    setConfig(nextConfig);
    setActiveTab('ping');
    runPingSession(nextConfig);
  };

  const handleOpenSessionFromNotif = (sessionId?: string) => {
    if (!sessionId) return;
    setSelectedSessionId(sessionId);
    setActiveTab('history');
  };

  const NAV_ITEMS: Array<{
    id: AppTab;
    label: string;
    mobileLabel: string;
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'ping', label: 'Ping', mobileLabel: 'Ping', Icon: Radio },
    { id: 'history', label: 'تاریخچه و آمار', mobileLabel: 'تاریخچه', Icon: History },
    { id: 'network', label: 'خلاصه شبکه', mobileLabel: 'شبکه', Icon: Wifi },
    { id: 'android', label: 'پروژه اندروید', mobileLabel: 'سورس کاتلین', Icon: Code2 },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F9FA] dark:bg-[#0B1215] text-slate-900 dark:text-slate-100">
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 h-[56px] md:h-[68px] bg-white/90 dark:bg-[#111A1F]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('ping')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-500)] rounded-lg"
          >
            <PingoLogo />
            <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Pingo
            </span>
          </button>

          {/* Zone 2: Desktop Single-Line Text Navigation */}
          <nav
            aria-label="ناوبری اصلی"
            className="hidden md:flex items-center gap-7 text-sm font-semibold"
          >
            {NAV_ITEMS.map(({ id, label }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`relative py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {label}
                  {active && (
                    <span
                      className="absolute bottom-0 right-0 left-0 h-[2.5px] rounded-full"
                      style={{ backgroundColor: 'var(--accent-500)' }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="باز کردن تنظیمات"
              className="min-h-[42px] px-3.5 sm:px-4 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#131C22] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">تنظیمات</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-24 md:pb-12">
        {activeTab === 'ping' && (
          <PingView
            config={config}
            onChangeConfig={setConfig}
            isRunning={isRunning}
            packets={packets}
            stats={stats}
            activeHostIp={activeHostIp}
            activeError={activeError}
            networkInfo={networkInfo}
            onStartPing={() => runPingSession()}
            onStopPing={stopPing}
            onOpenNetworkTab={() => setActiveTab('network')}
            onRefreshNetwork={fetchNetworkSummary}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            sessions={history}
            selectedSessionId={selectedSessionId}
            onSelectSession={setSelectedSessionId}
            onDeleteSession={(id) => setHistory((prev) => prev.filter((s) => s.id !== id))}
            onClearAllHistory={() => {
              setHistory([]);
              setSelectedSessionId(null);
            }}
            onReRunHost={handleReRunHost}
            onRunQuickBaseline={() => handleReRunHost('8.8.8.8')}
          />
        )}

        {activeTab === 'network' && (
          <NetworkView
            networkInfo={networkInfo}
            loading={networkLoading}
            onRefresh={fetchNetworkSummary}
            onPingGateway={handleReRunHost}
          />
        )}

        {activeTab === 'android' && <AndroidProjectView />}
      </main>

      {/* Mobile Fixed Bottom Navigation (Material 3) */}
      <nav
        aria-label="ناوبری پایین موبایل"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-white/95 dark:bg-[#111A1F]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 items-center px-1"
      >
        {NAV_ITEMS.map(({ id, mobileLabel, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer"
              style={{ color: active ? 'var(--accent-500)' : undefined }}
            >
              <Icon
                className={`h-5 w-5 ${active ? '' : 'text-slate-500 dark:text-slate-400'}`}
                aria-hidden="true"
              />
              <span
                className={`text-[10px] font-semibold whitespace-nowrap ${
                  active ? '' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Android-style Ongoing / Complete / Warning Notifications */}
      <NotificationBanner
        ongoingPing={
          isRunning && (config.runInBackground || config.showInStatusBar)
            ? {
                active: true,
                host: runningHostRef.current,
                avgMs: stats.avgMs,
                sent: packets.length,
                total: config.packetCount,
              }
            : null
        }
        notifications={notifications}
        onStopPing={stopPing}
        onDismissNotification={(id) =>
          setNotifications((prev) => prev.filter((n) => n.id !== id))
        }
        onOpenSession={handleOpenSessionFromNotif}
      />

      {/* Settings Dialog */}
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onChange={setSettings}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
