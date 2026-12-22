import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, unlinkSync, rmdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const dir = mkdtempSync(join(tmpdir(), 'notion-check-'));
const log = join(dir, 'calls');
writeFileSync(log, '');
const calls = () => readFileSync(log, 'utf8').split('\n').filter(Boolean).length;
const fixture = new URL('./fixtures/notion-rate-limit.mjs', import.meta.url);
const nextCLI = createRequire(import.meta.url).resolve('next/dist/bin/next');
Object.assign(process.env, {
  NODE_ENV: 'production',
  NOTION_DATABASE_ID: 'test-' + crypto.randomUUID(),
  NOTION_TOKEN: 'test',
  NOTION_TEST_LOG: log,
});

try {
  const build = spawnSync(process.execPath, [nextCLI, 'build'], {
    stdio: 'inherit',
    env: { ...process.env, NODE_OPTIONS: '--import=' + fixture.href },
  });
  assert.equal(build.status, 0);
  assert.equal(calls(), 0, 'build must not contact Notion');

  await import(fixture.href);
  const { default: next } = await import('next');
  const app = next({ dev: false });
  const handle = app.getRequestHandler();
  const server = createServer((req, res) => handle(req, res));
  try {
    await app.prepare();
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const base = 'http://127.0.0.1:' + server.address().port;
    const home = await fetch(base);
    assert.equal(home.status, 200);
    const html = await home.text();
    assert.match(html, /<h1/);
    assert.match(html, /최근 글을 불러오지 못했어요/);
    assert.equal(calls(), 3, 'expected one request and two retries');
    const sitemap = await fetch(base + '/sitemap.xml');
    assert.ok(sitemap.status >= 500, 'failed sitemap must not serve a partial list');
    console.log('PASS: build made zero Notion requests, home survived 429, sitemap failed safely.');
  } finally {
    server.close();
    await app.close();
  }
} finally {
  unlinkSync(log);
  rmdirSync(dir);
}
