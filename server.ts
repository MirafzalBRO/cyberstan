import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const REGISTRATIONS_FILE = path.resolve(DATA_DIR, 'ctf-registrations.json');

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
  teamName?: string;
  teamMembers?: Array<{ name: string; telegram: string }>;
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  tracks: string[];
  notes: string;
  delivery: {
    localStore: boolean;
    telegram: 'sent' | 'skipped' | 'failed';
    webhook: 'sent' | 'skipped' | 'failed';
  };
}

interface TelegramUpdate {
  update_id: number;
  message?: {
    message_id: number;
    text?: string;
    chat?: {
      id: number | string;
      type?: string;
    };
  };
}

// In-memory sliding-window rate limiter per IP (max 10 registrations / 15 min)
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  return false;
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

function constantTimeEquals(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function verifyBearerToken(authHeader: string | undefined, expectedToken: string): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const provided = authHeader.slice('Bearer '.length).trim();
  return constantTimeEquals(provided, expectedToken);
}

async function readRegistrations(): Promise<CtfRegistrationRecord[]> {
  if (!REGISTRATIONS_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid data storage path');
  }
  try {
    const raw = await fs.readFile(REGISTRATIONS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === 'ENOENT') return [];
    throw err;
  }
}

async function writeRegistrations(records: CtfRegistrationRecord[]): Promise<void> {
  if (!REGISTRATIONS_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid data storage path');
  }
  await fs.mkdir(DATA_DIR, { recursive: true, mode: 0o700 });
  const tempPath = path.resolve(DATA_DIR, `.ctf-registrations.${process.pid}.tmp`);
  await fs.writeFile(tempPath, JSON.stringify(records, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  });
  await fs.rename(tempPath, REGISTRATIONS_FILE);
}

function escapeCsvCell(value: string): string {
  const trimmed = value.replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function buildRegistrationsCsv(records: CtfRegistrationRecord[]): string {
  const headers = [
    'Ref ID',
    'Submitted At',
    'Full Name',
    'Email',
    'Telegram',
    'Affiliation',
    'City',
    'Format',
    'Experience',
    'Tracks',
    'Notes',
  ];
  const rows = records.map((r) =>
    [
      r.refId,
      r.submittedAt,
      r.fullName,
      r.email,
      r.telegram,
      r.affiliation,
      r.city,
      'Individual',
      r.experienceLevel,
      r.tracks.join(', '),
      r.notes,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

function getAuthorizedTelegramChatIds(): Set<string> {
  const ids = new Set<string>();
  const primary = process.env.TELEGRAM_CHAT_ID?.trim();
  if (primary) ids.add(primary);
  const extras = process.env.TELEGRAM_ADMIN_CHAT_IDS?.split(',') || [];
  for (const id of extras) {
    const trimmed = id.trim();
    if (trimmed) ids.add(trimmed);
  }
  return ids;
}

async function sendTelegramMessage(
  token: string,
  chatId: string,
  htmlText: string
): Promise<boolean> {
  const maxChunkLen = 3800;
  const lines = htmlText.split('\n');
  const chunks: string[] = [];
  let current = '';

  for (const line of lines) {
    if (current.length + line.length + 1 > maxChunkLen && current.length > 0) {
      chunks.push(current);
      current = line;
    } else {
      current = current ? `${current}\n${line}` : line;
    }
  }
  if (current) chunks.push(current);

  const endpoint = `https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`;
  for (const chunk of chunks) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: chunk,
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) return false;
    } catch {
      return false;
    }
  }
  return true;
}

async function sendTelegramCsvDocument(
  token: string,
  chatId: string,
  csvContent: string,
  caption: string
): Promise<boolean> {
  const endpoint = `https://api.telegram.org/bot${encodeURIComponent(token)}/sendDocument`;
  const form = new FormData();
  form.append('chat_id', chatId);
  form.append('caption', caption);
  form.append(
    'document',
    new Blob([csvContent], { type: 'text/csv;charset=utf-8' }),
    'cyberstan-ctf-1-participants.csv'
  );

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(10000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

function buildStatsSummary(records: CtfRegistrationRecord[]) {
  const soloCount = records.length;
  const totalHeadcount = records.length;

  const trackCounts = new Map<string, number>();
  const levelCounts = new Map<string, number>();
  for (const r of records) {
    levelCounts.set(r.experienceLevel, (levelCounts.get(r.experienceLevel) || 0) + 1);
    for (const track of r.tracks) {
      trackCounts.set(track, (trackCounts.get(track) || 0) + 1);
    }
  }

  return { soloCount, totalHeadcount, trackCounts, levelCounts };
}

function formatParticipantLines(records: CtfRegistrationRecord[]): string[] {
  return records.map((r, index) => {
    const num = index + 1;
    return `${num}. <b>${escapeHtml(r.fullName)}</b> [<code>${escapeHtml(r.refId)}</code>]\n   Telegram: ${escapeHtml(r.telegram)} · ${escapeHtml(r.affiliation)} (${escapeHtml(r.city)})`;
  });
}

function buildOverallReport(records: CtfRegistrationRecord[]): string {
  const { totalHeadcount, trackCounts } = buildStatsSummary(records);
  const header = [
    `<b>${escapeHtml(CTF_EVENT_META.title)} — Overall Report</b>`,
    `Venue: ${escapeHtml(CTF_EVENT_META.venue)}`,
    `Schedule: ${escapeHtml(CTF_EVENT_META.dateLabel)} · ${escapeHtml(CTF_EVENT_META.duration)}`,
    `Deadline: ${escapeHtml(CTF_EVENT_META.deadlineLabel)}`,
    ``,
    `<b>Summary</b>`,
    `• Individual Competitors: <b>${totalHeadcount}</b>`,
  ];

  if (trackCounts.size > 0) {
    const trackSummary = Array.from(trackCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([track, count]) => `${escapeHtml(track)} (${count})`)
      .join(' · ');
    header.push(`• Tracks: ${trackSummary}`);
  }

  if (records.length === 0) {
    header.push('', 'No participants registered yet.');
    return header.join('\n');
  }

  header.push('', `<b>Registered Participants (${records.length})</b>`, ...formatParticipantLines(records));
  return header.join('\n');
}

function buildStatsReport(records: CtfRegistrationRecord[]): string {
  const { totalHeadcount, trackCounts, levelCounts } =
    buildStatsSummary(records);

  const lines = [
    `<b>${escapeHtml(CTF_EVENT_META.title)} — Quick Stats</b>`,
    `Venue: ${escapeHtml(CTF_EVENT_META.venue)}`,
    `Event: ${escapeHtml(CTF_EVENT_META.dateLabel)} (${escapeHtml(CTF_EVENT_META.duration)})`,
    `Registration Deadline: ${escapeHtml(CTF_EVENT_META.deadlineLabel)}`,
    ``,
    `• Total Individual Competitors: <b>${totalHeadcount}</b>`,
  ];

  if (levelCounts.size > 0) {
    const levels = Array.from(levelCounts.entries())
      .map(([lvl, count]) => `${escapeHtml(lvl)}: ${count}`)
      .join(' · ');
    lines.push(`• Experience: ${levels}`);
  }

  if (trackCounts.size > 0) {
    const tracks = Array.from(trackCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([track, count]) => `${escapeHtml(track)}: ${count}`)
      .join(' · ');
    lines.push(`• Track Interest: ${tracks}`);
  }

  return lines.join('\n');
}

function buildListReport(records: CtfRegistrationRecord[]): string {
  if (records.length === 0) {
    return `<b>${escapeHtml(CTF_EVENT_META.title)} — Participant List</b>\n\nNo registrations recorded yet.`;
  }
  return [
    `<b>${escapeHtml(CTF_EVENT_META.title)} — Participant List (${records.length})</b>`,
    `Venue: ${escapeHtml(CTF_EVENT_META.venue)}`,
    ``,
    ...formatParticipantLines(records),
  ].join('\n');
}

function buildBotHelpText(): string {
  return [
    `<b>CyberStan CTF 1.0 Organizer Bot</b>`,
    `Venue: ${escapeHtml(CTF_EVENT_META.venue)} · ${escapeHtml(CTF_EVENT_META.dateLabel)} (${escapeHtml(CTF_EVENT_META.duration)})`,
    ``,
    `<b>Commands:</b>`,
    `/overall — Full summary + numbered list of all individual participants`,
    `/list — Compact participant roster for check-in`,
    `/stats — Counts by competitor headcount, experience, and tracks`,
    `/export — Send full Excel-ready CSV file directly to this chat`,
    `/help — Show available commands`,
  ].join('\n');
}

async function handleTelegramUpdate(token: string, update: TelegramUpdate): Promise<void> {
  const msg = update.message;
  if (!msg || !msg.chat || typeof msg.text !== 'string') return;

  const text = msg.text.trim();
  if (!text.startsWith('/')) return;

  const chatId = String(msg.chat.id);
  const authorizedChats = getAuthorizedTelegramChatIds();
  if (!authorizedChats.has(chatId)) {
    await sendTelegramMessage(
      token,
      chatId,
      'This command is restricted to authorized CyberStan CTF 1.0 organizers.'
    );
    return;
  }

  // Normalize "/overall@my_bot arg" -> "/overall"
  const command = text.split(/\s+/)[0].split('@')[0].toLowerCase();

  try {
    if (command === '/overall') {
      const records = await readRegistrations();
      await sendTelegramMessage(token, chatId, buildOverallReport(records));
    } else if (command === '/list') {
      const records = await readRegistrations();
      await sendTelegramMessage(token, chatId, buildListReport(records));
    } else if (command === '/stats') {
      const records = await readRegistrations();
      await sendTelegramMessage(token, chatId, buildStatsReport(records));
    } else if (command === '/export') {
      const records = await readRegistrations();
      if (records.length === 0) {
        await sendTelegramMessage(token, chatId, 'No registrations to export yet.');
        return;
      }
      const csv = buildRegistrationsCsv(records);
      const { totalHeadcount } = buildStatsSummary(records);
      await sendTelegramCsvDocument(
        token,
        chatId,
        csv,
        `CyberStan CTF 1.0 — ${records.length} registrations (${totalHeadcount} total competitors)`
      );
    } else if (command === '/help' || command === '/start') {
      await sendTelegramMessage(token, chatId, buildBotHelpText());
    }
  } catch (err) {
    console.error('[Telegram Bot] Failed to process command:', err);
    await sendTelegramMessage(
      token,
      chatId,
      'Could not load registration data right now. Please try again shortly.'
    );
  }
}

async function registerTelegramBotCommands(token: string): Promise<void> {
  try {
    const endpoint = `https://api.telegram.org/bot${encodeURIComponent(token)}/setMyCommands`;
    await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        commands: [
          { command: 'overall', description: 'Summary and full list of CTF 1.0 participants' },
          { command: 'list', description: 'Numbered participant roster' },
          { command: 'stats', description: 'Registration counts and track breakdown' },
          { command: 'export', description: 'Download participant list as CSV file' },
          { command: 'help', description: 'Show organizer bot commands' },
        ],
      }),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    // Non-fatal: bot still responds to typed commands
  }
}

function startTelegramCommandPolling(): void {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const authorizedChats = getAuthorizedTelegramChatIds();
  const useWebhook = process.env.TELEGRAM_USE_WEBHOOK?.trim().toLowerCase() === 'true';

  if (!token || authorizedChats.size === 0 || useWebhook) {
    return;
  }

  void registerTelegramBotCommands(token);

  let offset = 0;
  let active = true;

  const poll = async () => {
    while (active) {
      try {
        const url = `https://api.telegram.org/bot${encodeURIComponent(token)}/getUpdates?timeout=20&allowed_updates=${encodeURIComponent(JSON.stringify(['message']))}${offset ? `&offset=${offset}` : ''}`;
        const response = await fetch(url, { signal: AbortSignal.timeout(30000) });

        if (response.status === 409) {
          console.warn(
            '[Telegram Bot] Polling paused because another consumer or webhook is active on this bot token.'
          );
          active = false;
          return;
        }

        if (!response.ok) {
          await new Promise((r) => setTimeout(r, 5000));
          continue;
        }

        const payload = (await response.json()) as {
          ok?: boolean;
          result?: TelegramUpdate[];
        };

        if (payload.ok && Array.isArray(payload.result)) {
          for (const update of payload.result) {
            offset = Math.max(offset, update.update_id + 1);
            await handleTelegramUpdate(token, update);
          }
        }
      } catch {
        await new Promise((r) => setTimeout(r, 4000));
      }
    }
  };

  void poll();
}

async function forwardToTelegram(record: CtfRegistrationRecord): Promise<'sent' | 'skipped' | 'failed'> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return 'skipped';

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
  ];

  lines.push(`<b>Tracks:</b> ${escapeHtml(record.tracks.join(', '))}`);
  if (record.notes) {
    lines.push(`<b>Notes:</b> ${escapeHtml(record.notes)}`);
  }

  const ok = await sendTelegramMessage(token, chatId, lines.join('\n'));
  return ok ? 'sent' : 'failed';
}

async function forwardToWebhook(record: CtfRegistrationRecord): Promise<'sent' | 'skipped' | 'failed'> {
  const rawUrl = process.env.REGISTRATION_WEBHOOK_URL?.trim();
  if (!rawUrl) return 'skipped';

  const safeUrl = isSafeExternalHttpsUrl(rawUrl);
  if (!safeUrl) {
    console.warn('[CTF Registration] Ignored unsafe REGISTRATION_WEBHOOK_URL');
    return 'failed';
  }

  try {
    const response = await fetch(safeUrl.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: CTF_EVENT_META.title,
        venue: CTF_EVENT_META.venue,
        duration: CTF_EVENT_META.duration,
        content: `New ${CTF_EVENT_META.title} registration (${record.refId}): ${record.fullName} (${record.telegram}) — Individual`,
        registration: {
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
        },
      }),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/ctf/summary', async (_req: Request, res: Response) => {
    try {
      const records = await readRegistrations();
      const { soloCount, totalHeadcount } = buildStatsSummary(records);
      res.json({
        eventId: CTF_EVENT_META.id,
        venue: CTF_EVENT_META.venue,
        duration: CTF_EVENT_META.duration,
        registrationDeadline: CTF_EVENT_META.deadlineIso,
        registrationOpen: Date.now() <= new Date(CTF_EVENT_META.deadlineIso).getTime(),
        registrationCount: records.length,
        soloCount,
        totalHeadcount,
      });
    } catch {
      res.status(500).json({ error: 'Unable to load event summary.' });
    }
  });

  // Optional Telegram webhook endpoint (requires TELEGRAM_WEBHOOK_SECRET header check)
  app.post('/api/telegram/webhook', async (req: Request, res: Response) => {
    const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
    const providedSecret = req.header('x-telegram-bot-api-secret-token')?.trim() || '';

    if (!token || !expectedSecret || !constantTimeEquals(providedSecret, expectedSecret)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const update = req.body as TelegramUpdate;
    if (update && typeof update.update_id === 'number') {
      void handleTelegramUpdate(token, update);
    }
    res.json({ ok: true });
  });

  app.post('/api/ctf/register', async (req: Request, res: Response) => {
    if (Date.now() > new Date(CTF_EVENT_META.deadlineIso).getTime()) {
      res.status(410).json({
        error: `Registration for ${CTF_EVENT_META.title} closed on ${CTF_EVENT_META.deadlineLabel}. Contact @cyberstan_uz on Telegram for inquiries.`,
      });
      return;
    }

    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Too many registration attempts from your network. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};

    // Honeypot anti-spam trap: silently succeed if automated bots fill hidden field
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(200).json({
        ok: true,
        refId: `CTF1-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      });
      return;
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
    const tracks = Array.from(
      new Set(
        rawTracks
          .map((t) => cleanString(t, 40))
          .filter((t) => ALLOWED_TRACKS.has(t))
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
    if (tracks.length === 0) {
      fieldErrors.tracks = 'Choose at least one challenge category.';
    }
    if (!agreedToRules) {
      fieldErrors.agreedToRules = 'You must agree to the CyberStan CTF 1.0 fair-play rules.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      res.status(400).json({
        error: 'Please review the highlighted fields and try again.',
        fieldErrors,
      });
      return;
    }

    try {
      const existing = await readRegistrations();
      const duplicate = existing.find((entry) => entry.email === email);
      if (duplicate) {
        res.status(409).json({
          error: `This email is already registered for ${CTF_EVENT_META.title} (Reference ID: ${duplicate.refId}). Contact @cyberstan_uz on Telegram if you need to update your registration details.`,
          refId: duplicate.refId,
        });
        return;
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
          localStore: true,
          telegram: 'skipped',
          webhook: 'skipped',
        },
      };

      const [tgStatus, webhookStatus] = await Promise.all([
        forwardToTelegram(record),
        forwardToWebhook(record),
      ]);

      record.delivery.telegram = tgStatus;
      record.delivery.webhook = webhookStatus;

      existing.push(record);
      await writeRegistrations(existing);

      res.status(201).json({
        ok: true,
        refId: record.refId,
        submittedAt: record.submittedAt,
        fullName: record.fullName,
        telegram: record.telegram,
        tracks: record.tracks,
      });
    } catch (err) {
      console.error('[CTF Registration] Failed to process submission:', err);
      res.status(500).json({
        error: 'We could not complete your registration right now. Please try again in a moment.',
      });
    }
  });

  // Protected organizer CSV export endpoint (requires ORGANIZER_EXPORT_TOKEN in Secrets)
  app.get('/api/ctf/registrations.csv', async (req: Request, res: Response) => {
    const expectedToken = process.env.ORGANIZER_EXPORT_TOKEN?.trim();
    if (!expectedToken || !verifyBearerToken(req.header('authorization'), expectedToken)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    try {
      const records = await readRegistrations();
      const csv = buildRegistrationsCsv(records);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="cyberstan-ctf-1-registrations.csv"');
      res.send(csv);
    } catch {
      res.status(500).json({ error: 'Failed to export registrations.' });
    }
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CyberStan server listening on http://0.0.0.0:${PORT}`);
    startTelegramCommandPolling();
  });
}

startServer();
