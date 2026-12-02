import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

interface VercelRequest extends IncomingMessage {
  body: any;
  query: Record<string, string | string[]>;
  cookies: Record<string, string>;
  headers: Record<string, string>;
  ip?: string;
}

interface VercelResponse extends ServerResponse {
  status: (statusCode: number) => VercelResponse;
  json: (jsonBody: any) => VercelResponse;
  send: (body: any) => VercelResponse;
}

const CTF_EVENT_META = {
  id: 'cyberstan-ctf-1',
  title: 'CyberStan CTF 1.0',
  dateLabel: 'December 20, 2026',
  duration: '4 Hours',
  venue: 'Angren Specialized School',
  deadlineLabel: 'December 18, 2026',
  deadlineIso: '2026-12-18T23:59:59+05:00',
} as const;

const ALLOWED_TRACKS = new Set([
  'Web',
  'Cryptography',
  'Forensics',
  'Reverse Engineering',
  'Pwn / Binary',
  'OSINT',
]);

const ALLOWED_EXPERIENCE = new Set(['Beginner', 'Intermediate', 'Advanced']);

// Browsers always send Origin on fetch() POSTs. Requests from any other site are
// rejected; requests without Origin (curl, server-to-server) still need JSON.
const ALLOWED_ORIGINS = new Set([
  'https://www.cyberstan.uz',
  'https://cyberstan.uz',
  'https://cyberstan.vercel.app',
]);

// Best-effort abuse brake. Each serverless instance keeps its own bounded window,
// so this slows floods of organizer notifications; it is not a global quota.
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_MAX_KEYS = 5000;
const recentByIp = new Map<string, number[]>();

function headerValue(req: VercelRequest, name: string): string {
  const raw = req.headers[name];
  return typeof raw === 'string' ? raw : Array.isArray(raw) ? String(raw[0] ?? '') : '';
}

function clientIp(req: VercelRequest): string {
  const forwarded = headerValue(req, 'x-forwarded-for').split(',')[0]?.trim();
  return forwarded || headerValue(req, 'x-real-ip') || req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(ip: string, now: number): boolean {
  const recent = (recentByIp.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    recentByIp.set(ip, recent);
    return true;
  }
  recent.push(now);
  recentByIp.delete(ip);
  recentByIp.set(ip, recent);
  // Map keeps insertion order: drop the least recently seen addresses first.
  while (recentByIp.size > RATE_LIMIT_MAX_KEYS) {
    const oldest = recentByIp.keys().next().value;
    if (oldest === undefined) break;
    recentByIp.delete(oldest);
  }
  return false;
}

interface CtfRegistrationRecord {
  refId: string;
  eventId: string;
  submittedAt: string;
  fullName: string;
  email: string;
  telegram: string;
  affiliation: string;
  city: string;
  participationMode: 'solo';
  teamName: string;
  teamMembers: [];
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  tracks: string[];
  notes: string;
  delivery: {
    telegram: 'sent' | 'skipped' | 'failed';
    webhook: 'sent' | 'skipped' | 'failed';
  };
}

function cleanEnv(val?: string): string {
  if (!val) return '';
  return val.trim().replace(/^["']|["']$/g, '').trim();
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLen);
}

function normalizeTelegramHandle(raw: string): string {
  const trimmed = raw.trim().replace(/^https?:\/\/t\.me\//i, '').replace(/^@+/, '');
  return trimmed ? `@${trimmed}` : '';
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function isValidTelegram(handle: string): boolean {
  return /^@[A-Za-z0-9_]{3,32}$/.test(handle);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function isSafeExternalHttpsUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function getTelegramBotToken(): string {
  return cleanEnv(process.env.TELEGRAM_BOT_TOKEN).replace(/^bot/i, '');
}

function getAuthorizedTelegramChatIds(): string[] {
  const ids = new Set<string>();
  const rawSources = [
    cleanEnv(process.env.TELEGRAM_CHAT_ID),
    cleanEnv(process.env.TELEGRAM_ADMIN_CHAT_IDS),
  ];

  for (const source of rawSources) {
    if (!source) continue;
    for (const part of source.split(',')) {
      const cleaned = cleanEnv(part);
      if (cleaned) ids.add(cleaned);
    }
  }

  return Array.from(ids);
}

async function sendTelegramMessage(
  token: string,
  chatId: string,
  htmlText: string
): Promise<boolean> {
  try {
    const endpoint = `https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: htmlText,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const errText = await res.text();
      console.error(`[Telegram Error] chatId=${chatId}:`, res.status, errText);
    }
    return res.ok;
  } catch (err) {
    console.error(`[Telegram Network Error] chatId=${chatId}:`, err);
    return false;
  }
}

async function forwardToTelegram(
  record: CtfRegistrationRecord
): Promise<'sent' | 'skipped' | 'failed'> {
  const token = getTelegramBotToken();
  const chatIds = getAuthorizedTelegramChatIds();
  if (!token || chatIds.length === 0) {
    console.log(
      '[Telegram Forward] Skipped: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is missing in environment'
    );
    return 'skipped';
  }

  const lines = [
    `<b>New Registration — ${escapeHtml(CTF_EVENT_META.title)}</b>`,
    `<b>Venue:</b> ${escapeHtml(CTF_EVENT_META.venue)} · ${escapeHtml(CTF_EVENT_META.duration)}`,
    `<b>Ref ID:</b> <code>${escapeHtml(record.refId)}</code>`,
    ``,
    `<b>Participant:</b> ${escapeHtml(record.fullName)}`,
    `<b>Telegram:</b> ${escapeHtml(record.telegram)}`,
    `<b>Email:</b> ${escapeHtml(record.email)}`,
    `<b>Affiliation:</b> ${escapeHtml(record.affiliation)}`,
    `<b>City:</b> ${escapeHtml(record.city)}`,
    `<b>Experience:</b> ${escapeHtml(record.experienceLevel)}`,
    `<b>Format:</b> Individual (Solo)`,
    `<b>Tracks:</b> ${escapeHtml(record.tracks.join(', '))}`,
  ];

  if (record.notes) {
    lines.push(`<b>Notes:</b> ${escapeHtml(record.notes)}`);
  }

  const html = lines.join('\n');
  const results = await Promise.all(
    chatIds.map((chatId) => sendTelegramMessage(token, chatId, html))
  );
  return results.some(Boolean) ? 'sent' : 'failed';
}

async function forwardToWebhook(
  record: CtfRegistrationRecord
): Promise<'sent' | 'skipped' | 'failed'> {
  const rawUrl = cleanEnv(process.env.REGISTRATION_WEBHOOK_URL);
  if (!rawUrl) {
    console.log(
      '[Webhook Forward] Skipped: REGISTRATION_WEBHOOK_URL is missing or empty in environment'
    );
    return 'skipped';
  }

  const safeUrl = isSafeExternalHttpsUrl(rawUrl);
  if (!safeUrl) {
    // Never log the URL itself: for Google Apps Script it is the only credential.
    console.error('[Webhook Forward] REGISTRATION_WEBHOOK_URL is not a public https URL');
    return 'failed';
  }

  try {
    const payload = {
      refId: record.refId,
      submittedAt: record.submittedAt,
      fullName: record.fullName,
      email: record.email,
      telegram: record.telegram,
      affiliation: record.affiliation,
      city: record.city,
      participationMode: record.participationMode,
      teamName: record.teamName,
      teamMembers: record.teamMembers,
      experienceLevel: record.experienceLevel,
      tracks: record.tracks,
      notes: record.notes,
      event: CTF_EVENT_META.title,
      venue: CTF_EVENT_META.venue,
      duration: CTF_EVENT_META.duration,
      registration: record,
    };

    const response = await fetch(safeUrl.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    });

    console.log('[Webhook Forward] Response Status:', response.status);
    return response.ok ? 'sent' : 'failed';
  } catch (err) {
    console.error('[Webhook Forward Error]:', err);
    return 'failed';
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const origin = headerValue(req, 'origin');
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  // JSON only: blocks cross-site HTML form posts (text/plain, urlencoded), which
  // browsers send without a CORS preflight.
  if (!headerValue(req, 'content-type').toLowerCase().startsWith('application/json')) {
    return res.status(415).json({ error: 'Content-Type must be application/json' });
  }

  if (isRateLimited(clientIp(req), Date.now())) {
    res.setHeader('Retry-After', String(RATE_LIMIT_WINDOW_MS / 1000));
    return res.status(429).json({
      error: 'Too many registration attempts. Please wait a few minutes and try again.',
    });
  }

  if (Date.now() > new Date(CTF_EVENT_META.deadlineIso).getTime()) {
    return res.status(410).json({
      error: `Registration for ${CTF_EVENT_META.title} closed on ${CTF_EVENT_META.deadlineLabel}. Contact @cyberstan_uz on Telegram for inquiries.`,
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  if (!body || typeof body !== 'object') {
    body = {};
  }

  // Honeypot anti-spam trap
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return res.status(200).json({
      ok: true,
      refId: `CTF1-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    });
  }

  const fullName = cleanString(body.fullName, 100);
  const email = cleanString(body.email, 160).toLowerCase();
  const telegram = normalizeTelegramHandle(cleanString(body.telegram, 60));
  const affiliation = cleanString(body.affiliation, 120);
  const city = cleanString(body.city, 80);
  const experienceLevel = cleanString(body.experienceLevel, 24) as
    | 'Beginner'
    | 'Intermediate'
    | 'Advanced';
  const notes = cleanString(body.notes, 300);
  const agreedToRules = body.agreedToRules === true;

  const rawTracks = Array.isArray(body.tracks) ? body.tracks : [];
  const tracks: string[] = Array.from(
    new Set(
      rawTracks
        .map((t: unknown) => cleanString(t, 40))
        .filter((t: string) => ALLOWED_TRACKS.has(t))
    )
  );

  const fieldErrors: Record<string, string> = {};
  if (fullName.length < 2) fieldErrors.fullName = 'Enter your full name (at least 2 characters).';
  if (!isValidEmail(email)) fieldErrors.email = 'Enter a valid email address.';
  if (!isValidTelegram(telegram)) {
    fieldErrors.telegram = 'Enter a valid Telegram username (e.g. @username).';
  }
  if (affiliation.length < 2) {
    fieldErrors.affiliation = 'Enter your university, school, or organization.';
  }
  if (city.length < 2) fieldErrors.city = 'Enter your city or region.';
  if (!ALLOWED_EXPERIENCE.has(experienceLevel)) {
    fieldErrors.experienceLevel = 'Select your CTF experience level.';
  }
  if (tracks.length === 0) fieldErrors.tracks = 'Choose at least one challenge category.';

  if (!agreedToRules) {
    fieldErrors.agreedToRules = 'You must agree to the CyberStan CTF 1.0 fair-play rules.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return res.status(400).json({
      error: 'Please review the highlighted fields and try again.',
      fieldErrors,
    });
  }

  const refId = `CTF1-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const record: CtfRegistrationRecord = {
    refId,
    eventId: CTF_EVENT_META.id,
    submittedAt: new Date().toISOString(),
    fullName,
    email,
    telegram,
    affiliation,
    city,
    participationMode: 'solo',
    teamName: '',
    teamMembers: [],
    experienceLevel,
    tracks,
    notes,
    delivery: {
      telegram: 'skipped',
      webhook: 'skipped',
    },
  };

  try {
    const [tgStatus, webhookStatus] = await Promise.all([
      forwardToTelegram(record),
      forwardToWebhook(record),
    ]);

    record.delivery.telegram = tgStatus;
    record.delivery.webhook = webhookStatus;

    // Nothing is stored on Vercel: if no channel accepted the record, it is lost.
    // Tell the participant instead of showing a confirmation for nothing.
    if (tgStatus !== 'sent' && webhookStatus !== 'sent') {
      console.error(
        `[CTF Registration] Not delivered (telegram=${tgStatus}, webhook=${webhookStatus}) ref=${record.refId}`
      );
      return res.status(503).json({
        error:
          'Registration could not be recorded right now. Please try again in a few minutes or message @cyberstan_uz on Telegram.',
      });
    }

    return res.status(201).json({
      ok: true,
      refId: record.refId,
      submittedAt: record.submittedAt,
      fullName: record.fullName,
      telegram: record.telegram,
      tracks: record.tracks,
    });
  } catch (err) {
    console.error('[CTF Registration] Failed to process registration on Vercel:', err);
    return res.status(500).json({ error: 'Unable to complete registration. Please try again.' });
  }
}
