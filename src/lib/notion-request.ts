import type { SupportedFetch } from '@notionhq/client/build/src/fetch-types';

const MAX_ATTEMPTS = 3;
const REQUEST_BUDGET_MS = 15_000;
const RETRYABLE = new Set([429, 500, 502, 503, 504]);

export function createNotionFetch(): SupportedFetch {
  let blockedUntil = 0;

  return async (url, init) => {
    // Notion uses POST for read-only database queries. Never replay writes.
    const read =
      !init?.method ||
      init.method === 'GET' ||
      (init.method === 'POST' && new URL(url).pathname.endsWith('/query'));
    if (!read) return fetch(url, init);

    const deadline = Date.now() + REQUEST_BUDGET_MS;
    let nextAttempt = 0;
    for (let attempt = 1; ; attempt++) {
      // Another read may have extended the cooldown while this one was asleep.
      while (Math.max(nextAttempt, blockedUntil) > Date.now()) {
        const delay =
          Math.max(nextAttempt, blockedUntil) - Date.now() + Math.floor(Math.random() * 250);
        if (Date.now() + delay >= deadline)
          throw new Error('Notion rate limit exceeds request budget');
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
      const remaining = deadline - Date.now();
      if (remaining <= 0) throw new Error('Notion request budget exceeded');

      let response: Response;
      const backoff = 500 * 2 ** (attempt - 1);
      try {
        response = await fetch(url, {
          ...init,
          signal: AbortSignal.timeout(remaining),
          cache: 'no-store',
        });
      } catch (error) {
        if (attempt >= MAX_ATTEMPTS || !(error instanceof TypeError)) throw error;
        nextAttempt = Date.now() + backoff;
        continue;
      }
      if (!RETRYABLE.has(response.status)) return response;
      const seconds = Number(response.headers.get('retry-after'));
      const delay = Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : backoff;
      nextAttempt = Date.now() + delay;
      if (response.status === 429) blockedUntil = Math.max(blockedUntil, nextAttempt);
      if (attempt >= MAX_ATTEMPTS || nextAttempt >= deadline) return response;
      await response.body?.cancel();
    }
  };
}

export const notionFetch = createNotionFetch();

export function shareInFlight<T>(load: (key: string) => Promise<T>) {
  const pending = new Map<string, Promise<T>>();
  return (key: string) => {
    const current = pending.get(key);
    if (current) return current;
    const request = load(key).finally(() => pending.delete(key));
    pending.set(key, request);
    return request;
  };
}
