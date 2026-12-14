import { appendFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

export interface MailMessage { to: string; subject: string; text: string; at: string }
export interface Mailer {
  send(msg: Omit<MailMessage, 'at'>): Promise<void>;
  /** Dev/test only: last messages (never exposed in production). */
  outbox(): MailMessage[];
}

/** Development mailer: appends to a local gitignored file and keeps a short in-memory outbox.
 *  No email leaves the machine. A real provider needs credentials + authorization. */
export function createDevMailer(file: string | null): Mailer {
  const box: MailMessage[] = [];
  return {
    async send(m) {
      const msg = { ...m, at: new Date().toISOString() };
      box.push(msg);
      if (box.length > 50) box.shift();
      if (file) {
        await mkdir(dirname(file), { recursive: true });
        await appendFile(file, JSON.stringify(msg) + '\n', { mode: 0o600 });
      }
    },
    outbox: () => [...box],
  };
}

export function createDisabledMailer(): Mailer {
  return {
    async send() { throw new Error('mail transport not configured'); },
    outbox: () => [],
  };
}
