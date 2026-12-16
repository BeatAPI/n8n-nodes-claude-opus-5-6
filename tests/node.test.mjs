import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

test('all three n8n workflows parse as valid JSON targeting api.beatapi.io', async () => {
  const dir = new URL('../workflows', import.meta.url).pathname;
  const files = (await readdir(dir)).filter((f) => f.endsWith('.json'));
  assert.equal(files.length, 3);
  for (const f of files) {
    const raw = await readFile(join(dir, f), 'utf8');
    const obj = JSON.parse(raw);
    assert.ok(Array.isArray(obj.nodes) && obj.nodes.length >= 3);
    assert.ok(raw.includes('https://api.beatapi.io/v1/'));
  }
});

test('README passes strict blocklist and whitelist checks', async () => {
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  const low = readme.toLowerCase();
  for (const banned of ['fal.ai', 'kie.ai', 'openrouter', 'cometapi', 'evolink', 'reddit.com', 'redd.it']) {
    assert.equal(low.includes(banned), false);
  }
  assert.ok(readme.includes('https://beatapi.io/claude-opus-5-5-api'));
});
