import { useCallback, useEffect, useState } from 'react';
import { api } from '../../shared/api/client.ts';

export interface Me { email: string; isStaff: boolean; passkeys: number }
export type SessionState =
  | { status: 'loading' }
  | { status: 'anon' }
  | { status: 'user'; user: Me }
  | { status: 'offline'; message: string };

export function useSession() {
  const [state, setState] = useState<SessionState>({ status: 'loading' });
  const refresh = useCallback(async () => {
    try {
      const r = await api<{ user: Me | null }>('/api/me');
      setState(r.user ? { status: 'user', user: r.user } : { status: 'anon' });
    } catch (err) {
      setState({ status: 'offline', message: (err as Error).message });
    }
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  return { state, refresh };
}
