import React from 'react';
import {
  Cable,
  Check,
  Copy,
  RefreshCw,
  Signal,
  Smartphone,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { NetworkSummaryInfo } from '../types/pingo';
import {
  formatJalaliDateTime,
  formatMsShort,
  formatPercentPersian,
  toPersianDigits,
} from '../utils/persian';

interface NetworkViewProps {
  networkInfo: NetworkSummaryInfo | null;
  loading: boolean;
  onRefresh: () => void;
  onPingGateway: (ip: string) => void;
}

export const NetworkView: React.FC<NetworkViewProps> = ({
  networkInfo,
  loading,
  onRefresh,
  onPingGateway,
}) => {
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Clipboard might be restricted in sandbox
    }
  };

  const getTypeIcon = () => {
    if (!networkInfo || !networkInfo.connected || networkInfo.networkType === 'Offline') {
      return <WifiOff className="h-6 w-6 text-rose-500" aria-hidden="true" />;
    }
    if (networkInfo.networkType === 'Wi-Fi') {
      return <Wifi className="h-6 w-6" style={{ color: 'var(--accent-500)' }} aria-hidden="true" />;
    }
    if (networkInfo.networkType === 'Mobile') {
      return (
        <Smartphone className="h-6 w-6" style={{ color: 'var(--accent-500)' }} aria-hidden="true" />
      );
    }
    return <Cable className="h-6 w-6" style={{ color: 'var(--accent-500)' }} aria-hidden="true" />;
  };

  const networkTypeFa = !networkInfo
    ? 'در حال بررسی...'
    : networkInfo.networkType === 'Wi-Fi'
    ? 'وایفای (Wi-Fi)'
    : networkInfo.networkType === 'Mobile'
    ? 'داده همراه (Mobile)'
    : networkInfo.networkType === 'Ethernet'
    ? 'شبکه کابلی (Ethernet)'
    : 'بدون اتصال';

  const signalBars =
    networkInfo?.signalStrengthPercent != null
      ? Math.max(1, Math.min(4, Math.ceil(networkInfo.signalStrengthPercent / 25)))
      : 0;

  return (
    <div className="space-y-6">
      {/* Main Network Status Header Card */}
      <section className="rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: networkInfo?.connected
                  ? 'var(--accent-soft)'
                  : 'rgba(244, 63, 94, 0.12)',
              }}
            >
              {getTypeIcon()}
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                {networkTypeFa}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                <span
                  className={`font-semibold ${
                    networkInfo?.connectionState === 'متصل'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : networkInfo?.connectionState === 'محدود'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  وضعیت: {networkInfo?.connectionState ?? 'در حال بررسی'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  رابط / SSID:{' '}
                  <strong className="font-mono text-slate-700 dark:text-slate-200" dir="ltr">
                    {networkInfo?.ssidOrInterface ?? '—'}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="min-h-[46px] px-5 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 transition-opacity hover:opacity-95 disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
            style={{ backgroundColor: 'var(--accent-500)' }}
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>بروزرسانی</span>
          </button>
        </div>

        {/* Network Specs Grid */}
        {networkInfo ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-5">
            {/* IPv4 */}
            <div className="space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">آدرس IPv4 دستگاه</div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-mono text-base font-bold text-slate-900 dark:text-slate-100"
                  dir="ltr"
                >
                  {networkInfo.ipv4}
                </span>
                {networkInfo.ipv4 !== 'نامشخص' && (
                  <button
                    type="button"
                    onClick={() => handleCopy('ipv4', networkInfo.ipv4)}
                    aria-label="کپی آدرس IPv4"
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {copiedKey === 'ipv4' ? (
                      <Check className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* IPv6 */}
            <div className="space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">آدرس IPv6</div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-mono text-sm font-semibold text-slate-800 dark:text-slate-200 truncate"
                  dir="ltr"
                  title={networkInfo.ipv6}
                >
                  {networkInfo.ipv6}
                </span>
                {networkInfo.ipv6 !== 'غیرفعال' && (
                  <button
                    type="button"
                    onClick={() => handleCopy('ipv6', networkInfo.ipv6)}
                    aria-label="کپی آدرس IPv6"
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                  >
                    {copiedKey === 'ipv6' ? (
                      <Check className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Gateway */}
            <div className="space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">آدرس Gateway</div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-mono text-base font-bold text-slate-900 dark:text-slate-100"
                  dir="ltr"
                >
                  {networkInfo.gateway}
                </span>
                {networkInfo.gateway !== 'نامشخص' && (
                  <button
                    type="button"
                    onClick={() => handleCopy('gw', networkInfo.gateway)}
                    aria-label="کپی آدرس Gateway"
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {copiedKey === 'gw' ? (
                      <Check className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* DNS Servers */}
            <div className="space-y-1.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">سرورهای DNS</div>
              <div className="space-y-1">
                {networkInfo.dnsServers.map((dnsIp) => (
                  <div key={dnsIp} className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono text-sm font-semibold text-slate-800 dark:text-slate-200"
                      dir="ltr"
                    >
                      {dnsIp}
                    </span>
                    <button
                      type="button"
                      onClick={() => onPingGateway(dnsIp)}
                      className="min-h-[32px] px-2.5 rounded-lg text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      style={{ color: 'var(--accent-500)' }}
                    >
                      تست Ping
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Signal Strength */}
            <div className="space-y-1.5">
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Signal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>قدرت سیگنال و کیفیت لینک</span>
              </div>
              {networkInfo.signalStrengthPercent !== null ? (
                <div className="flex items-center gap-4">
                  <div className="flex items-end gap-1 h-7" aria-hidden="true">
                    {[1, 2, 3, 4].map((bar) => (
                      <span
                        key={bar}
                        className="w-2 rounded-xs transition-all"
                        style={{
                          height: `${bar * 25}%`,
                          backgroundColor:
                            bar <= signalBars ? 'var(--accent-500)' : 'rgba(148,163,184,0.28)',
                        }}
                      />
                    ))}
                  </div>
                  <div className="tabular-nums">
                    <div className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {formatPercentPersian(networkInfo.signalStrengthPercent)}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {networkInfo.signalDbm !== null
                        ? `${toPersianDigits(networkInfo.signalDbm)} dBm`
                        : ''}
                      {networkInfo.downlinkMbps
                        ? ` · ${toPersianDigits(networkInfo.downlinkMbps)} Mbps`
                        : ''}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  اتصال مستقیم · بدون سیگنال بی‌سیم
                </div>
              )}
            </div>

            {/* Internet Reachability Latency */}
            <div className="space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                تأخیر اتصال به اینترنت (1.1.1.1)
              </div>
              <div
                className="text-base font-bold tabular-nums"
                style={{ color: 'var(--accent-500)' }}
              >
                {formatMsShort(networkInfo.internetLatencyMs)}
              </div>
              <div className="text-[11px] text-slate-400 tabular-nums">
                آخرین بررسی: {formatJalaliDateTime(networkInfo.checkedAt)}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="space-y-2">
                <div className="h-3 w-24 rounded pingo-shimmer" />
                <div className="h-5 w-40 rounded pingo-shimmer" />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Auto-Monitoring Explanation */}
      <section className="rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            پایش خودکار تغییرات شبکه فعال است
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            به‌محض تغییر نوع اتصال (Wi-Fi / Mobile / Ethernet) یا قطع دسترسی اینترنت، اطلاعات شبکه به‌صورت خودکار بروزرسانی شده و در صورت نیاز اعلان هشدار نمایش داده می‌شود.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onPingGateway('1.1.1.1')}
          className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          تست سریع DNS (1.1.1.1)
        </button>
      </section>
    </div>
  );
};
