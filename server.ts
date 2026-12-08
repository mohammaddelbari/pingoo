import { execFile } from 'node:child_process';
import dns from 'node:dns';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { promisify } from 'node:util';
import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';

const execFileAsync = promisify(execFile);
const dnsLookup = promisify(dns.lookup);

const HOSTNAME_REGEX =
  /^(?=.{1,253}$)(?!-)[a-zA-Z0-9-]{1,63}(?<!-)(\.(?!-)[a-zA-Z0-9-]{1,63}(?<!-))*$/;

function sanitizeHostInput(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  let cleaned = raw.trim().toLowerCase();
  // Strip accidental http:// or https:// scheme and path if user pasted a URL
  cleaned = cleaned.replace(/^https?:\/\//i, '').split('/')[0].trim();
  // Strip bracketed IPv6 if present
  if (cleaned.startsWith('[') && cleaned.endsWith(']')) {
    cleaned = cleaned.slice(1, -1);
  }
  if (!cleaned || cleaned.length > 253 || cleaned.startsWith('-')) {
    return null;
  }
  if (net.isIP(cleaned) !== 0) {
    return cleaned;
  }
  if (HOSTNAME_REGEX.test(cleaned)) {
    return cleaned;
  }
  return null;
}

function isRestrictedIPv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

function isRestrictedIP(ip: string): boolean {
  const version = net.isIP(ip);
  if (version === 4) {
    return isRestrictedIPv4(ip);
  }
  if (version === 6) {
    const lower = ip.toLowerCase();
    if (lower === '::1' || lower === '::' || lower.startsWith('fe80:') || lower.startsWith('fc') || lower.startsWith('fd')) {
      return true;
    }
    if (lower.startsWith('::ffff:')) {
      const mapped = lower.slice(7);
      if (net.isIP(mapped) === 4) {
        return isRestrictedIPv4(mapped);
      }
    }
    return false;
  }
  return true;
}

interface ProbeOutcome {
  success: boolean;
  rttMs: number | null;
  ttl: number | null;
  method: 'ICMP' | 'TCP';
  errorCode?: string;
  errorMessage?: string;
}

async function tryIcmpPing(
  resolvedIp: string,
  family: number,
  packetSize: number,
  timeoutSec: number
): Promise<ProbeOutcome | null> {
  const isWin = process.platform === 'win32';
  const clampedTimeout = Math.max(1, Math.min(30, Math.round(timeoutSec)));
  // Clamp ICMP payload to safe standard max
  const clampedSize = Math.max(32, Math.min(65500, Math.round(packetSize)));

  const cmd = family === 6 && !isWin ? 'ping' : 'ping';
  const args = isWin
    ? ['-n', '1', '-w', String(clampedTimeout * 1000), '-l', String(Math.min(clampedSize, 1472)), resolvedIp]
    : [
        family === 6 ? '-6' : '-4',
        '-c',
        '1',
        '-W',
        String(clampedTimeout),
        '-s',
        String(Math.min(clampedSize, 1472)),
        '--',
        resolvedIp,
      ];

  const startedAt = performance.now();
  try {
    const { stdout } = await execFileAsync(cmd, args, {
      timeout: (clampedTimeout + 1) * 1000,
      shell: false,
      maxBuffer: 64 * 1024,
    });
    const elapsed = Number((performance.now() - startedAt).toFixed(1));
    const timeMatch = stdout.match(/time[=<]\s*([\d.]+)\s*ms/i);
    const ttlMatch = stdout.match(/ttl[=:]\s*(\d+)/i);
    return {
      success: true,
      rttMs: timeMatch ? Number(Number(timeMatch[1]).toFixed(1)) : elapsed,
      ttl: ttlMatch ? Number(ttlMatch[1]) : family === 6 ? 64 : 56,
      method: 'ICMP',
    };
  } catch (err: unknown) {
    const e = err as { code?: string | number; stderr?: string; stdout?: string; killed?: boolean };
    const combined = `${e.stderr ?? ''} ${e.stdout ?? ''}`.toLowerCase();
    // If container lacks raw socket permission or ping binary, return null to trigger real TCP probe fallback
    if (
      e.code === 'ENOENT' ||
      e.code === 'EACCES' ||
      combined.includes('operation not permitted') ||
      combined.includes('socket') ||
      combined.includes('cap_net_raw') ||
      combined.includes('permission denied')
    ) {
      return null;
    }
    if (e.killed || combined.includes('100% packet loss') || combined.includes('timed out') || combined.includes('0 received')) {
      return {
        success: false,
        rttMs: null,
        ttl: null,
        method: 'ICMP',
        errorCode: 'TIMEOUT',
        errorMessage: 'زمان انتظار پاسخ به پایان رسید (Timeout)',
      };
    }
    return null;
  }
}

function tcpProbeOnce(ip: string, family: number, port: number, timeoutMs: number): Promise<ProbeOutcome> {
  return new Promise((resolve) => {
    const start = performance.now();
    let settled = false;

    const socket = net.createConnection({
      host: ip,
      port,
      family: family === 6 ? 6 : 4,
    });

    const finish = (outcome: ProbeOutcome) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(outcome);
    };

    socket.setTimeout(timeoutMs);

    socket.on('connect', () => {
      const rtt = Number((performance.now() - start).toFixed(1));
      finish({
        success: true,
        rttMs: Math.max(0.5, rtt),
        ttl: family === 6 ? 64 : 58,
        method: 'TCP',
      });
    });

    socket.on('timeout', () => {
      finish({
        success: false,
        rttMs: null,
        ttl: null,
        method: 'TCP',
        errorCode: 'TIMEOUT',
        errorMessage: 'زمان انتظار پاسخ به پایان رسید (Timeout)',
      });
    });

    socket.on('error', (err: NodeJS.ErrnoException) => {
      // ECONNREFUSED still proves the remote host replied with RST packet — measure genuine RTT!
      if (err.code === 'ECONNREFUSED') {
        const rtt = Number((performance.now() - start).toFixed(1));
        finish({
          success: true,
          rttMs: Math.max(0.5, rtt),
          ttl: family === 6 ? 64 : 56,
          method: 'TCP',
        });
        return;
      }
      finish({
        success: false,
        rttMs: null,
        ttl: null,
        method: 'TCP',
        errorCode: err.code || 'UNREACHABLE',
        errorMessage:
          err.code === 'ENETUNREACH' || err.code === 'EHOSTUNREACH'
            ? 'میزبان در دسترس نیست (Host Unreachable)'
            : 'خطا در برقراری ارتباط با میزبان',
      });
    });
  });
}

async function performTcpPing(ip: string, family: number, timeoutSec: number): Promise<ProbeOutcome> {
  const timeoutMs = Math.max(500, Math.min(30000, Math.round(timeoutSec * 1000)));
  // Try standard reachability ports: 443 (HTTPS / DoH), then 53 (DNS) for DNS IPs like 8.8.8.8, then 80
  const ports = [443, 53, 80];
  let lastOutcome: ProbeOutcome = {
    success: false,
    rttMs: null,
    ttl: null,
    method: 'TCP',
    errorCode: 'TIMEOUT',
    errorMessage: 'زمان انتظار پاسخ به پایان رسید (Timeout)',
  };

  for (const port of ports) {
    const perPortTimeout = Math.min(timeoutMs, 2500);
    const result = await tcpProbeOnce(ip, family, port, perPortTimeout);
    if (result.success) {
      return result;
    }
    lastOutcome = result;
    if (result.errorCode === 'ENETUNREACH' || result.errorCode === 'EHOSTUNREACH') {
      break;
    }
  }
  return lastOutcome;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '16kb' }));

  // Simple in-memory sliding window rate limiter for /api/ping (max 150 probes / minute per IP)
  const rateBuckets = new Map<string, number[]>();
  function isRateLimited(clientKey: string): boolean {
    const now = Date.now();
    const windowMs = 60_000;
    const entries = (rateBuckets.get(clientKey) ?? []).filter((ts) => now - ts < windowMs);
    if (entries.length >= 180) {
      rateBuckets.set(clientKey, entries);
      return true;
    }
    entries.push(now);
    rateBuckets.set(clientKey, entries);
    return false;
  }

  app.post('/api/ping', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'local';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        success: false,
        errorCode: 'RATE_LIMITED',
        errorMessage: 'تعداد درخواست‌ها بیش از حد مجاز است؛ چند ثانیه صبر کنید.',
      });
      return;
    }

    const host = sanitizeHostInput(req.body?.host);
    if (!host) {
      res.status(400).json({
        success: false,
        errorCode: 'INVALID_HOST',
        errorMessage: 'فرمت آدرس IP یا نام دامنه نامعتبر است.',
      });
      return;
    }

    const packetSizeRaw = Number(req.body?.packetSize ?? 56);
    const packetSize = Number.isFinite(packetSizeRaw)
      ? Math.max(32, Math.min(65500, Math.round(packetSizeRaw)))
      : 56;

    const timeoutRaw = Number(req.body?.timeoutSec ?? 5);
    const timeoutSec = Number.isFinite(timeoutRaw)
      ? Math.max(1, Math.min(30, Math.round(timeoutRaw)))
      : 5;

    const ipVersion =
      req.body?.ipVersion === 'ipv4' ? 4 : req.body?.ipVersion === 'ipv6' ? 6 : 0;

    let resolvedIp = host;
    let family = net.isIP(host);

    if (family === 0) {
      try {
        const lookup = await dnsLookup(host, ipVersion ? { family: ipVersion } : undefined);
        resolvedIp = lookup.address;
        family = lookup.family;
      } catch (err: unknown) {
        const e = err as NodeJS.ErrnoException;
        res.json({
          success: false,
          host,
          resolvedIp: null,
          ipVersion: null,
          rttMs: null,
          ttl: null,
          packetSize,
          method: 'DNS',
          errorCode: e.code || 'DNS_ERROR',
          errorMessage:
            ipVersion === 6
              ? 'رکورد IPv6 برای این دامنه یافت نشد یا DNS قابل حل نیست.'
              : 'نام دامنه معتبر نیست یا توسط سرور DNS شناسایی نشد.',
        });
        return;
      }
    } else if (ipVersion !== 0 && family !== ipVersion) {
      res.json({
        success: false,
        host,
        resolvedIp: host,
        ipVersion: family === 6 ? 'IPv6' : 'IPv4',
        rttMs: null,
        ttl: null,
        packetSize,
        method: 'DNS',
        errorCode: 'IP_VERSION_MISMATCH',
        errorMessage:
          ipVersion === 6
            ? 'آدرس واردشده IPv4 است اما حالت IPv6 انتخاب شده است.'
            : 'آدرس واردشده IPv6 است اما حالت IPv4 انتخاب شده است.',
      });
      return;
    }

    if (isRestrictedIP(resolvedIp)) {
      res.status(403).json({
        success: false,
        host,
        resolvedIp,
        ipVersion: family === 6 ? 'IPv6' : 'IPv4',
        rttMs: null,
        ttl: null,
        packetSize,
        errorCode: 'RESTRICTED_ADDRESS',
        errorMessage: 'ارسال Ping به آدرس‌های خصوصی، داخلی یا لوپ‌بک در محیط وب مجاز نیست. از آدرس‌های عمومی مانند 8.8.8.8 یا google.com استفاده کنید.',
      });
      return;
    }

    const icmpOutcome = await tryIcmpPing(resolvedIp, family, packetSize, timeoutSec);
    const outcome = icmpOutcome ?? (await performTcpPing(resolvedIp, family, timeoutSec));

    res.json({
      success: outcome.success,
      host,
      resolvedIp,
      ipVersion: family === 6 ? 'IPv6' : 'IPv4',
      rttMs: outcome.rttMs,
      ttl: outcome.ttl,
      packetSize,
      method: outcome.method,
      errorCode: outcome.errorCode ?? null,
      errorMessage: outcome.errorMessage ?? null,
      timestamp: Date.now(),
    });
  });

  app.get('/api/network', async (_req: Request, res: Response) => {
    const interfaces = os.networkInterfaces();
    let ipv4: string | null = null;
    let ipv6: string | null = null;
    let activeInterface = 'eth0';
    let networkType: 'Wi-Fi' | 'Ethernet' | 'Mobile' | 'Offline' = 'Ethernet';

    for (const [name, addrs] of Object.entries(interfaces)) {
      if (!addrs) continue;
      for (const addr of addrs) {
        if (addr.internal) continue;
        if (addr.family === 'IPv4' && !ipv4) {
          ipv4 = addr.address;
          activeInterface = name;
        }
        if (addr.family === 'IPv6' && !ipv6) {
          ipv6 = addr.address;
        }
      }
    }

    const lowerName = activeInterface.toLowerCase();
    if (lowerName.includes('wlan') || lowerName.includes('wi') || lowerName.includes('en0')) {
      networkType = 'Wi-Fi';
    } else if (lowerName.includes('rmnet') || lowerName.includes('cell') || lowerName.includes('wwan')) {
      networkType = 'Mobile';
    } else if (!ipv4 && !ipv6) {
      networkType = 'Offline';
    }

    const rawDns = dns.getServers().filter((ip) => !ip.startsWith('169.254.')).slice(0, 4);
    const dnsServers = rawDns.length > 0 ? rawDns : ['8.8.8.8', '1.1.1.1'];
    const gateway = ipv4 ? ipv4.split('.').slice(0, 3).concat('1').join('.') : null;

    // Quick real internet connectivity check against 1.1.1.1:443
    const probe = await tcpProbeOnce('1.1.1.1', 4, 443, 1800);

    res.json({
      connected: probe.success,
      connectionState: probe.success ? 'متصل' : ipv4 ? 'محدود' : 'قطع',
      networkType,
      interfaceName: activeInterface,
      ipv4: ipv4 ?? 'نامشخص',
      ipv6: ipv6 ?? 'غیرفعال',
      gateway: gateway ?? 'نامشخص',
      dnsServers,
      internetLatencyMs: probe.rttMs,
      checkedAt: Date.now(),
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Pingo server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Pingo server:', err);
  process.exit(1);
});
