import pg from 'pg';

export type Role = 'ps_client' | 'ps_staff' | 'ps_auth' | 'ps_system';
export type Tx = pg.PoolClient;

export interface Db {
  pool: pg.Pool;
  /** Runs fn in a transaction as `role`, with ps.user_id (and optional extras) set locally. */
  tx<T>(role: Role, userId: string | null, fn: (c: Tx) => Promise<T>, extra?: Record<string, string>): Promise<T>;
  close(): Promise<void>;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const ROLES: ReadonlySet<Role> = new Set(['ps_client', 'ps_staff', 'ps_auth', 'ps_system']);

export function createDb(connectionString: string, max = 10): Db {
  const pool = new pg.Pool({ connectionString, max, statement_timeout: 10_000, idle_in_transaction_session_timeout: 15_000 });
  return {
    pool,
    async tx(role, userId, fn, extra = {}) {
      if (!ROLES.has(role)) throw new Error('unknown role');
      if (userId !== null && !UUID.test(userId)) throw new Error('invalid user id');
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(`SET LOCAL ROLE ${role}`);
        await client.query("SELECT set_config('ps.user_id', $1, true)", [userId ?? '']);
        for (const [k, v] of Object.entries(extra)) {
          if (!/^ps\.[a-z_]+$/.test(k)) throw new Error('invalid setting');
          await client.query('SELECT set_config($1, $2, true)', [k, v]);
        }
        const out = await fn(client);
        await client.query('COMMIT');
        return out;
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        throw err;
      } finally {
        client.release();
      }
    },
    close: () => pool.end(),
  };
}

export const isUuid = (v: unknown): v is string => typeof v === 'string' && UUID.test(v);
