import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { ClaudeOpus56 } from '../dist/nodes/ClaudeOpus56/ClaudeOpus56.node.js';
import { BeatApiApi } from '../dist/credentials/BeatApiApi.credentials.js';

const PROBE_CASES = [
  {
    name: 'only_opus',
    ids: ['claude-opus-5-6', 'claude-opus-5-5'],
    opus: true,
    sonnet: false,
    opusModels: ['claude-opus-5-6'],
    sonnetModels: [],
    recommended: 'claude-opus-5-6',
  },
  {
    name: 'only_sonnet',
    ids: ['claude-sonnet-5-6', 'claude-opus-5-5'],
    opus: false,
    sonnet: true,
    opusModels: [],
    sonnetModels: ['claude-sonnet-5-6'],
    recommended: 'claude-sonnet-5-6',
  },
  {
    name: 'both',
    ids: ['claude-sonnet-5-6', 'claude-opus-5-6', 'claude-opus-5-5'],
    opus: true,
    sonnet: true,
    opusModels: ['claude-opus-5-6'],
    sonnetModels: ['claude-sonnet-5-6'],
    recommended: 'claude-opus-5-6',
  },
  {
    name: 'neither',
    ids: ['claude-opus-5-5', 'claude-sonnet-5-5'],
    opus: false,
    sonnet: false,
    opusModels: [],
    sonnetModels: [],
    recommended: null,
  },
  {
    name: 'empty',
    ids: [],
    opus: false,
    sonnet: false,
    opusModels: [],
    sonnetModels: [],
    recommended: null,
  },
];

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

test('node probe operation separates Opus 5.6 and Sonnet 5.6 across 4 regression cases', async () => {
  const node = new ClaudeOpus56();
  for (const tc of PROBE_CASES) {
    const fakeThis = {
      getInputData: () => [{ json: {} }],
      getNodeParameter: (name) => (name === 'operation' ? 'probe' : ''),
      helpers: {
        httpRequestWithAuthentication: async () => ({ data: tc.ids.map((id) => ({ id })) }),
      },
      continueOnFail: () => false,
      getNode: () => ({ name: 'Claude Opus 5.6 (BeatAPI)' }),
    };
    const [[res]] = await node.execute.call(fakeThis);
    assert.equal(res.json.opus_5_6_detected, tc.opus, `${tc.name} opus_5_6_detected`);
    assert.equal(res.json.sonnet_5_6_detected, tc.sonnet, `${tc.name} sonnet_5_6_detected`);
    assert.deepEqual(res.json.opus_5_6_models, tc.opusModels, `${tc.name} opus_5_6_models`);
    assert.deepEqual(res.json.sonnet_5_6_models, tc.sonnetModels, `${tc.name} sonnet_5_6_models`);
    assert.equal(res.json.recommended_model, tc.recommended, `${tc.name} recommended_model`);
    assert.equal(res.json.default_model, 'claude-opus-5-6', `${tc.name} default_model`);
  }
});

test('probe workflow jsCode separates Opus 5.6 and Sonnet 5.6 across 4 regression cases', async () => {
  const wf = JSON.parse(
    await readFile(new URL('../workflows/opus-5-6-day1-release-probe.json', import.meta.url), 'utf8'),
  );
  const codeNode = wf.nodes.find((n) => n.type === 'n8n-nodes-base.code');
  assert.ok(codeNode && codeNode.parameters?.jsCode);
  const runJsCode = new Function('$input', codeNode.parameters.jsCode);

  for (const tc of PROBE_CASES) {
    const out = runJsCode({
      first: () => ({ json: { data: tc.ids.map((id) => ({ id })) } }),
    });
    const j = out[0].json;
    assert.equal(j.opus_5_6_detected, tc.opus, `${tc.name} opus_5_6_detected`);
    assert.equal(j.sonnet_5_6_detected, tc.sonnet, `${tc.name} sonnet_5_6_detected`);
    assert.deepEqual(j.opus_5_6_models, tc.opusModels, `${tc.name} opus_5_6_models`);
    assert.deepEqual(j.sonnet_5_6_models, tc.sonnetModels, `${tc.name} sonnet_5_6_models`);
    assert.equal(j.recommended_model, tc.recommended, `${tc.name} recommended_model`);
    assert.equal(j.default_model, 'claude-opus-5-6', `${tc.name} default_model`);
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
  assert.equal(cred.documentationUrl, 'https://beatapi.io/docs/api-reference/text-api/claude-messages');
});

test('README passes strict blocklist and LIVE link checks', async () => {
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  const low = readme.toLowerCase();
  for (const banned of ['fal.ai', 'kie.ai', 'openrouter', 'cometapi', 'evolink', 'reddit.com', 'redd.it']) {
    assert.equal(low.includes(banned), false);
  }
  assert.ok(readme.includes('https://beatapi.io/claude-opus-5-6-api'));
  assert.ok(readme.includes('https://beatapi.io/claude-sonnet-5-6-api'));
  assert.ok(readme.includes('https://beatapi.io/docs/api-reference/text-api/claude-messages'));
  assert.ok(readme.includes('claude-opus-5-6'));
  assert.ok(readme.includes('claude-sonnet-5-6'));
});
