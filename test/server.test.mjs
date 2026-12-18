import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import http from 'node:http';
import test from 'node:test';

test('beatapi-seedance-2-6-mcp stdio initialize, tools/list, zero-key LIVE specs, and mock create/poll pass', async () => {
  // Local mock BeatAPI server to verify exact POST /v1/videos/tasks & GET /v1/tasks/{id}
  const seen = [];
  const mockServer = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const bodyText = Buffer.concat(chunks).toString('utf8');
    seen.push({ method: req.method, url: req.url, body: bodyText ? JSON.parse(bodyText) : null });
    if (req.method === 'POST' && req.url === '/v1/videos/tasks') {
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ data: { id: 'task_26_mock', status: 'queued', model: JSON.parse(bodyText).model } }));
      return;
    }
    if (req.method === 'GET' && req.url === '/v1/tasks/task_26_mock') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ data: { id: 'task_26_mock', status: 'succeeded', model: 'seedance-2.6', output: { url: 'https://cdn.beatapi.io/mock.mp4' } } }));
      return;
    }
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: { message: 'not found' } }));
  });
  await new Promise((resolve) => mockServer.listen(0, '127.0.0.1', resolve));
  const { port } = mockServer.address();

  const child = spawn(process.execPath, ['dist/index.js'], {
    stdio: ['pipe', 'pipe', 'pipe'],
    env: {
      ...process.env,
      BEATAPI_API_KEY: 'sk-test-local',
      BEATAPI_BASE_URL: `http://127.0.0.1:${port}`,
    },
  });
  let buf = '';
  const pending = new Map();
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk) => {
    buf += chunk;
    const lines = buf.split('\n');
    buf = lines.pop() ?? '';
    for (const line of lines) {
      if (!line.trim()) continue;
      const msg = JSON.parse(line);
      if (msg.id !== undefined && pending.has(msg.id)) {
        const fn = pending.get(msg.id);
        pending.delete(msg.id);
        fn(msg);
      }
    }
  });
  let id = 1;
  const call = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const reqId = id++;
      const t = setTimeout(() => reject(new Error('timeout ' + method)), 8000);
      pending.set(reqId, (msg) => { clearTimeout(t); resolve(msg); });
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: reqId, method, params }) + '\n');
    });
  try {
    const init = await call('initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } });
    assert.equal(init.result.serverInfo.name, 'beatapi-seedance-2-6-mcp');
    assert.equal(init.result.serverInfo.version, '0.1.2');
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} }) + '\n');

    const list = await call('tools/list');
    assert.ok(list.result.tools.length >= 8);

    const specs = await call('tools/call', { name: 'seedance26_compare_specs', arguments: {} });
    assert.equal(specs.result.isError, undefined);
    const parsed = JSON.parse(specs.result.content[0].text);
    assert.equal(parsed.defaultModel, 'seedance-2.6');
    assert.equal(parsed.seedance26.flagship.publicModelId, 'seedance-2.6');
    assert.equal(parsed.seedance26.flagship.beatapiStatus, 'live');
    assert.equal(parsed.seedance26.flagship.pricingUsd8s['720p'], 1.570248);
    assert.equal(parsed.seedance26.flagship.pricingUsd8s['4K_v2v'], 7.73388);
    assert.equal(parsed.seedance26.flash.publicModelId, 'seedance-2.6-flash');
    assert.equal(parsed.seedance26.flash.beatapiStatus, 'live');
    assert.equal(parsed.seedance26.flash.pricingUsd8s['720p'], 1.028304);
    assert.equal(parsed.seedance26.flash.pricingUsd8s['1080p_v2v'], 3.1185);
    assert.deepEqual(parsed.seedance26.flagship.resolutions, ['720p', '1080p', '4K']);
    assert.deepEqual(parsed.seedance26.flash.resolutions, ['720p', '1080p']);

    // Validation checks: reject 480p on 2.6, reject 4K on 2.6-flash, reject >30s on 2.5
    const bad480 = await call('tools/call', { name: 'seedance26_text_to_video', arguments: { prompt: 'Test', model: 'seedance-2.6', resolution: '480p' } });
    assert.equal(bad480.result.isError, true);
    assert.match(bad480.result.content[0].text, /480p/);

    const bad4kFlash = await call('tools/call', { name: 'seedance26_text_to_video', arguments: { prompt: 'Test', model: 'seedance-2.6-flash', resolution: '4K' } });
    assert.equal(bad4kFlash.result.isError, true);
    assert.match(bad4kFlash.result.content[0].text, /seedance-2\.6-flash/);

    const excessive25 = await call('tools/call', { name: 'seedance26_text_to_video', arguments: { prompt: 'Orbit', model: 'seedance-2.5', duration: 45 } });
    assert.equal(excessive25.result.isError, true);
    assert.match(excessive25.result.content[0].text, /30 seconds/);

    // End-to-end LIVE create + poll against mock server
    const created = await call('tools/call', {
      name: 'seedance26_text_to_video',
      arguments: { prompt: 'Kowloon alley tracking shot', model: 'seedance-2.6', duration: 8, resolution: '1080p', aspect_ratio: '16:9' },
    });
    assert.equal(created.result.isError, undefined);
    const createdObj = JSON.parse(created.result.content[0].text);
    assert.equal(createdObj.task_id, 'task_26_mock');
    assert.equal(seen[0].method, 'POST');
    assert.equal(seen[0].url, '/v1/videos/tasks');
    assert.equal(seen[0].body.model, 'seedance-2.6');

    const polled = await call('tools/call', { name: 'seedance26_get_task', arguments: { task_id: 'task_26_mock' } });
    assert.equal(polled.result.isError, undefined);
    const polledObj = JSON.parse(polled.result.content[0].text);
    assert.equal(polledObj.status, 'succeeded');
    assert.equal(polledObj.video_url, 'https://cdn.beatapi.io/mock.mp4');
    assert.equal(seen[1].method, 'GET');
    assert.equal(seen[1].url, '/v1/tasks/task_26_mock');
  } finally {
    child.kill('SIGTERM');
    mockServer.close();
  }
});
