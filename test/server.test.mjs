import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import test from 'node:test';

test('beatapi-seedance-2-6-mcp stdio initialize, tools/list, and zero-key specs tool pass', async () => {
  const child = spawn(process.execPath, ['dist/index.js'], {
    stdio: ['pipe', 'pipe', 'pipe'],
    env: { ...process.env, BEATAPI_API_KEY: '' },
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
    assert.equal(init.result.serverInfo.name, "beatapi-seedance-2-6-mcp");
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} }) + '\n');
    const list = await call('tools/list');
    assert.ok(list.result.tools.length >= 5);
    const specs = await call('tools/call', { name: 'seedance26_compare_specs', arguments: {} });
    assert.equal(specs.result.isError, undefined);
    const parsed = JSON.parse(specs.result.content[0].text);
    assert.equal(parsed.defaultModel, "seedance-2.5");
    assert.equal(parsed.seedance26.flagship.byteplusModelId, "dreamina-seedance-2-6-261215");
    assert.equal(parsed.seedance26.flagship.publicModelId, null);
    assert.deepEqual(parsed.seedance26.flagship.durationSeconds, { min: 4, max: 30 });
    assert.deepEqual(parsed.seedance26.flagship.resolutions, ['720p', '1080p', '4K']);
    assert.equal(parsed.seedance26.flagship.supports480p, false);
    assert.equal(parsed.seedance26.flagship.maxReferences, 50);
    assert.equal(parsed.seedance26.flash.byteplusModelId, "dreamina-seedance-2-6-flash-261215");
    assert.equal(parsed.seedance26.flash.publicModelId, null);
    assert.deepEqual(parsed.seedance26.flash.durationSeconds, { min: 4, max: 30 });
    assert.deepEqual(parsed.seedance26.flash.resolutions, ['720p', '1080p']);
    assert.equal(parsed.seedance26.flash.supports480p, false);
    assert.equal(parsed.seedance26.flash.maxReferences, 20);
    const s25 = parsed.baselines.find(b => b.id === 'seedance-2.5');
    assert.ok(s25.resolutions.includes('480p'));
    const happy = parsed.baselines.find(b => b.id === 'happywan');
    assert.deepEqual([happy.seconds, happy.references], [45, 70]);
    assert.match(parsed.boundaries.longTake45sAnd70Refs, /HappyWan/);
    assert.match(parsed.boundaries.lowCost480pDrafts, /Seedance 2\.5/);
    const excessive = await call('tools/call', { name: 'seedance26_text_to_video', arguments: { prompt: 'Orbit', model: 'seedance-2.5', duration: 45 } });
    assert.equal(excessive.result.isError, true);
    assert.match(excessive.result.content[0].text, /30 seconds/);

  } finally {
    child.kill('SIGTERM');
  }
});
