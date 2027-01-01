import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { getInteractiveResponse } = require('../dist/nodes/EvolutionApi/execute/messages/getInteractiveResponse.js');

let request;
const params = { interactiveInstanceName: 'synthetic instance', interactiveMessageId: 'archive_123', live: true };
const response = { method: 'getInteractiveResponse', result: { messageId: 'archive_123', response: { type: 'native_flow', name: 'quick_reply', id: 'choice-1' }, parentMessageId: 'outgoing_1' } };
const ef = {
  getNode: () => ({ name: 'Synthetic', type: 'test', typeVersion: 1, position: [0, 0], parameters: params }),
  getNodeParameter: (key, _index, fallback) => params[key] ?? fallback,
  getCredentials: async () => ({ 'server-url': 'https://example.invalid', apikey: 'synthetic-key' }),
  helpers: { request: async (options) => { request = options; return response; } },
};
const result = await getInteractiveResponse(ef);
assert.equal(request.uri, 'https://example.invalid/baileys/messages/getInteractiveResponse/synthetic%20instance');
assert.equal(request.method, 'POST');
assert.deepEqual(request.body, { messageId: 'archive_123' });
assert.equal(request.qs, undefined);
assert.deepEqual(result.json.data, response);
params.interactiveMessageId = 'bad/id';
request = undefined;
await assert.rejects(() => getInteractiveResponse(ef), /Archived Message ID/);
assert.equal(request, undefined);
params.interactiveMessageId = 'archive_123';
params.interactiveInstanceName = ' ';
await assert.rejects(() => getInteractiveResponse(ef), /Instance Name/);
console.log('interactive response synthetic request/response smoke passed');
