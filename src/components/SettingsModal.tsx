import React from 'react';
import { Bell, Monitor, Moon, Palette, Sun, X } from 'lucide-react';
import { AppSettings, DynamicPalette, ThemeMode } from '../types/pingo';

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
  onClose: () => void;
}

const PALETTES: Array<{ id: DynamicPalette; label: string; color: string }> = [
  { id: 'teal', label: 'فیروزه‌ای Pingo', color: '#00BFA5' },
  { id: 'ocean', label: 'آبی اقیانوسی', color: '#0284C7' },
  { id: 'emerald', label: 'سبز زمردی', color: '#059669' },
  { id: 'indigo', label: 'نیلی مدرن', color: '#4F46E5' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  onChange,
  onClose,
}) => {
  if (!open) return null;

  const handleEnableBrowserNotifications = async (checked: boolean) => {
    if (checked && typeof Notification !== 'undefined') {
      if (Notification.permission === 'default') {
        const perm = await Notification.requestPermission();
        if (perm !== 'granted') {
          onChange({ ...settings, browserNotifications: false });
          return;
        }
      } else if (Notification.permission === 'denied') {
        onChange({ ...settings, browserNotifications: false });
        return;
      }
    }
    onChange({ ...settings, browserNotifications: checked });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xl space-y-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 id="settings-modal-title" className="text-lg font-bold text-slate-900 dark:text-slate-100">
              تنظیمات Pingo
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              ظاهر Material You، تم روشن/تاریک و کانال‌های اعلان
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن تنظیمات"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Theme Mode */}
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            حالت نمایش (تم روشن و تاریک)
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['light', 'روشن', Sun],
                ['dark', 'تاریک', Moon],
                ['system', 'سیستم', Monitor],
              ] as Array<[ThemeMode, string, React.ComponentType<{ className?: string }>]>
            ).map(([mode, label, Icon]) => {
              const active = settings.theme === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChange({ ...settings, theme: mode })}
                  className={`min-h-[48px] rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    active
                      ? 'border-transparent text-white'
                      : 'border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                  style={active ? { backgroundColor: 'var(--accent-500)' } : undefined}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Color (Material You) */}
        <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <Palette className="h-4 w-4" aria-hidden="true" />
            <span>پالت رنگی پویا (Material You Dynamic Color)</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {PALETTES.map((p) => {
              const active = settings.palette === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onChange({ ...settings, palette: p.id })}
                  className={`min-h-[48px] px-3.5 rounded-xl border flex items-center gap-3 text-right transition-all cursor-pointer ${
                    active
                      ? 'border-[var(--accent-500)] bg-[var(--accent-soft)] text-slate-900 dark:text-slate-100 font-semibold'
                      : 'border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <span
                    className="h-5 w-5 rounded-full shrink-0 border border-white/60 shadow-xs"
                    style={{ backgroundColor: p.color }}
                  />
                  <span className="text-xs sm:text-sm truncate">{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Notification Channels */}
        <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <Bell className="h-4 w-4" aria-hidden="true" />
            <span>اعلان‌ها و هشدارهای شبکه</span>
          </div>

          <label className="flex items-center justify-between gap-3 min-h-[44px] cursor-pointer">
            <div>
              <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                هشدار اتلاف بالای ۵۰٪ بسته‌ها
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                نمایش هشدار فوری در صورت ناپایداری شدید مسیر
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.alertOnHighLoss}
              onChange={(e) => onChange({ ...settings, alertOnHighLoss: e.target.checked })}
              className="h-5 w-5 rounded accent-[var(--accent-500)] cursor-pointer shrink-0"
            />
          </label>

          <label className="flex items-center justify-between gap-3 min-h-[44px] cursor-pointer">
            <div>
              <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                هشدار قطع اتصال شبکه
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                اعلان خودکار هنگام قطع شدن اتصال اینترنت دستگاه
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.alertOnDisconnect}
              onChange={(e) => onChange({ ...settings, alertOnDisconnect: e.target.checked })}
              className="h-5 w-5 rounded accent-[var(--accent-500)] cursor-pointer shrink-0"
            />
          </label>

          <label className="flex items-center justify-between gap-3 min-h-[44px] cursor-pointer">
            <div>
              <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                ارسال اعلان سیستمی مرورگر
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                نمایش خلاصه پایان Ping در نوار اعلان سیستم‌عامل
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.browserNotifications}
              onChange={(e) => handleEnableBrowserNotifications(e.target.checked)}
              className="h-5 w-5 rounded accent-[var(--accent-500)] cursor-pointer shrink-0"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
