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

// Snapshot schemas are copied from the exact API draft SHA in each fixture.
const Ajv = require('ajv');
const contract = require('../test/fixtures/interactive-response-contract.json');
const receiptContract = require('../test/fixtures/receipt-contract.json');
const ajv = new Ajv({ allErrors: true });
const requestValid = ajv.compile(contract.request);
const responseValid = ajv.compile(contract.response);
assert.equal(requestValid({ messageId: 'archive_123' }), true);
assert.equal(requestValid({ messageId: 'bad/id' }), false);
assert.equal(requestValid({ messageId: 'archive_123', live: true }), false);
assert.equal(responseValid(result.json.data), true, JSON.stringify(responseValid.errors));
assert.equal(responseValid({ method: 'getInteractiveResponse', result: { messageId: 'archive_123', response: null, parentMessageId: 'outgoing_1' } }), false);
const receiptValid = ajv.compile({ $ref: '#/components/schemas/Receipt', components: { schemas: receiptContract.schemas } });
assert.equal(receiptValid({ key: { remoteJid: '15551234567@s.whatsapp.net', id: 'TEST', fromMe: true }, receipt: { userJid: '15551234567@s.whatsapp.net', playedTimestamp: 1760000001 } }), true, JSON.stringify(receiptValid.errors));
assert.equal(receiptValid({ key: { remoteJid: '15551234567@s.whatsapp.net', id: 'TEST', fromMe: true }, receipt: { playedTimestamp: 'invalid' } }), false);
console.log('pinned request, response and played receipt contract smoke passed');
