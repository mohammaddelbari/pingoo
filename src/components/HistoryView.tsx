import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  Clock,
  Play,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { PingSession } from '../types/pingo';
import {
  formatJalaliDateTime,
  formatJalaliShortDate,
  formatMsShort,
  formatPercentPersian,
  getLatencyTier,
  toPersianDigits,
} from '../utils/persian';
import { HostComparisonChart, SparklineChart } from './SparklineChart';

interface HistoryViewProps {
  sessions: PingSession[];
  selectedSessionId: string | null;
  onSelectSession: (id: string | null) => void;
  onDeleteSession: (id: string) => void;
  onClearAllHistory: () => void;
  onReRunHost: (host: string) => void;
  onRunQuickBaseline: () => void;
}

type StatusFilter = 'all' | 'success' | 'partial' | 'failed';
type DateFilter = 'all' | 'today' | 'week' | 'month';

export const HistoryView: React.FC<HistoryViewProps> = ({
  sessions,
  selectedSessionId,
  onSelectSession,
  onDeleteSession,
  onClearAllHistory,
  onReRunHost,
  onRunQuickBaseline,
}) => {
  const [subTab, setSubTab] = useState<'history' | 'hosts'>('history');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  // Host stats states
  const uniqueHosts = useMemo(() => {
    const map = new Map<string, PingSession[]>();
    for (const s of sessions) {
      const key = s.host.toLowerCase();
      const arr = map.get(key) ?? [];
      arr.push(s);
      map.set(key, arr);
    }
    return Array.from(map.entries()).map(([host, items]) => {
      const sortedAsc = [...items].sort((a, b) => a.startedAt - b.startedAt);
      const validAvgs = sortedAsc
        .map((x) => x.stats.avgMs)
        .filter((v): v is number => v !== null);
      const allMins = sortedAsc
        .map((x) => x.stats.minMs)
        .filter((v): v is number => v !== null);
      const allMaxs = sortedAsc
        .map((x) => x.stats.maxMs)
        .filter((v): v is number => v !== null);
      const totalSent = sortedAsc.reduce((a, b) => a + b.stats.sent, 0);
      const totalRecv = sortedAsc.reduce((a, b) => a + b.stats.received, 0);

      return {
        host,
        count: items.length,
        overallAvg:
          validAvgs.length > 0
            ? Number((validAvgs.reduce((a, b) => a + b, 0) / validAvgs.length).toFixed(1))
            : null,
        bestMs: allMins.length > 0 ? Math.min(...allMins) : null,
        worstMs: allMaxs.length > 0 ? Math.max(...allMaxs) : null,
        successRate: totalSent > 0 ? Number(((totalRecv / totalSent) * 100).toFixed(1)) : 0,
        trendPoints: sortedAsc
          .filter((x) => x.stats.avgMs !== null)
          .map((x) => ({
            label: formatJalaliShortDate(x.startedAt),
            value: x.stats.avgMs as number,
          })),
      };
    });
  }, [sessions]);

  const [primaryHost, setPrimaryHost] = useState<string>('');
  const [compareHost, setCompareHost] = useState<string>('');

  const activeHostA = useMemo(() => {
    if (uniqueHosts.length === 0) return null;
    return uniqueHosts.find((h) => h.host === primaryHost) ?? uniqueHosts[0];
  }, [uniqueHosts, primaryHost]);

  const activeHostB = useMemo(() => {
    if (!compareHost || compareHost === activeHostA?.host) return null;
    return uniqueHosts.find((h) => h.host === compareHost) ?? null;
  }, [uniqueHosts, compareHost, activeHostA]);

  const filteredSessions = useMemo(() => {
    const now = Date.now();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    return sessions.filter((s) => {
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const matchHost = s.host.toLowerCase().includes(q);
        const matchIp = (s.resolvedIp ?? '').toLowerCase().includes(q);
        if (!matchHost && !matchIp) return false;
      }

      if (statusFilter === 'success' && s.stats.lossPercent > 0) return false;
      if (statusFilter === 'partial' && (s.stats.lossPercent === 0 || s.stats.received === 0))
        return false;
      if (statusFilter === 'failed' && s.stats.received > 0) return false;

      if (dateFilter === 'today' && s.startedAt < startOfToday.getTime()) return false;
      if (dateFilter === 'week' && now - s.startedAt > 7 * 86_400_000) return false;
      if (dateFilter === 'month' && now - s.startedAt > 30 * 86_400_000) return false;

      return true;
    });
  }, [sessions, query, statusFilter, dateFilter]);

  const selectedSession = useMemo(
    () => sessions.find((s) => s.id === selectedSessionId) ?? null,
    [sessions, selectedSessionId]
  );

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200/80 dark:border-slate-800 p-1.5 self-start">
          <button
            type="button"
            onClick={() => setSubTab('history')}
            className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'history'
                ? 'text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
            style={subTab === 'history' ? { backgroundColor: 'var(--accent-500)' } : undefined}
          >
            <Clock className="h-4 w-4" aria-hidden="true" />
            <span>تاریخچه ({toPersianDigits(sessions.length)})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('hosts')}
            className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'hosts'
                ? 'text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
            style={subTab === 'hosts' ? { backgroundColor: 'var(--accent-500)' } : undefined}
          >
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            <span>آمار میزبان ({toPersianDigits(uniqueHosts.length)})</span>
          </button>
        </div>

        {subTab === 'history' && sessions.length > 0 && (
          <div className="relative">
            {!confirmClearOpen ? (
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                className="min-h-[42px] px-4 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>پاک کردن کل تاریخچه</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3 py-1.5 text-xs">
                <span className="text-rose-800 dark:text-rose-200 font-medium">
                  کل تاریخچه حذف شود؟
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAllHistory();
                    setConfirmClearOpen(false);
                  }}
                  className="min-h-[34px] px-3 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer"
                >
                  بله، حذف کن
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(false)}
                  className="min-h-[34px] px-2.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800 cursor-pointer"
                >
                  انصراف
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Empty State */}
      {sessions.length === 0 ? (
        <section className="rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200/80 dark:border-slate-800 p-10 text-center">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            تاریخچه Ping هنوز خالی است
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            پس از اجرای هر تست Ping، نتایج به‌صورت خودکار همراه با تاریخ و ساعت شمسی، میانگین پاسخ و نوسان ذخیره می‌شوند.
          </p>
          <button
            type="button"
            onClick={onRunQuickBaseline}
            className="mt-5 min-h-[46px] px-6 rounded-xl text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-95"
            style={{ backgroundColor: 'var(--accent-500)' }}
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>اجرای اولین Ping (8.8.8.8)</span>
          </button>
        </section>
      ) : subTab === 'history' ? (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجو بر اساس آدرس دامنه یا IP..."
                className="w-full min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#0D1519] border border-slate-200 dark:border-slate-700/80 pr-10 pl-4 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[var(--accent-500)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#0D1519] p-1">
                {(
                  [
                    ['all', 'همه'],
                    ['success', 'موفق'],
                    ['partial', 'ناقص'],
                    ['failed', 'ناموفق'],
                  ] as Array<[StatusFilter, string]>
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setStatusFilter(val)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      statusFilter === val
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#0D1519] p-1">
                {(
                  [
                    ['all', 'کل زمان‌ها'],
                    ['today', 'امروز'],
                    ['week', '۷ روز'],
                    ['month', '۳۰ روز'],
                  ] as Array<[DateFilter, string]>
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDateFilter(val)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      dateFilter === val
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* History List */}
          <div className="rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {filteredSessions.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                موردی با فیلترهای انتخاب‌شده یافت نشد.
              </div>
            ) : (
              filteredSessions.map((session) => {
                const tier = getLatencyTier(session.stats.avgMs, session.stats.received > 0);
                const avgColor =
                  tier.tier === 'fast'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : tier.tier === 'medium'
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-rose-700 dark:text-rose-400';

                return (
                  <div
                    key={session.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectSession(session.id)}
                      className="flex-1 text-right min-w-0 cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span
                          className="font-mono text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100"
                          dir="ltr"
                        >
                          {session.host}
                        </span>
                        {session.resolvedIp && session.resolvedIp !== session.host && (
                          <span
                            className="font-mono text-xs text-slate-400 dark:text-slate-500"
                            dir="ltr"
                          >
                            ({session.resolvedIp})
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        <span>{formatJalaliDateTime(session.startedAt)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {toPersianDigits(session.stats.received)} موفق /{' '}
                          {toPersianDigits(session.stats.lost)} ناموفق
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>اتلاف: {formatPercentPersian(session.stats.lossPercent)}</span>
                      </div>
                    </button>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <div className="text-left tabular-nums">
                        <div className={`text-sm sm:text-base font-bold ${avgColor}`}>
                          {session.stats.avgMs !== null
                            ? formatMsShort(session.stats.avgMs)
                            : 'تایم‌اوت'}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          Jitter: {formatMsShort(session.stats.jitterMs)}
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onReRunHost(session.host)}
                          aria-label={`اجرای مجدد Ping به ${session.host}`}
                          className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-slate-500 hover:text-[var(--accent-500)] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Play className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSession(session.id)}
                          aria-label={`حذف رکورد ${session.host}`}
                          className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* Host Statistics & Comparison Tab */
        <div className="space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  روند میانگین زمان پاسخ و مقایسه میزبان‌ها
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  میزبان اصلی را انتخاب کنید و در صورت تمایل با یک میزبان دیگر مقایسه نمایید.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <label htmlFor="host-a-select" className="block text-[11px] text-slate-500 mb-1">
                    میزبان اول
                  </label>
                  <select
                    id="host-a-select"
                    dir="ltr"
                    value={activeHostA?.host ?? ''}
                    onChange={(e) => setPrimaryHost(e.target.value)}
                    className="min-h-[42px] rounded-xl bg-slate-50 dark:bg-[#0D1519] border border-slate-200 dark:border-slate-700 px-3 text-xs sm:text-sm font-mono text-slate-900 dark:text-slate-100"
                  >
                    {uniqueHosts.map((h) => (
                      <option key={h.host} value={h.host}>
                        {h.host}
                      </option>
                    ))}
                  </select>
                </div>

                <ArrowLeftRight className="h-4 w-4 text-slate-400 mt-4 hidden sm:block" aria-hidden="true" />

                <div>
                  <label htmlFor="host-b-select" className="block text-[11px] text-slate-500 mb-1">
                    مقایسه با میزبان دوم
                  </label>
                  <select
                    id="host-b-select"
                    dir="ltr"
                    value={compareHost}
                    onChange={(e) => setCompareHost(e.target.value)}
                    className="min-h-[42px] rounded-xl bg-slate-50 dark:bg-[#0D1519] border border-slate-200 dark:border-slate-700 px-3 text-xs sm:text-sm font-mono text-slate-900 dark:text-slate-100"
                  >
                    <option value="">بدون مقایسه</option>
                    {uniqueHosts
                      .filter((h) => h.host !== activeHostA?.host)
                      .map((h) => (
                        <option key={h.host} value={h.host}>
                          {h.host}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            </div>

            {activeHostA && (
              <HostComparisonChart
                seriesA={{
                  host: activeHostA.host,
                  color: '#00BFA5',
                  points: activeHostA.trendPoints,
                }}
                seriesB={
                  activeHostB
                    ? {
                        host: activeHostB.host,
                        color: '#F59E0B',
                        points: activeHostB.trendPoints,
                      }
                    : null
                }
              />
            )}
          </div>

          {/* Aggregate Stats Table / Comparison */}
          <div className="rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                آمار تجمعی همه میزبان‌ها
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-sm tabular-nums">
                <thead className="bg-slate-50 dark:bg-[#0E161B] text-xs font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-4">میزبان</th>
                    <th className="py-3 px-4">تعداد تست</th>
                    <th className="py-3 px-4">میانگین کلی</th>
                    <th className="py-3 px-4">بهترین</th>
                    <th className="py-3 px-4">بدترین</th>
                    <th className="py-3 px-4">نرخ موفقیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {uniqueHosts.map((h) => (
                    <tr
                      key={h.host}
                      onClick={() => setPrimaryHost(h.host)}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-900 dark:text-slate-100" dir="ltr">
                        {h.host}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                        {toPersianDigits(h.count)}
                      </td>
                      <td className="py-3.5 px-4 font-bold" style={{ color: 'var(--accent-500)' }}>
                        {formatMsShort(h.overallAvg)}
                      </td>
                      <td className="py-3.5 px-4 text-emerald-700 dark:text-emerald-400">
                        {formatMsShort(h.bestMs)}
                      </td>
                      <td className="py-3.5 px-4 text-amber-700 dark:text-amber-400">
                        {formatMsShort(h.worstMs)}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-800 dark:text-slate-200">
                        {formatPercentPersian(h.successRate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Session Detail Modal */}
      {selectedSession && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="session-detail-title"
          onClick={() => onSelectSession(null)}
        >
          <div
            className="w-full sm:max-w-2xl max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="session-detail-title"
                  className="text-lg font-bold text-slate-900 dark:text-slate-100 font-mono"
                  dir="ltr"
                >
                  {selectedSession.host}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {formatJalaliDateTime(selectedSession.startedAt)}
                  {selectedSession.resolvedIp ? ` · IP: ${selectedSession.resolvedIp}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectSession(null)}
                aria-label="بستن جزئیات"
                className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-y border-slate-100 dark:border-slate-800 tabular-nums">
              <div>
                <div className="text-xs text-slate-500">میانگین</div>
                <div className="mt-1 text-base font-bold" style={{ color: 'var(--accent-500)' }}>
                  {formatMsShort(selectedSession.stats.avgMs)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">کمترین / بیشترین</div>
                <div className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {formatMsShort(selectedSession.stats.minMs)} /{' '}
                  {formatMsShort(selectedSession.stats.maxMs)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">اتلاف بسته</div>
                <div className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {formatPercentPersian(selectedSession.stats.lossPercent)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Jitter</div>
                <div className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {formatMsShort(selectedSession.stats.jitterMs)}
                </div>
              </div>
            </div>

            <SparklineChart
              points={selectedSession.packets.map((p) => ({
                label: `بسته ${toPersianDigits(p.sequence)}`,
                value: p.success ? p.rttMs : null,
              }))}
              avgMs={selectedSession.stats.avgMs}
              height={120}
            />

            <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
              <table className="w-full text-right text-xs sm:text-sm tabular-nums">
                <thead className="bg-slate-50 dark:bg-[#0E161B] text-slate-500">
                  <tr>
                    <th className="py-2 px-3">بسته</th>
                    <th className="py-2 px-3">زمان پاسخ</th>
                    <th className="py-2 px-3">TTL</th>
                    <th className="py-2 px-3">وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {selectedSession.packets.map((pkt) => {
                    const tier = getLatencyTier(pkt.rttMs, pkt.success);
                    return (
                      <tr key={pkt.sequence}>
                        <td className="py-2 px-3 font-medium">#{toPersianDigits(pkt.sequence)}</td>
                        <td className="py-2 px-3 font-semibold">
                          {pkt.success ? formatMsShort(pkt.rttMs) : '—'}
                        </td>
                        <td className="py-2 px-3">
                          {pkt.ttl !== null ? toPersianDigits(pkt.ttl) : '—'}
                        </td>
                        <td className="py-2 px-3">
                          {pkt.success ? `موفق (${tier.label})` : 'ناموفق'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  onReRunHost(selectedSession.host);
                  onSelectSession(null);
                }}
                className="min-h-[44px] px-5 rounded-xl text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-500)' }}
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>اجرای مجدد</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
