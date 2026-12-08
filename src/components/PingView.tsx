import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Globe,
  Play,
  RefreshCw,
  SlidersHorizontal,
  Square,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  IpVersionMode,
  NetworkSummaryInfo,
  PingConfig,
  PingPacketResult,
  PingStats,
} from '../types/pingo';
import {
  formatMsShort,
  formatPercentPersian,
  getLatencyTier,
  toPersianDigits,
  validateHost,
} from '../utils/persian';
import { SparklineChart } from './SparklineChart';

interface PingViewProps {
  config: PingConfig;
  onChangeConfig: (next: PingConfig) => void;
  isRunning: boolean;
  packets: PingPacketResult[];
  stats: PingStats;
  activeHostIp: string | null;
  activeError: string | null;
  networkInfo: NetworkSummaryInfo | null;
  onStartPing: () => void;
  onStopPing: () => void;
  onOpenNetworkTab: () => void;
  onRefreshNetwork: () => void;
}

const QUICK_HOSTS = ['8.8.8.8', '1.1.1.1', 'google.com', 'cloudflare.com', 'github.com'];

export const PingView: React.FC<PingViewProps> = ({
  config,
  onChangeConfig,
  isRunning,
  packets,
  stats,
  activeHostIp,
  activeError,
  networkInfo,
  onStartPing,
  onStopPing,
  onOpenNetworkTab,
  onRefreshNetwork,
}) => {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [touched, setTouched] = useState(false);

  const validation = useMemo(() => validateHost(config.host), [config.host]);
  const showValidationError = touched && !validation.valid;

  const sparklinePoints = useMemo(
    () =>
      packets.map((p) => ({
        label: `بسته ${toPersianDigits(p.sequence)}`,
        value: p.success ? p.rttMs : null,
      })),
    [packets]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (isRunning) {
      onStopPing();
      return;
    }
    if (!validation.valid) return;
    onStartPing();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Column: Input Card + Advanced Options + Live Stream */}
      <div className="lg:col-span-7 space-y-6">
        {/* Ping Input Card */}
        <section className="rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                تست اتصال و زمان پاسخ
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                ارسال بسته‌های زنده به آدرس IPv4، IPv6 یا نام دامنه و تحلیل نوسان شبکه
              </p>
            </div>
            {activeHostIp && (
              <div className="hidden sm:block text-left text-xs text-slate-500 dark:text-slate-400">
                <div>IP میزبان</div>
                <div className="font-mono text-slate-800 dark:text-slate-200 font-medium" dir="ltr">
                  {activeHostIp}
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="pingo-host-input" className="sr-only">
                آدرس IP یا دامنه
              </label>
              <div className="relative flex items-center">
                <Globe
                  className="pointer-events-none absolute right-3.5 h-5 w-5 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="pingo-host-input"
                  type="text"
                  dir="ltr"
                  value={config.host}
                  disabled={isRunning}
                  onChange={(e) => {
                    setTouched(true);
                    onChangeConfig({ ...config, host: e.target.value });
                  }}
                  placeholder="آدرس IP یا دامنه را وارد کنید"
                  className={`w-full min-h-[50px] rounded-xl bg-slate-50 dark:bg-[#0D1519] border pr-11 pl-4 text-left font-mono text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-right placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all disabled:opacity-60 ${
                    showValidationError
                      ? 'border-rose-400 dark:border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-200 dark:border-slate-700/80 focus:border-[var(--accent-500)] focus:ring-[var(--accent-soft)]'
                  }`}
                />
              </div>

              {showValidationError && (
                <p className="mt-2 text-xs text-rose-600 dark:text-rose-400" role="alert">
                  {validation.errorMessage}
                </p>
              )}

              {/* Quick target buttons */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">
                  میزبان‌های پرکاربرد:
                </span>
                {QUICK_HOSTS.map((host) => {
                  const active = config.host.trim().toLowerCase() === host;
                  return (
                    <button
                      key={host}
                      type="button"
                      disabled={isRunning}
                      onClick={() => {
                        setTouched(true);
                        onChangeConfig({ ...config, host });
                      }}
                      className={`min-h-[34px] px-2.5 rounded-lg text-xs font-mono transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 ${
                        active
                          ? 'text-white font-medium'
                          : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700/80'
                      }`}
                      style={active ? { backgroundColor: 'var(--accent-500)' } : undefined}
                      dir="ltr"
                    >
                      {host}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Action Button */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {!isRunning ? (
                <button
                  type="submit"
                  className="flex-1 min-h-[50px] rounded-xl text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-sm hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundImage:
                      'linear-gradient(135deg, var(--accent-500) 0%, var(--accent-700) 100%)',
                  }}
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>شروع Ping</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onStopPing}
                  className="flex-1 min-h-[50px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-sm active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
                >
                  <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>
                    توقف ({toPersianDigits(packets.length)} از {toPersianDigits(config.packetCount)})
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setAdvancedOpen((v) => !v)}
                aria-expanded={advancedOpen}
                className="min-h-[50px] px-4 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#0D1519] hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-200 text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>تنظیمات پیشرفته</span>
                {advancedOpen ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </form>

          {/* Collapsible Advanced Settings */}
          <AnimatePresence initial={false}>
            {advancedOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-5 pt-5 border-t border-slate-200/80 dark:border-slate-800 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Packet Count */}
                    <div>
                      <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
                        <label htmlFor="slider-count" className="font-medium text-slate-700 dark:text-slate-200">
                          تعداد بسته‌ها
                        </label>
                        <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                          {toPersianDigits(config.packetCount)} بسته
                        </span>
                      </div>
                      <input
                        id="slider-count"
                        type="range"
                        min={1}
                        max={100}
                        step={1}
                        disabled={isRunning}
                        value={config.packetCount}
                        onChange={(e) =>
                          onChangeConfig({ ...config, packetCount: Number(e.target.value) })
                        }
                        className="pingo-slider w-full"
                      />
                      <div className="mt-1 flex justify-between text-[11px] text-slate-400 tabular-nums">
                        <span>۱</span>
                        <span>۵۰</span>
                        <span>۱۰۰</span>
                      </div>
                    </div>

                    {/* Packet Size */}
                    <div>
                      <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
                        <label htmlFor="slider-size" className="font-medium text-slate-700 dark:text-slate-200">
                          اندازه بسته
                        </label>
                        <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                          {toPersianDigits(config.packetSize)} بایت
                        </span>
                      </div>
                      <input
                        id="slider-size"
                        type="range"
                        min={32}
                        max={65500}
                        step={8}
                        disabled={isRunning}
                        value={config.packetSize}
                        onChange={(e) =>
                          onChangeConfig({ ...config, packetSize: Number(e.target.value) })
                        }
                        className="pingo-slider w-full"
                      />
                      <div className="mt-1 flex justify-between text-[11px] text-slate-400 tabular-nums">
                        <span>۳۲ بایت</span>
                        <span>۱۴۷۲</span>
                        <span>۶۵۵۰۰ بایت</span>
                      </div>
                    </div>

                    {/* Interval */}
                    <div>
                      <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
                        <label htmlFor="slider-interval" className="font-medium text-slate-700 dark:text-slate-200">
                          فاصله بین بسته‌ها
                        </label>
                        <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                          {toPersianDigits(config.intervalSec.toFixed(1))} ثانیه
                        </span>
                      </div>
                      <input
                        id="slider-interval"
                        type="range"
                        min={0.2}
                        max={5}
                        step={0.2}
                        disabled={isRunning}
                        value={config.intervalSec}
                        onChange={(e) =>
                          onChangeConfig({ ...config, intervalSec: Number(e.target.value) })
                        }
                        className="pingo-slider w-full"
                      />
                      <div className="mt-1 flex justify-between text-[11px] text-slate-400 tabular-nums">
                        <span>۰.۲ ثانیه</span>
                        <span>۲.۵</span>
                        <span>۵ ثانیه</span>
                      </div>
                    </div>

                    {/* Timeout */}
                    <div>
                      <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
                        <label htmlFor="slider-timeout" className="font-medium text-slate-700 dark:text-slate-200">
                          تایم‌اوت پاسخ
                        </label>
                        <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                          {toPersianDigits(config.timeoutSec)} ثانیه
                        </span>
                      </div>
                      <input
                        id="slider-timeout"
                        type="range"
                        min={1}
                        max={30}
                        step={1}
                        disabled={isRunning}
                        value={config.timeoutSec}
                        onChange={(e) =>
                          onChangeConfig({ ...config, timeoutSec: Number(e.target.value) })
                        }
                        className="pingo-slider w-full"
                      />
                      <div className="mt-1 flex justify-between text-[11px] text-slate-400 tabular-nums">
                        <span>۱ ثانیه</span>
                        <span>۱۵</span>
                        <span>۳۰ ثانیه</span>
                      </div>
                    </div>
                  </div>

                  {/* Protocol selector & Checkboxes */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800/70">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        پروتکل:
                      </span>
                      <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#0D1519] p-1">
                        {(['auto', 'ipv4', 'ipv6'] as IpVersionMode[]).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            disabled={isRunning}
                            onClick={() => onChangeConfig({ ...config, ipVersion: mode })}
                            className={`min-h-[34px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              config.ipVersion === mode
                                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                            }`}
                          >
                            {mode === 'auto' ? 'خودکار' : mode.toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-5">
                      <label className="inline-flex items-center gap-2.5 min-h-[44px] cursor-pointer text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                        <input
                          type="checkbox"
                          checked={config.runInBackground}
                          onChange={(e) =>
                            onChangeConfig({ ...config, runInBackground: e.target.checked })
                          }
                          className="h-4 w-4 rounded accent-[var(--accent-500)] cursor-pointer"
                        />
                        <span>اجرا در پس‌زمینه</span>
                      </label>

                      <label className="inline-flex items-center gap-2.5 min-h-[44px] cursor-pointer text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                        <input
                          type="checkbox"
                          checked={config.showInStatusBar}
                          onChange={(e) =>
                            onChangeConfig({ ...config, showInStatusBar: e.target.checked })
                          }
                          className="h-4 w-4 rounded accent-[var(--accent-500)] cursor-pointer"
                        />
                        <span>نمایش در نوار وضعیت</span>
                      </label>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Live Error Alert */}
        {activeError && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/70 px-4 py-3.5 text-sm text-rose-800 dark:text-rose-200"
          >
            {activeError}
          </div>
        )}

        {/* Live Packet Stream Table */}
        <section className="rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                نتایج زنده بسته‌ها
              </h2>
              {isRunning && (
                <span
                  className="inline-block h-2 w-2 rounded-full animate-pulse"
                  style={{ backgroundColor: 'var(--accent-500)' }}
                  aria-label="ارسال زنده فعال است"
                />
              )}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {packets.length > 0
                ? `${toPersianDigits(packets.length)} بسته ثبت شده · اندازه ${toPersianDigits(config.packetSize)} بایت`
                : 'آماده ارسال'}
            </div>
          </div>

          {packets.length === 0 && !isRunning ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                هنوز بسته‌ای ارسال نشده است
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                آدرس IP یا دامنه مورد نظر را وارد کنید و روی دکمه «شروع Ping» بزنید تا زمان پاسخ و TTL هر بسته به‌صورت زنده نمایش داده شود.
              </p>
            </div>
          ) : (
            <div className="max-h-[420px] overflow-y-auto">
              <table className="w-full text-right border-collapse">
                <thead className="sticky top-0 bg-slate-50/95 dark:bg-[#0E161B]/95 backdrop-blur-xs text-xs font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4">بسته</th>
                    <th className="py-2.5 px-4">زمان پاسخ</th>
                    <th className="py-2.5 px-4">TTL</th>
                    <th className="py-2.5 px-4 hidden sm:table-cell">مسیر</th>
                    <th className="py-2.5 px-4">وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm tabular-nums">
                  {isRunning && (
                    <tr>
                      <td className="py-3 px-4 text-slate-400">
                        #{toPersianDigits(packets.length + 1)}
                      </td>
                      <td className="py-3 px-4" colSpan={4}>
                        <div className="h-4 w-48 rounded-md pingo-shimmer" />
                      </td>
                    </tr>
                  )}
                  {[...packets].reverse().map((pkt) => {
                    const tierInfo = getLatencyTier(pkt.rttMs, pkt.success);
                    const colorClass =
                      tierInfo.tier === 'fast'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : tierInfo.tier === 'medium'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-rose-700 dark:text-rose-400';

                    return (
                      <motion.tr
                        key={`${pkt.sequence}-${pkt.timestamp}`}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3 px-4 font-semibold text-slate-700 dark:text-slate-200">
                          #{toPersianDigits(pkt.sequence)}
                        </td>
                        <td className={`py-3 px-4 font-bold ${colorClass}`}>
                          {pkt.success ? formatMsShort(pkt.rttMs) : '—'}
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                          {pkt.ttl !== null ? toPersianDigits(pkt.ttl) : '—'}
                        </td>
                        <td className="py-3 px-4 hidden sm:table-cell text-xs text-slate-500 dark:text-slate-400 font-mono" dir="ltr">
                          {pkt.resolvedIp ? `${pkt.resolvedIp} · ${pkt.method}` : pkt.method}
                        </td>
                        <td className={`py-3 px-4 text-xs sm:text-sm font-medium ${colorClass}`}>
                          {pkt.success
                            ? `موفق · ${tierInfo.label}`
                            : pkt.errorCode === 'TIMEOUT'
                            ? 'ناموفق · تایم‌اوت'
                            : 'ناموفق'}
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Secondary Column: Summary Stats + Sparkline + Network Summary Quick Card */}
      <div className="lg:col-span-5 space-y-6">
        {/* Summary Stats Card */}
        <section className="rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              آمار خلاصه Ping
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {toPersianDigits(stats.received)} موفق از {toPersianDigits(stats.sent)}
            </span>
          </div>

          {/* Primary KPI Row */}
          <div className="grid grid-cols-2 gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">میانگین زمان پاسخ</div>
              <div
                className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums"
                style={{ color: stats.avgMs !== null ? 'var(--accent-500)' : undefined }}
              >
                {stats.avgMs !== null ? formatMsShort(stats.avgMs) : '—'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">نوسان (Jitter)</div>
              <div className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
                {stats.jitterMs !== null ? formatMsShort(stats.jitterMs) : '—'}
              </div>
            </div>
          </div>

          {/* Secondary Metric Grid (clean hairline dividers, no nested cards) */}
          <div className="grid grid-cols-3 gap-y-4 gap-x-3 py-5 border-b border-slate-100 dark:border-slate-800 tabular-nums">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">کمترین</div>
              <div className="mt-1 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                {formatMsShort(stats.minMs)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">بیشترین</div>
              <div className="mt-1 text-sm font-bold text-amber-700 dark:text-amber-400">
                {formatMsShort(stats.maxMs)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">اتلاف بسته</div>
              <div
                className={`mt-1 text-sm font-bold ${
                  stats.lossPercent >= 50
                    ? 'text-rose-600 dark:text-rose-400'
                    : stats.lossPercent > 0
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {formatPercentPersian(stats.lossPercent)}
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">ارسال‌شده</div>
              <div className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {toPersianDigits(stats.sent)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">دریافت‌شده</div>
              <div className="mt-1 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                {toPersianDigits(stats.received)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">از دست رفته</div>
              <div className="mt-1 text-sm font-semibold text-rose-700 dark:text-rose-400">
                {toPersianDigits(stats.lost)}
              </div>
            </div>
          </div>

          {/* Sparkline */}
          <div className="pt-5">
            <div className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              نمودار لحظه‌ای پاسخ (Sparkline)
            </div>
            <SparklineChart points={sparklinePoints} avgMs={stats.avgMs} />
          </div>
        </section>

        {/* Compact Network Summary Card on Home */}
        <section className="rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5">
              {networkInfo?.connected ? (
                <Wifi className="h-5 w-5" style={{ color: 'var(--accent-500)' }} aria-hidden="true" />
              ) : (
                <WifiOff className="h-5 w-5 text-rose-500" aria-hidden="true" />
              )}
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                خلاصه وضعیت شبکه
              </h2>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onRefreshNetwork}
                aria-label="بروزرسانی اطلاعات شبکه"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenNetworkTab}
                className="min-h-[40px] px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                style={{ color: 'var(--accent-500)' }}
              >
                جزئیات کامل
              </button>
            </div>
          </div>

          {networkInfo ? (
            <dl className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">وضعیت و نوع</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                  {networkInfo.connectionState} · {networkInfo.networkType}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">آدرس IPv4</dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-800 dark:text-slate-200 truncate" dir="ltr">
                  {networkInfo.ipv4}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">سرور DNS</dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-800 dark:text-slate-200 truncate" dir="ltr">
                  {networkInfo.dnsServers[0] ?? 'نامشخص'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">تأخیر اینترنت</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {formatMsShort(networkInfo.internetLatencyMs)}
                </dd>
              </div>
            </dl>
          ) : (
            <div className="space-y-2">
              <div className="h-4 w-3/4 rounded pingo-shimmer" />
              <div className="h-4 w-1/2 rounded pingo-shimmer" />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
