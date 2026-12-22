import assert from 'node:assert/strict';
import test from 'node:test';
import { createNotionFetch, shareInFlight } from '../src/lib/notion-request.ts';

const url = 'https://api.notion.com/v1/data_sources/demo/query';

function simulate(t, results) {
  let now = 0;
  const calls = [];
  t.mock.method(Date, 'now', () => now);
  t.mock.method(Math, 'random', () => 0);
  t.mock.method(globalThis, 'setTimeout', (resolve, ms) => {
    now += ms;
    resolve();
  });
  t.mock.method(globalThis, 'fetch', async () => {
    calls.push(now);
    const next = results.shift();
    if (next instanceof Error) throw next;
    assert.ok(next, 'unexpected extra request');
    return next;
  });
  return { request: createNotionFetch(), calls };
}

function limited(seconds) {
  return new Response(null, { status: 429, headers: { 'Retry-After': String(seconds) } });
}

test('Notion query honors Retry-After before retrying', async (t) => {
  const { request, calls } = simulate(t, [limited(6), new Response()]);
  assert.equal((await request(url, { method: 'POST' })).status, 200);
  assert.deepEqual(calls, [0, 6000]);
});

test('transient network and server failures back off, then stop', async (t) => {
  const { request, calls } = simulate(t, [
    new TypeError('fetch failed'),
    new Response(null, { status: 503 }),
    limited(1),
  ]);
  assert.equal((await request(url)).status, 429);
  assert.deepEqual(calls, [0, 500, 1500]);
});

test('a long cooldown blocks subsequent calls without retrying early', async (t) => {
  const { request, calls } = simulate(t, [limited(60)]);
  assert.equal((await request(url)).status, 429);
  await assert.rejects(request(url), /budget/);
  assert.deepEqual(calls, [0]);
});

test('permanent failures and writes are not retried', async (t) => {
  const { request, calls } = simulate(
    t,
    [401, 403, 404, 503].map((status) => new Response(null, { status })),
  );
  for (const status of [401, 403, 404]) assert.equal((await request(url)).status, status);
  assert.equal((await request(url, { method: 'PATCH' })).status, 503);
  assert.equal(calls.length, 4);
});

test('share only concurrent reads of the same key and release failures', async () => {
  let count = 0;
  const load = shareInFlight(async (key) => {
    if (++count === 1) throw new Error('offline');
    return key;
  });
  const first = load('a');
  assert.equal(load('a'), first);
  assert.equal(await load('b'), 'b');
  await assert.rejects(first, /offline/);
  assert.equal(await load('a'), 'a');
  assert.equal(await load('a'), 'a');
  assert.equal(count, 4);
});
