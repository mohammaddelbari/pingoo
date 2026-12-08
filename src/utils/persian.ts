import { PingPacketResult, PingStats } from '../types/pingo';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

/**
 * تبدیل تمام ارقام انگلیسی به ارقام فارسی (۰۱۲۳۴۵۶۷۸۹)
 */
export function toPersianDigits(input: string | number | null | undefined): string {
  if (input === null || input === undefined) return '—';
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function formatMsPersian(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || Number.isNaN(ms)) return '—';
  const rounded = ms < 10 ? ms.toFixed(1) : Math.round(ms).toString();
  return `${toPersianDigits(rounded)} میلی‌ثانیه`;
}

export function formatMsShort(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || Number.isNaN(ms)) return '—';
  const rounded = ms < 10 ? ms.toFixed(1) : ms.toFixed(1).replace(/\.0$/, '');
  return `${toPersianDigits(rounded)} ms`;
}

export function formatPercentPersian(val: number): string {
  const rounded = Number.isInteger(val) ? val.toString() : val.toFixed(1);
  return `${toPersianDigits(rounded)}٪`;
}

/**
 * قالب‌بندی تاریخ و ساعت به تقویم شمسی (جلالی) با ارقام فارسی
 */
export function formatJalaliDateTime(timestamp: number): string {
  try {
    const date = new Date(timestamp);
    const datePart = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
    const timePart = new Intl.DateTimeFormat('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
    return `${datePart} · ${timePart}`;
  } catch {
    return toPersianDigits(new Date(timestamp).toLocaleString('fa-IR'));
  }
}

export function formatJalaliShortDate(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(timestamp));
  } catch {
    return toPersianDigits(new Date(timestamp).toLocaleDateString('fa-IR'));
  }
}

const IPV4_REGEX =
  /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

const IPV6_REGEX =
  /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;

const DOMAIN_REGEX =
  /^(?=.{1,253}$)(?!-)[a-zA-Z0-9-]{1,63}(?<!-)(\.(?!-)[a-zA-Z0-9-]{1,63}(?<!-))+$/;

export interface HostValidationResult {
  valid: boolean;
  cleaned: string;
  type: 'ipv4' | 'ipv6' | 'domain' | 'invalid';
  errorMessage?: string;
}

/**
 * اعتبارسنجی آدرس IPv4، IPv6 یا نام دامنه
 */
export function validateHost(raw: string): HostValidationResult {
  let cleaned = raw.trim().toLowerCase();
  cleaned = cleaned.replace(/^https?:\/\//i, '').split('/')[0].trim();
  if (cleaned.startsWith('[') && cleaned.endsWith(']')) {
    cleaned = cleaned.slice(1, -1);
  }

  if (!cleaned) {
    return {
      valid: false,
      cleaned: '',
      type: 'invalid',
      errorMessage: 'لطفاً یک آدرس IP یا نام دامنه وارد کنید.',
    };
  }

  if (/\s/.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      type: 'invalid',
      errorMessage: 'آدرس میزبان نباید شامل فاصله باشد.',
    };
  }

  if (IPV4_REGEX.test(cleaned)) {
    return { valid: true, cleaned, type: 'ipv4' };
  }

  if (IPV6_REGEX.test(cleaned)) {
    return { valid: true, cleaned, type: 'ipv6' };
  }

  if (DOMAIN_REGEX.test(cleaned)) {
    return { valid: true, cleaned, type: 'domain' };
  }

  return {
    valid: false,
    cleaned,
    type: 'invalid',
    errorMessage: 'فرمت آدرس IP یا دامنه صحیح نیست (مثال: 8.8.8.8 یا google.com).',
  };
}

/**
 * محاسبه آمار دقیق بسته‌ها (میانگین، کمترین، بیشترین، درصد اتلاف و Jitter)
 */
export function computePingStats(packets: PingPacketResult[]): PingStats {
  const sent = packets.length;
  const successful = packets.filter((p) => p.success && p.rttMs !== null);
  const received = successful.length;
  const lost = sent - received;
  const lossPercent = sent > 0 ? Number(((lost / sent) * 100).toFixed(1)) : 0;

  if (received === 0) {
    return {
      sent,
      received: 0,
      lost,
      lossPercent,
      minMs: null,
      maxMs: null,
      avgMs: null,
      jitterMs: null,
    };
  }

  const rtts = successful.map((p) => p.rttMs as number);
  const minMs = Number(Math.min(...rtts).toFixed(1));
  const maxMs = Number(Math.max(...rtts).toFixed(1));
  const avgMs = Number((rtts.reduce((acc, v) => acc + v, 0) / rtts.length).toFixed(1));

  let jitterMs: number | null = 0;
  if (rtts.length >= 2) {
    let diffSum = 0;
    for (let i = 1; i < rtts.length; i++) {
      diffSum += Math.abs(rtts[i] - rtts[i - 1]);
    }
    jitterMs = Number((diffSum / (rtts.length - 1)).toFixed(1));
  }

  return {
    sent,
    received,
    lost,
    lossPercent,
    minMs,
    maxMs,
    avgMs,
    jitterMs,
  };
}

/**
 * دسته‌بندی کیفیت تاخیر با رنگ + برچسب فارسی صریح (دسترسی‌پذیر برای کوررنگی)
 */
export function getLatencyTier(rttMs: number | null, success: boolean): {
  label: string;
  tier: 'fast' | 'medium' | 'slow' | 'fail';
} {
  if (!success || rttMs === null) {
    return { label: 'ناموفق', tier: 'fail' };
  }
  if (rttMs < 60) {
    return { label: 'سریع', tier: 'fast' };
  }
  if (rttMs <= 150) {
    return { label: 'متوسط', tier: 'medium' };
  }
  return { label: 'کند', tier: 'slow' };
}
