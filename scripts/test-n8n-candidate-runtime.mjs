import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';

const run = promisify(execFile);
const temp = await mkdtemp(join(tmpdir(), 'evolution-n8n-fixture-'));
const requests = [];
// Only this loopback mock is used. It never connects to Evolution or WhatsApp.
const server = createServer(async (req, res) => {
  let payload = '';
  for await (const chunk of req) payload += chunk;
  requests.push({ method: req.method, path: req.url, body: JSON.parse(payload || '{}'), keyMatches: req.headers.apikey === 'fixture-only-not-a-real-key' });
  res.writeHead(201, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ status: 'PENDING', key: { id: 'synthetic-only' } }));
});
await new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', resolve);
});
const address = server.address();
const env = {
  ...process.env,
  N8N_USER_FOLDER: temp,
  DB_TYPE: 'sqlite',
  N8N_DIAGNOSTICS_ENABLED: 'false',
  N8N_VERSION_NOTIFICATIONS_ENABLED: 'false',
  N8N_TEMPLATES_ENABLED: 'false',
  N8N_ENFORCE_SETTINGS_FILE_PERMISSIONS: 'true',
  N8N_RUNNERS_ENABLED: 'false',
  N8N_SSRF_PROTECTION_ENABLED: 'false',
};
const cli = async (...args) => {
  try {
    const result = await run('n8n', args, { env, timeout: 120000, maxBuffer: 8 * 1024 * 1024 });
    console.log('CLI_OK', args[0]);
    return result.stdout;
  } catch (error) {
    console.error('CLI_FAIL', args[0], error.code, error.stdout, error.stderr);
    throw error;
  }
};
const credentialId = 'FixtureCred00001';
const credentials = [{
  id: credentialId, name: 'Isolated mock Evolution', type: 'evolutionApi',
  data: { 'server-url': 'http://127.0.0.1:' + address.port, apikey: 'fixture-only-not-a-real-key' },
}];
const workflow = (id, options) => ({
  id, name: 'Synthetic video ' + id, active: false, settings: { executionOrder: 'v1' },
  nodes: [
    { id: 'manual', name: 'Manual Trigger', type: 'n8n-nodes-base.manualTrigger', typeVersion: 1, position: [0, 0], parameters: {} },
    { id: 'video', name: 'Send Video', type: 'CUSTOM.evolutionApiBaileys7', typeVersion: 1, position: [200, 0],
      credentials: { evolutionApi: { id: credentialId, name: credentials[0].name } },
      parameters: { resource: 'messages-api', operation: 'send-video', instanceName: 'fixture-instance', remoteJid: '15551234567@s.whatsapp.net',
        media: 'https://example.invalid/video.mp4', settingsTemplateId: 'fixture-template', options_message: options } },
  ],
  connections: { 'Manual Trigger': { main: [[{ node: 'Send Video', type: 'main', index: 0 }]] } },
});
try {
  console.log('N8N_VERSION', (await cli('--version')).trim());
  const credPath = join(temp, 'credentials.json');
  const workflowsPath = join(temp, 'workflows.json');
  const workflows = [
    workflow('FixtureLegacy001', {}),
    workflow('FixtureGif000001', { gifPlayback: true, gifAttribution: 2 }),
    workflow('FixtureGif000002', { gifPlayback: false, gifAttribution: 0 }),
  ];
  await writeFile(credPath, JSON.stringify(credentials), { mode: 0o600 });
  await writeFile(workflowsPath, JSON.stringify(workflows));
  await cli('import:credentials', '--input=' + credPath);
  await cli('import:workflow', '--input=' + workflowsPath);
  for (const w of workflows) await cli('execute', '--id=' + w.id);
  assert.equal(requests.length, 3);
  for (const request of requests) {
    assert.equal(request.method, 'POST');
    assert.equal(request.path, '/message/sendMedia/fixture-instance');
    assert.equal(request.keyMatches, true);
    assert.equal(request.body.settingsTemplateId, 'fixture-template');
    assert.equal(request.body.mediatype, 'video');
  }
  assert(!Object.hasOwn(requests[0].body, 'gifPlayback'));
  assert(!Object.hasOwn(requests[0].body, 'gifAttribution'));
  assert.equal(requests[1].body.gifPlayback, true);
  assert.equal(requests[1].body.gifAttribution, 2);
  assert.equal(requests[2].body.gifPlayback, false);
  assert.equal(requests[2].body.gifAttribution, 0);
  console.log('N8N_RUNTIME_PASS: 3 isolated workflows, exact HTTP request contracts');
} finally {
  await new Promise(resolve => server.close(resolve));
  await rm(temp, { recursive: true, force: true });
}
