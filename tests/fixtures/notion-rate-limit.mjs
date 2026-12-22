// Preload in build and server subprocesses only. Do not contact the live workspace.
import { appendFileSync } from 'node:fs';

const original = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.hostname !== 'api.notion.com') return original(input, init);
  if (process.env.NOTION_TEST_LOG) appendFileSync(process.env.NOTION_TEST_LOG, '429\n');
  return Response.json(
    { object: 'error', status: 429, code: 'rate_limited', message: 'Test rate limit' },
    { status: 429, headers: { 'Retry-After': '1' } },
  );
};
