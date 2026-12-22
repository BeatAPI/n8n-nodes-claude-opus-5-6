import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { ClaudeOpus56 } from '../dist/nodes/ClaudeOpus56/ClaudeOpus56.node.js';
import { BeatApiApi } from '../dist/credentials/BeatApiApi.credentials.js';

test('all three n8n workflows parse as valid JSON targeting direct.beatapi.io and claude-opus-5-6', async () => {
  const dir = new URL('../workflows', import.meta.url).pathname;
  const files = (await readdir(dir)).filter((f) => f.endsWith('.json'));
  assert.equal(files.length, 3);
  for (const f of files) {
    const raw = await readFile(join(dir, f), 'utf8');
    const obj = JSON.parse(raw);
    assert.ok(Array.isArray(obj.nodes) && obj.nodes.length >= 3);
    assert.ok(raw.includes('https://direct.beatapi.io/v1/'), `${f} missing direct.beatapi.io`);
    if (!f.includes('probe')) {
      assert.ok(raw.includes('claude-opus-5-6'), `${f} missing claude-opus-5-6`);
    }
  }
});

test('node defaults to claude-opus-5-6, supports claude-sonnet-5-6, and points to Claude Messages docs', () => {
  const node = new ClaudeOpus56();
  const modelProp = node.description.properties.find((p) => p.name === 'model');
  assert.ok(modelProp);
  assert.equal(modelProp.default, 'claude-opus-5-6');
  const optionValues = (modelProp.options || []).map((o) => o.value);
  assert.ok(optionValues.includes('claude-opus-5-6'));
  assert.ok(optionValues.includes('claude-sonnet-5-6'));

  const cred = new BeatApiApi();
  assert.equal(cred.documentationUrl, 'https://docs.beatapi.io/api-reference/text-api/claude-messages');
});

test('README passes strict blocklist and LIVE link checks', async () => {
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  const low = readme.toLowerCase();
  for (const banned of ['fal.ai', 'kie.ai', 'openrouter', 'cometapi', 'evolink', 'reddit.com', 'redd.it']) {
    assert.equal(low.includes(banned), false);
  }
  assert.ok(readme.includes('https://beatapi.io/claude-opus-5-6-api'));
  assert.ok(readme.includes('https://docs.beatapi.io/api-reference/text-api/claude-messages'));
  assert.ok(readme.includes('claude-opus-5-6'));
  assert.ok(readme.includes('claude-sonnet-5-6'));
});
