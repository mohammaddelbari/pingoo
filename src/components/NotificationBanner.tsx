import React from 'react';
import { Activity, AlertTriangle, CheckCircle2, Square, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PingoNotificationItem } from '../types/pingo';
import { formatMsPersian, toPersianDigits } from '../utils/persian';

interface NotificationBannerProps {
  ongoingPing: {
    active: boolean;
    host: string;
    avgMs: number | null;
    sent: number;
    total: number;
  } | null;
  notifications: PingoNotificationItem[];
  onStopPing: () => void;
  onDismissNotification: (id: string) => void;
  onOpenSession: (sessionId?: string) => void;
}

export const NotificationBanner: React.FC<NotificationBannerProps> = ({
  ongoingPing,
  notifications,
  onStopPing,
  onDismissNotification,
  onOpenSession,
}) => {
  const hasAnything = Boolean(ongoingPing?.active) || notifications.length > 0;
  if (!hasAnything) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-5 left-4 right-4 md:left-6 md:right-auto md:w-[400px] z-50 flex flex-col gap-2.5 pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout">
        {ongoingPing?.active && (
          <motion.div
            key="ongoing-notification"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto rounded-2xl bg-white/95 dark:bg-[#131C22]/95 backdrop-blur-md border border-slate-200 dark:border-slate-700/80 shadow-lg p-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: 'var(--accent-500)' }}
                >
                  <Activity className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                    <span>Pingo در حال اجراست</span>
                    <span
                      className="inline-block h-2 w-2 rounded-full animate-pulse"
                      style={{ backgroundColor: 'var(--accent-500)' }}
                      aria-label="در حال ارسال بسته"
                    />
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 truncate tabular-nums">
                    Ping به{' '}
                    <span className="font-mono font-medium" dir="ltr">
                      {ongoingPing.host}
                    </span>{' '}
                    — میانگین: {formatMsPersian(ongoingPing.avgMs)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    بسته {toPersianDigits(ongoingPing.sent)} از {toPersianDigits(ongoingPing.total)} · اعلان نوار وضعیت
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onStopPing}
                aria-label="توقف اجرای Ping از اعلان"
                className="min-h-[40px] px-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-500/25 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>توقف</span>
              </button>
            </div>
          </motion.div>
        )}

        {notifications.slice(0, 2).map((item) => {
          const isWarn = item.kind === 'warning';
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto rounded-2xl bg-white/95 dark:bg-[#131C22]/95 backdrop-blur-md border border-slate-200 dark:border-slate-700/80 shadow-lg p-3.5"
            >
              <div className="flex items-start justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (item.sessionId) onOpenSession(item.sessionId);
                    onDismissNotification(item.id);
                  }}
                  className="flex items-start gap-3 text-right min-w-0 flex-1 cursor-pointer"
                >
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isWarn
                        ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {isWarn ? (
                      <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed tabular-nums">
                      {item.body}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDismissNotification(item.id)}
                  aria-label="بستن اعلان"
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
