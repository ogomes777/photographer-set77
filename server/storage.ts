import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import { join, resolve, sep } from 'node:path';

/** Private object storage. Keys are server-generated (`<bucket>/<uuid>.<ext>`), never user input
 *  and never PII. Local filesystem in dev; a private Supabase Storage bucket adapter is planned. */
export interface Storage {
  put(key: string, data: Buffer): Promise<void>;
  get(key: string): Promise<Buffer>;
  stream(key: string): Promise<{ body: ReadableStream; size: number }>;
}

const KEY = /^(originals|delivery|previews)\/[0-9a-f-]{36}\.(jpg|png|webp|tif)$/;

export function createLocalStorage(root: string): Storage {
  const base = resolve(root);
  const path = (key: string) => {
    if (!KEY.test(key)) throw new Error('invalid storage key');
    const p = resolve(join(base, key));
    if (!p.startsWith(base + sep)) throw new Error('invalid storage key');
    return p;
  };
  return {
    async put(key, data) {
      const p = path(key);
      await mkdir(resolve(p, '..'), { recursive: true, mode: 0o700 });
      await writeFile(p, data, { mode: 0o600, flag: 'wx' });
    },
    get: (key) => readFile(path(key)),
    async stream(key) {
      const p = path(key);
      const { size } = await stat(p);
      return { body: Readable.toWeb(createReadStream(p)) as ReadableStream, size };
    },
  };
}
