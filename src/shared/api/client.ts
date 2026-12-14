/** Same-origin JSON client for the private API. Cookies are HttpOnly; nothing secret is kept in JS. */
export class ApiFailure extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function api<T>(path: string, init: { method?: string; json?: unknown; body?: BodyInit; signal?: AbortSignal } = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  let body = init.body;
  if (init.json !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(init.json); }
  let res: Response;
  try {
    res = await fetch(path, { method: init.method ?? (body ? 'POST' : 'GET'), headers, body, credentials: 'same-origin', signal: init.signal, cache: 'no-store' });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new ApiFailure(0, 'network', 'Sem conexão com o servidor. Verifique a rede e tente de novo.');
  }
  const data = (res.headers.get('content-type') ?? '').includes('json') ? await res.json().catch(() => null) : null;
  if (!res.ok) {
    const d = (data ?? {}) as { error?: string; message?: string };
    throw new ApiFailure(res.status, d.error ?? 'error', d.message ?? (res.status === 404 ? 'Serviço indisponível neste ambiente.' : 'Algo deu errado. Tente novamente.'));
  }
  return data as T;
}

export const brl = (cents: number, locale: 'pt' | 'en' = 'pt') =>
  (cents / 100).toLocaleString(locale === 'pt' ? 'pt-BR' : 'en-US', { style: 'currency', currency: 'BRL' });

export function newIdempotencyKey(): string {
  const a = new Uint8Array(16);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');
}
