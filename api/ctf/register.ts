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
  'Reverse Engineering',
  'Forensics',
  'Binary Exploitation (Pwn)',
  'OSINT & Recon',
  'Hardware & IoT',
]);

const ALLOWED_MODES = new Set(['solo', 'team']);
const ALLOWED_EXPERIENCE = new Set(['Beginner', 'Intermediate', 'Advanced']);

interface TeammateInput {
  name: string;
  telegram: string;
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
  participationMode: 'solo' | 'team';
  teamName: string;
  teamMembers: TeammateInput[];
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  tracks: string[];
  notes: string;
  delivery: {
    telegram: 'sent' | 'skipped' | 'failed';
    googleForm: 'sent' | 'skipped' | 'failed';
    webhook: 'sent' | 'skipped' | 'failed';
  };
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

function isSafeGoogleFormUrl(rawUrl: string): URL | null {
  const parsed = isSafeExternalHttpsUrl(rawUrl);
  if (!parsed) return null;
  if (parsed.hostname !== 'docs.google.com') return null;
  if (!parsed.pathname.startsWith('/forms/') || !parsed.pathname.endsWith('/formResponse')) {
    return null;
  }
  return parsed;
}

function cleanEnv(val?: string): string {
  if (!val) return '';
  return val.trim().replace(/^["']|["']$/g, '').trim();
}

async function sendTelegramMessage(token: string, chatId: string, htmlText: string): Promise<boolean> {
  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const res = await fetch(url, {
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
      console.error('[Telegram Error]:', res.status, errText);
    }
    return res.ok;
  } catch (err) {
    console.error('[Telegram Network Error]:', err);
    return false;
  }
}

async function forwardToTelegram(record: CtfRegistrationRecord): Promise<'sent' | 'skipped' | 'failed'> {
  const token = cleanEnv(process.env.TELEGRAM_BOT_TOKEN);
  const chatId = cleanEnv(process.env.TELEGRAM_CHAT_ID);
  if (!token || !chatId) {
    console.log('[Telegram Forward] Skipped: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is missing in environment');
    return 'skipped';
  }

  const teammatesText =
    record.participationMode === 'team' && record.teamMembers.length > 0
      ? record.teamMembers
          .map((m, idx) => `  ${idx + 2}. ${escapeHtml(m.name)} (${escapeHtml(m.telegram)})`)
          .join('\n')
      : '  None';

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
    `<b>Format:</b> ${record.participationMode === 'team' ? 'Team' : 'Solo'}`,
  ];

  if (record.participationMode === 'team') {
    lines.push(`<b>Team Name:</b> ${escapeHtml(record.teamName)}`);
    lines.push(`<b>Teammates:</b>\n${teammatesText}`);
  }

  lines.push(`<b>Tracks:</b> ${escapeHtml(record.tracks.join(', '))}`);
  if (record.notes) {
    lines.push(`<b>Notes:</b> ${escapeHtml(record.notes)}`);
  }

  const ok = await sendTelegramMessage(token, chatId, lines.join('\n'));
  return ok ? 'sent' : 'failed';
}

async function forwardToGoogleForm(record: CtfRegistrationRecord): Promise<'sent' | 'skipped' | 'failed'> {
  const rawUrl = cleanEnv(process.env.GOOGLE_FORM_ACTION_URL);
  if (!rawUrl) {
    console.log('[Google Form Forward] Skipped: GOOGLE_FORM_ACTION_URL is missing in environment');
    return 'skipped';
  }

  const safeUrl = isSafeGoogleFormUrl(rawUrl);
  if (!safeUrl) {
    console.error('[Google Form Forward] Invalid URL format (must be https://docs.google.com/forms/.../formResponse):', rawUrl);
    return 'failed';
  }

  const params = new URLSearchParams();
  const fieldPairs: Array<[string | undefined, string]> = [
    [process.env.GOOGLE_FORM_ENTRY_REF_ID, record.refId],
    [process.env.GOOGLE_FORM_ENTRY_FULL_NAME, record.fullName],
    [process.env.GOOGLE_FORM_ENTRY_EMAIL, record.email],
    [process.env.GOOGLE_FORM_ENTRY_TELEGRAM, record.telegram],
    [process.env.GOOGLE_FORM_ENTRY_AFFILIATION, record.affiliation],
    [process.env.GOOGLE_FORM_ENTRY_CITY, record.city],
    [process.env.GOOGLE_FORM_ENTRY_MODE, record.participationMode === 'team' ? 'Team' : 'Solo'],
    [process.env.GOOGLE_FORM_ENTRY_TEAM_NAME, record.teamName],
    [
      process.env.GOOGLE_FORM_ENTRY_TEAM_MEMBERS,
      record.teamMembers.map((m) => `${m.name} (${m.telegram})`).join('; '),
    ],
    [process.env.GOOGLE_FORM_ENTRY_EXPERIENCE, record.experienceLevel],
    [process.env.GOOGLE_FORM_ENTRY_TRACKS, record.tracks.join(', ')],
  ];

  let mappedCount = 0;
  for (const [entryKey, value] of fieldPairs) {
    let cleanKey = cleanEnv(entryKey);
    if (cleanKey && !cleanKey.startsWith('entry.')) {
      cleanKey = `entry.${cleanKey}`;
    }
    if (cleanKey && /^entry\.\d+$/.test(cleanKey)) {
      params.append(cleanKey, value);
      mappedCount += 1;
    }
  }

  if (mappedCount === 0) {
    console.warn('[Google Form Forward] Skipped: None of the GOOGLE_FORM_ENTRY_* variables matched entry.123456');
    return 'skipped';
  }

  try {
    const response = await fetch(safeUrl.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      body: params.toString(),
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
    });

    console.log('[Google Form] Response Status:', response.status);
    if (response.status === 401) {
      console.error('[Google Form Error]: Received 401 Unauthorized. The Google Form has "Requires Sign-in" enabled. Please turn off "Limit to 1 response" and "Require Sign in" in Google Forms Settings!');
    }
    return response.status >= 200 && response.status < 400 ? 'sent' : 'failed';
  } catch (err) {
    console.error('[Google Form Error]:', err);
    return 'failed';
  }
}

async function forwardToWebhook(record: CtfRegistrationRecord): Promise<'sent' | 'skipped' | 'failed'> {
  const rawUrl = cleanEnv(process.env.REGISTRATION_WEBHOOK_URL);
  if (!rawUrl) {
    console.log('[Webhook Forward] Skipped: REGISTRATION_WEBHOOK_URL is missing or empty in environment');
    return 'skipped';
  }

  const safeUrl = isSafeExternalHttpsUrl(rawUrl);
  if (!safeUrl) {
    console.error('[Webhook Forward] Invalid URL format:', rawUrl);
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

    console.log('[Webhook Forward] Sending to:', safeUrl.toString());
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
  const participationMode = cleanString(body.participationMode, 16) as 'solo' | 'team';
  const teamName = cleanString(body.teamName, 60);
  const experienceLevel = cleanString(body.experienceLevel, 24) as 'Beginner' | 'Intermediate' | 'Advanced';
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

  const rawMembers = Array.isArray(body.teamMembers) ? body.teamMembers.slice(0, 3) : [];
  const teamMembers: TeammateInput[] = [];
  for (const item of rawMembers) {
    if (!item || typeof item !== 'object') continue;
    const memberObj = item as Record<string, unknown>;
    const mName = cleanString(memberObj.name, 80);
    const mTg = normalizeTelegramHandle(cleanString(memberObj.telegram, 60));
    if (mName || mTg) {
      teamMembers.push({ name: mName, telegram: mTg });
    }
  }

  const fieldErrors: Record<string, string> = {};
  if (fullName.length < 2) fieldErrors.fullName = 'Enter your full name (at least 2 characters).';
  if (!isValidEmail(email)) fieldErrors.email = 'Enter a valid email address.';
  if (!isValidTelegram(telegram)) fieldErrors.telegram = 'Enter a valid Telegram username (e.g. @username).';
  if (affiliation.length < 2) fieldErrors.affiliation = 'Enter your university, school, or organization.';
  if (city.length < 2) fieldErrors.city = 'Enter your city or region.';
  if (!ALLOWED_MODES.has(participationMode)) fieldErrors.participationMode = 'Select Solo or Team participation.';
  if (!ALLOWED_EXPERIENCE.has(experienceLevel)) fieldErrors.experienceLevel = 'Select your CTF experience level.';
  if (tracks.length === 0) fieldErrors.tracks = 'Choose at least one challenge category.';

  if (participationMode === 'team') {
    if (teamName.length < 2) fieldErrors.teamName = 'Enter a team name (2–60 characters).';
    for (const member of teamMembers) {
      if (member.name.length < 2 || !isValidTelegram(member.telegram)) {
        fieldErrors.teamMembers = 'Each listed teammate needs a name and a valid @telegram handle.';
        break;
      }
    }
  }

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
    participationMode,
    teamName: participationMode === 'team' ? teamName : '',
    teamMembers: participationMode === 'team' ? teamMembers : [],
    experienceLevel,
    tracks,
    notes,
    delivery: {
      telegram: 'skipped',
      googleForm: 'skipped',
      webhook: 'skipped',
    },
  };

  try {
    const [tgStatus, gFormStatus, webhookStatus] = await Promise.all([
      forwardToTelegram(record),
      forwardToGoogleForm(record),
      forwardToWebhook(record),
    ]);

    record.delivery.telegram = tgStatus;
    record.delivery.googleForm = gFormStatus;
    record.delivery.webhook = webhookStatus;

    return res.status(201).json({
      ok: true,
      refId: record.refId,
      submittedAt: record.submittedAt,
      participationMode: record.participationMode,
      teamName: record.teamName,
      fullName: record.fullName,
      telegram: record.telegram,
      tracks: record.tracks,
    });
  } catch (err) {
    console.error('[CTF Registration] Failed to process registration on Vercel:', err);
    return res.status(500).json({ error: 'Unable to complete registration. Please try again.' });
  }
}
