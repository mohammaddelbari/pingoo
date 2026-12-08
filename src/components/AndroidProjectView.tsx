import React, { useMemo, useState } from 'react';
import JSZip from 'jszip';
import { Check, Copy, Download, FileCode2, FolderOpen, Search } from 'lucide-react';
import { ANDROID_CORE_FILES, AndroidSourceFile } from '../data/androidProjectCore';
import { ANDROID_UI_FILES } from '../data/androidProjectUi';
import { toPersianDigits } from '../utils/persian';

const ALL_FILES: AndroidSourceFile[] = [...ANDROID_CORE_FILES, ...ANDROID_UI_FILES];

export const AndroidProjectView: React.FC = () => {
  const [selectedPath, setSelectedPath] = useState<string>(ALL_FILES[0].path);
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const filteredFiles = useMemo(() => {
    if (!search.trim()) return ALL_FILES;
    const q = search.trim().toLowerCase();
    return ALL_FILES.filter(
      (f) =>
        f.path.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [search]);

  const groupedFiles = useMemo(() => {
    const groups = new Map<string, AndroidSourceFile[]>();
    for (const file of filteredFiles) {
      const list = groups.get(file.category) ?? [];
      list.push(file);
      groups.set(file.category, list);
    }
    return Array.from(groups.entries());
  }, [filteredFiles]);

  const activeFile = useMemo(
    () => ALL_FILES.find((f) => f.path === selectedPath) ?? ALL_FILES[0],
    [selectedPath]
  );

  const handleCopyFile = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be blocked in restricted iframes
    }
  };

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      const zip = new JSZip();
      const root = zip.folder('Pingo-Android');
      if (root) {
        for (const file of ALL_FILES) {
          root.file(file.path, file.content);
        }
        // Create placeholder font directory README reminder
        root.file(
          'app/src/main/res/font/README_FONTS.txt',
          'فایل‌های فونت وزیرمتن (OFL) را از https://github.com/rastikerdar/vazirmatn/releases دانلود و در این پوشه کپی کنید:\nvazirmatn_regular.ttf\nvazirmatn_medium.ttf\nvazirmatn_bold.ttf\n'
        );
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'Pingo-Android-Kotlin.zip';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  const lines = useMemo(() => activeFile.content.split('\n'), [activeFile]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
            سورس کامل پروژه اندروید بومی Pingo (Kotlin + Jetpack Compose)
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            شامل {toPersianDigits(ALL_FILES.length)} فایل کامل آماده بیلد در Android Studio با معماری MVVM + Clean Architecture، دیتابیس Room، DataStore، Foreground Service، کانال‌های اعلان، فایل strings.xml فارسی و راهنمای فونت وزیرمتن.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={downloading}
          className="min-h-[48px] px-5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2.5 shadow-xs hover:opacity-95 transition-opacity disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
          style={{
            backgroundImage: 'linear-gradient(135deg, var(--accent-500) 0%, var(--accent-700) 100%)',
          }}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{downloading ? 'در حال آماده‌سازی ZIP...' : 'دانلود کامل پروژه (ZIP)'}</span>
        </button>
      </section>

      {/* Master-Detail Code Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* File Tree Sidebar */}
        <aside className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200/80 dark:border-slate-800 p-4 space-y-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجوی فایل کاتلین یا Gradle..."
              className="w-full min-h-[42px] rounded-xl bg-slate-50 dark:bg-[#0D1519] border border-slate-200 dark:border-slate-700/80 pr-9 pl-3 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[var(--accent-500)]"
            />
          </div>

          <div className="max-h-[560px] overflow-y-auto space-y-4 pl-1">
            {groupedFiles.map(([category, files]) => (
              <div key={category} className="space-y-1">
                <div className="flex items-center gap-1.5 px-2 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{category}</span>
                </div>
                <div className="space-y-0.5">
                  {files.map((file) => {
                    const isSelected = file.path === activeFile.path;
                    const shortName = file.path.split('/').pop() ?? file.path;
                    return (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => setSelectedPath(file.path)}
                        className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-right flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--accent-soft)] text-slate-900 dark:text-white font-semibold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileCode2
                            className="h-4 w-4 shrink-0"
                            style={{ color: isSelected ? 'var(--accent-500)' : undefined }}
                            aria-hidden="true"
                          />
                          <span className="font-mono text-xs truncate" dir="ltr">
                            {shortName}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Active File Viewer */}
        <section className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#131C22] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div
                className="font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate"
                dir="ltr"
              >
                {activeFile.path}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {activeFile.description} · {toPersianDigits(lines.length)} خط
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyFile}
              className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                  <span>کپی شد</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>کپی کد</span>
                </>
              )}
            </button>
          </div>

          <div
            className="bg-[#0B1215] text-slate-100 overflow-x-auto max-h-[600px] overflow-y-auto p-4 sm:p-5 text-xs leading-6 font-mono"
            dir="ltr"
          >
            <table className="w-full border-collapse">
              <tbody>
                {lines.map((line, idx) => (
                  <tr key={idx} className="hover:bg-white/5">
                    <td className="select-none pr-4 text-right text-slate-500 w-10 align-top tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="whitespace-pre text-slate-100">{line || ' '}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
