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

interface SheetRecord {
  refId: string;
  submittedAt: string;
  fullName: string;
  email: string;
  telegram: string;
  affiliation: string;
  city: string;
  experienceLevel: string;
  tracks: string[];
  notes: string;
}

const CTF_EVENT_META = {
  id: 'cyberstan-ctf-1',
  title: 'CyberStan CTF 1.0',
  dateLabel: 'December 20, 2026',
  duration: '4 Hours',
  venue: 'Angren Specialized School',
  deadlineLabel: 'December 18, 2026',
} as const;

function cleanEnv(val?: string): string {
  if (!val) return '';
  return val.trim().replace(/^["']|["']$/g, '').trim();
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

  try {
    const endpoint = `https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`;
    for (const chunk of chunks) {
      const res = await fetch(endpoint, {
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
      if (!res.ok) {
        const errText = await res.text();
        console.error(`[Telegram Error] chatId=${chatId}:`, res.status, errText);
        return false;
      }
    }
    return true;
  } catch (err) {
    console.error(`[Telegram Network Error] chatId=${chatId}:`, err);
    return false;
  }
}

async function sendTelegramCsvDocument(
  token: string,
  chatId: string,
  csvContent: string,
  caption: string
): Promise<boolean> {
  try {
    const endpoint = `https://api.telegram.org/bot${encodeURIComponent(token)}/sendDocument`;
    const form = new FormData();
    form.append('chat_id', chatId);
    form.append('caption', caption);
    const csvWithBom = `\uFEFF${csvContent}`;
    form.append(
      'document',
      new Blob([csvWithBom], { type: 'text/csv;charset=utf-8' }),
      'cyberstan-ctf-1-participants.csv'
    );

    const res = await fetch(endpoint, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      const errText = await res.text();
      console.error(`[Telegram Document Error] chatId=${chatId}:`, res.status, errText);
    }
    return res.ok;
  } catch (err) {
    console.error(`[Telegram Document Network Error] chatId=${chatId}:`, err);
    return false;
  }
}

function constantTimeEquals(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function buildBotHelpText(): string {
  return [
    `<b>CyberStan CTF 1.0 Organizer Bot</b>`,
    `Venue: ${escapeHtml(CTF_EVENT_META.venue)} · ${escapeHtml(CTF_EVENT_META.dateLabel)} (${escapeHtml(CTF_EVENT_META.duration)})`,
    ``,
    `<b>Commands:</b>`,
    `/overall — Summary + full list of individual participants`,
    `/list — Compact participant roster for check-in`,
    `/stats — Counts by experience and tracks`,
    `/export — Download Excel-ready CSV file`,
    `/id — Show your Telegram Chat ID`,
    `/help — Show available commands`,
  ].join('\n');
}

function normalizeSheetRows(raw: unknown): SheetRecord[] | null {
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object' && Array.isArray((raw as Record<string, unknown>).registrations)
      ? ((raw as Record<string, unknown>).registrations as unknown[])
      : null;

  if (!list) return null;

  return list
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => {
      const tracksVal = item.tracks;
      const tracks = Array.isArray(tracksVal)
        ? tracksVal.map((t) => String(t).trim()).filter(Boolean)
        : typeof tracksVal === 'string'
          ? tracksVal.split(',').map((t) => t.trim()).filter(Boolean)
          : [];

      return {
        refId: String(item.refId || ''),
        submittedAt: String(item.submittedAt || ''),
        fullName: String(item.fullName || ''),
        email: String(item.email || ''),
        telegram: String(item.telegram || ''),
        affiliation: String(item.affiliation || ''),
        city: String(item.city || ''),
        experienceLevel: String(item.experienceLevel || ''),
        tracks,
        notes: String(item.notes || ''),
      };
    });
}

async function fetchRegistrationsFromWebhook(): Promise<SheetRecord[] | null> {
  const rawUrl = cleanEnv(process.env.REGISTRATION_WEBHOOK_URL);
  if (!rawUrl) return null;
  const safeUrl = isSafeExternalHttpsUrl(rawUrl);
  if (!safeUrl) return null;

  try {
    const res = await fetch(safeUrl.toString(), {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    return normalizeSheetRows(data);
  } catch {
    return null;
  }
}

function escapeCsvCell(value: string): string {
  const trimmed = value.replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function buildRegistrationsCsv(records: SheetRecord[]): string {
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

function formatParticipantLines(records: SheetRecord[]): string[] {
  return records.map(
    (r, idx) =>
      `${idx + 1}. <b>${escapeHtml(r.fullName)}</b> [<code>${escapeHtml(r.refId)}</code>]\n   Telegram: ${escapeHtml(r.telegram)} · ${escapeHtml(r.affiliation)} (${escapeHtml(r.city)})`
  );
}

function buildSummary(records: SheetRecord[]) {
  const trackCounts = new Map<string, number>();
  const levelCounts = new Map<string, number>();
  for (const r of records) {
    if (r.experienceLevel) {
      levelCounts.set(r.experienceLevel, (levelCounts.get(r.experienceLevel) || 0) + 1);
    }
    for (const track of r.tracks) {
      trackCounts.set(track, (trackCounts.get(track) || 0) + 1);
    }
  }
  return { trackCounts, levelCounts };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const token = getTelegramBotToken();
  // Fail closed: without the secret anyone could forge updates that make the bot
  // post organizer reports. Telegram sends it as X-Telegram-Bot-Api-Secret-Token.
  const expectedSecret = cleanEnv(process.env.TELEGRAM_WEBHOOK_SECRET);
  if (!token || !expectedSecret) {
    console.error('[Telegram Webhook] TELEGRAM_BOT_TOKEN or TELEGRAM_WEBHOOK_SECRET is not set');
    return res.status(503).json({ error: 'Service Unavailable' });
  }

  const providedHeader = req.headers['x-telegram-bot-api-secret-token'];
  const providedSecret = typeof providedHeader === 'string' ? providedHeader.trim() : '';
  if (!constantTimeEquals(providedSecret, expectedSecret)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  const update = body as TelegramUpdate;
  const msg = update?.message;
  if (!msg || !msg.chat || typeof msg.text !== 'string') {
    return res.status(200).json({ ok: true });
  }

  const text = msg.text.trim();
  if (!text.startsWith('/')) {
    return res.status(200).json({ ok: true });
  }

  const chatId = String(msg.chat.id);
  const command = text.split(/\s+/)[0].split('@')[0].toLowerCase();

  if (command === '/id') {
    await sendTelegramMessage(token, chatId, `Your Telegram Chat ID: <code>${escapeHtml(chatId)}</code>`);
    return res.status(200).json({ ok: true });
  }

  const authorizedChats = new Set(getAuthorizedTelegramChatIds());
  if (!authorizedChats.has(chatId)) {
    await sendTelegramMessage(
      token,
      chatId,
      `This command is restricted to authorized CyberStan CTF 1.0 organizers.\n\nYour Chat ID: <code>${escapeHtml(chatId)}</code>`
    );
    return res.status(200).json({ ok: true });
  }

  if (command === '/start' || command === '/help') {
    await sendTelegramMessage(token, chatId, buildBotHelpText());
    return res.status(200).json({ ok: true });
  }

  if (command === '/overall' || command === '/list' || command === '/stats' || command === '/export') {
    const records = await fetchRegistrationsFromWebhook();
    if (!records) {
      await sendTelegramMessage(
        token,
        chatId,
        'Live sheet query is not enabled on your Google Apps Script yet. Registration alerts work automatically; add <code>doGet()</code> to your Apps Script if you want to pull <code>/overall</code>, <code>/list</code>, <code>/stats</code>, and <code>/export</code> from Google Sheets.'
      );
      return res.status(200).json({ ok: true });
    }

    if (command === '/export') {
      if (records.length === 0) {
        await sendTelegramMessage(token, chatId, 'No registrations to export yet.');
      } else {
        await sendTelegramCsvDocument(
          token,
          chatId,
          buildRegistrationsCsv(records),
          `CyberStan CTF 1.0 — ${records.length} individual competitors`
        );
      }
      return res.status(200).json({ ok: true });
    }

    if (command === '/list') {
      const msgText =
        records.length === 0
          ? `<b>${escapeHtml(CTF_EVENT_META.title)} — Participant List</b>\n\nNo registrations recorded yet.`
          : [
              `<b>${escapeHtml(CTF_EVENT_META.title)} — Participant List (${records.length})</b>`,
              `Venue: ${escapeHtml(CTF_EVENT_META.venue)}`,
              ``,
              ...formatParticipantLines(records),
            ].join('\n');
      await sendTelegramMessage(token, chatId, msgText);
      return res.status(200).json({ ok: true });
    }

    const { trackCounts, levelCounts } = buildSummary(records);
    if (command === '/stats') {
      const lines = [
        `<b>${escapeHtml(CTF_EVENT_META.title)} — Quick Stats</b>`,
        `Venue: ${escapeHtml(CTF_EVENT_META.venue)}`,
        `Event: ${escapeHtml(CTF_EVENT_META.dateLabel)} (${escapeHtml(CTF_EVENT_META.duration)})`,
        `Registration Deadline: ${escapeHtml(CTF_EVENT_META.deadlineLabel)}`,
        ``,
        `• Total Individual Competitors: <b>${records.length}</b>`,
      ];
      if (levelCounts.size > 0) {
        lines.push(
          `• Experience: ${Array.from(levelCounts.entries())
            .map(([lvl, c]) => `${escapeHtml(lvl)}: ${c}`)
            .join(' · ')}`
        );
      }
      if (trackCounts.size > 0) {
        lines.push(
          `• Track Interest: ${Array.from(trackCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .map(([t, c]) => `${escapeHtml(t)}: ${c}`)
            .join(' · ')}`
        );
      }
      await sendTelegramMessage(token, chatId, lines.join('\n'));
      return res.status(200).json({ ok: true });
    }

    // /overall
    const header = [
      `<b>${escapeHtml(CTF_EVENT_META.title)} — Overall Report</b>`,
      `Venue: ${escapeHtml(CTF_EVENT_META.venue)}`,
      `Schedule: ${escapeHtml(CTF_EVENT_META.dateLabel)} · ${escapeHtml(CTF_EVENT_META.duration)}`,
      `Deadline: ${escapeHtml(CTF_EVENT_META.deadlineLabel)}`,
      ``,
      `<b>Summary</b>`,
      `• Individual Competitors: <b>${records.length}</b>`,
    ];
    if (trackCounts.size > 0) {
      header.push(
        `• Tracks: ${Array.from(trackCounts.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([t, c]) => `${escapeHtml(t)} (${c})`)
          .join(' · ')}`
      );
    }
    if (records.length === 0) {
      header.push('', 'No participants registered yet.');
    } else {
      header.push('', `<b>Registered Participants (${records.length})</b>`, ...formatParticipantLines(records));
    }
    await sendTelegramMessage(token, chatId, header.join('\n'));
  }

  return res.status(200).json({ ok: true });
}
