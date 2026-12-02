import type { IncomingMessage, ServerResponse } from 'node:http';

export interface VercelRequest extends IncomingMessage {
  body: any;
  query: Record<string, string | string[]>;
  cookies: Record<string, string>;
  headers: Record<string, string>;
  ip?: string;
}

export interface VercelResponse extends ServerResponse {
  status: (statusCode: number) => VercelResponse;
  json: (jsonBody: any) => VercelResponse;
  send: (body: any) => VercelResponse;
}

export const CTF_EVENT_META = {
  id: 'cyberstan-ctf-1',
  title: 'CyberStan CTF 1.0',
  dateLabel: 'December 20, 2026',
  duration: '4 Hours',
  venue: 'Angren Specialized School',
  deadlineLabel: 'December 18, 2026',
  deadlineIso: '2026-12-18T23:59:59+05:00',
} as const;

export function cleanEnv(val?: string): string {
  if (!val) return '';
  return val.trim().replace(/^["']|["']$/g, '').trim();
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function isSafeExternalHttpsUrl(rawUrl: string): URL | null {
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

export function getTelegramBotToken(): string {
  return cleanEnv(process.env.TELEGRAM_BOT_TOKEN).replace(/^bot/i, '');
}

export function getAuthorizedTelegramChatIds(): string[] {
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

export async function sendTelegramMessage(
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

export async function sendTelegramCsvDocument(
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
