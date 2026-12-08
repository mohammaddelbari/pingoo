import React, { useState } from 'react';
import { formatMsShort, toPersianDigits } from '../utils/persian';

interface SparklinePoint {
  label: string;
  value: number | null;
}

interface SparklineChartProps {
  points: SparklinePoint[];
  avgMs: number | null;
  height?: number;
  emptyText?: string;
}

export const SparklineChart: React.FC<SparklineChartProps> = ({
  points,
  avgMs,
  height = 132,
  emptyText = 'پس از دریافت اولین پاسخ، نمودار زنده نمایش داده می‌شود.',
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const validValues = points
    .map((p) => p.value)
    .filter((v): v is number => v !== null && Number.isFinite(v));

  if (validValues.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 px-4 text-center"
        style={{ height }}
      >
        {emptyText}
      </div>
    );
  }

  const width = 460;
  const padX = 18;
  const padY = 18;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const maxVal = Math.max(...validValues, 10) * 1.15;
  const minVal = Math.max(0, Math.min(...validValues) * 0.85);
  const range = Math.max(maxVal - minVal, 5);

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? padX + plotW / 2
        : padX + (idx / (points.length - 1)) * plotW;
    const y =
      p.value === null
        ? null
        : padY + plotH - ((p.value - minVal) / range) * plotH;
    return { x, y, ...p, idx };
  });

  const validCoords = coords.filter((c) => c.y !== null) as Array<{
    x: number;
    y: number;
    label: string;
    value: number;
    idx: number;
  }>;

  const linePath = validCoords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    validCoords.length >= 2
      ? `${linePath} L ${validCoords[validCoords.length - 1].x.toFixed(1)} ${(padY + plotH).toFixed(1)} L ${validCoords[0].x.toFixed(1)} ${(padY + plotH).toFixed(1)} Z`
      : '';

  const avgY =
    avgMs !== null ? padY + plotH - ((avgMs - minVal) / range) * plotH : null;

  const activePoint =
    hoveredIndex !== null && coords[hoveredIndex] ? coords[hoveredIndex] : null;

  return (
    <div className="relative w-full select-none" dir="ltr">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        style={{ height }}
        role="img"
        aria-label="نمودار روند زمان پاسخ بسته‌های Ping"
      >
        <defs>
          <linearGradient id="pingoSparkGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent-500)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent-500)" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Subtle horizontal baseline grid */}
        <line
          x1={padX}
          y1={padY}
          x2={width - padX}
          y2={padY}
          stroke="currentColor"
          className="text-slate-200/70 dark:text-slate-800/80"
          strokeWidth="1"
        />
        <line
          x1={padX}
          y1={padY + plotH}
          x2={width - padX}
          y2={padY + plotH}
          stroke="currentColor"
          className="text-slate-200/70 dark:text-slate-800/80"
          strokeWidth="1"
        />

        {/* Average reference line */}
        {avgY !== null && Number.isFinite(avgY) && (
          <line
            x1={padX}
            y1={avgY}
            x2={width - padX}
            y2={avgY}
            stroke="var(--accent-500)"
            strokeOpacity="0.45"
            strokeDasharray="4 4"
            strokeWidth="1.2"
          />
        )}

        {/* Area gradient */}
        {areaPath && <path d={areaPath} fill="url(#pingoSparkGrad)" />}

        {/* Main line */}
        {validCoords.length >= 2 && (
          <path
            d={linePath}
            fill="none"
            stroke="var(--accent-500)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Data points (including missed packets marked on bottom axis) */}
        {coords.map((c) => {
          const isHovered = hoveredIndex === c.idx;
          if (c.y === null) {
            return (
              <g
                key={c.idx}
                onMouseEnter={() => setHoveredIndex(c.idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={c.x}
                  cy={padY + plotH}
                  r={isHovered ? 5 : 3.5}
                  className="fill-rose-500"
                />
              </g>
            );
          }

          return (
            <g
              key={c.idx}
              onMouseEnter={() => setHoveredIndex(c.idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="cursor-pointer"
            >
              <circle cx={c.x} cy={c.y} r="10" fill="transparent" />
              <circle
                cx={c.x}
                cy={c.y}
                r={isHovered ? 5.5 : validCoords.length <= 16 ? 3.5 : 2.2}
                fill="var(--accent-500)"
                stroke="#ffffff"
                strokeWidth={isHovered ? 2 : 1.2}
                className="dark:stroke-[#111A1F] transition-all"
              />
            </g>
          );
        })}
      </svg>

      {/* Bottom axis summary */}
      <div
        className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums"
        dir="rtl"
      >
        <span>
          {activePoint
            ? `${activePoint.label}: ${activePoint.value !== null ? formatMsShort(activePoint.value) : 'تایم‌اوت'}`
            : `تعداد نقاط: ${toPersianDigits(points.length)}`}
        </span>
        {avgMs !== null && (
          <span>خط چین: میانگین ({formatMsShort(avgMs)})</span>
        )}
      </div>
    </div>
  );
};

interface CompareSeries {
  host: string;
  color: string;
  points: Array<{ label: string; value: number }>;
}

export const HostComparisonChart: React.FC<{
  seriesA: CompareSeries;
  seriesB?: CompareSeries | null;
  height?: number;
}> = ({ seriesA, seriesB, height = 210 }) => {
  const allValues = [
    ...seriesA.points.map((p) => p.value),
    ...(seriesB ? seriesB.points.map((p) => p.value) : []),
  ];

  if (allValues.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400"
        style={{ height }}
      >
        داده کافی برای ترسیم نمودار روند موجود نیست.
      </div>
    );
  }

  const width = 620;
  const padL = 44;
  const padR = 18;
  const padT = 18;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxVal = Math.max(...allValues, 15) * 1.15;
  const minVal = Math.max(0, Math.min(...allValues) * 0.8);
  const range = Math.max(maxVal - minVal, 5);

  const buildPath = (pts: Array<{ value: number }>) => {
    if (pts.length === 0) return '';
    return pts
      .map((p, i) => {
        const x =
          pts.length === 1
            ? padL + plotW / 2
            : padL + (i / (pts.length - 1)) * plotW;
        const y = padT + plotH - ((p.value - minVal) / range) * plotH;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  };

  const getDots = (pts: Array<{ value: number; label: string }>) =>
    pts.map((p, i) => ({
      x:
        pts.length === 1
          ? padL + plotW / 2
          : padL + (i / (pts.length - 1)) * plotW,
      y: padT + plotH - ((p.value - minVal) / range) * plotH,
      value: p.value,
      label: p.label,
    }));

  const ticks = [maxVal, (maxVal + minVal) / 2, minVal];

  return (
    <div className="w-full" dir="ltr">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        style={{ height }}
        role="img"
        aria-label="نمودار روند میانگین زمان پاسخ میزبان‌ها"
      >
        {ticks.map((t, i) => {
          const y = padT + (i / 2) * plotH;
          return (
            <g key={i}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[10px] font-mono"
              >
                {Math.round(t)}
              </text>
            </g>
          );
        })}

        {/* Series A */}
        {seriesA.points.length >= 2 && (
          <path
            d={buildPath(seriesA.points)}
            fill="none"
            stroke={seriesA.color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {getDots(seriesA.points).map((d, i) => (
          <circle
            key={`a-${i}`}
            cx={d.x}
            cy={d.y}
            r="4"
            fill={seriesA.color}
            stroke="#ffffff"
            strokeWidth="1.5"
            className="dark:stroke-[#111A1F]"
          >
            <title>{`${seriesA.host} (${d.label}): ${d.value} ms`}</title>
          </circle>
        ))}

        {/* Series B */}
        {seriesB && seriesB.points.length >= 2 && (
          <path
            d={buildPath(seriesB.points)}
            fill="none"
            stroke={seriesB.color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="6 3"
          />
        )}
        {seriesB &&
          getDots(seriesB.points).map((d, i) => (
            <circle
              key={`b-${i}`}
              cx={d.x}
              cy={d.y}
              r="4"
              fill={seriesB.color}
              stroke="#ffffff"
              strokeWidth="1.5"
              className="dark:stroke-[#111A1F]"
            >
              <title>{`${seriesB.host} (${d.label}): ${d.value} ms`}</title>
            </circle>
          ))}
      </svg>

      <div
        className="mt-2 flex flex-wrap items-center gap-5 text-xs text-slate-600 dark:text-slate-300"
        dir="rtl"
      >
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-5 rounded-full"
            style={{ backgroundColor: seriesA.color }}
          />
          <span className="font-mono" dir="ltr">
            {seriesA.host}
          </span>
        </div>
        {seriesB && (
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-5 rounded-full"
              style={{ backgroundColor: seriesB.color }}
            />
            <span className="font-mono" dir="ltr">
              {seriesB.host}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
