import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { getPrivacyExceptions } = require('../dist/nodes/EvolutionApi/execute/messages/getPrivacyExceptions.js');
let request;
const params = { privacyExceptionsInstanceName: 'demo', privacyExceptionsCategory: 'status', live: true };
const ef = {
  getNode: () => ({ name: 'Synthetic', type: 'test', typeVersion: 1, position: [0, 0], parameters: params }),
  getNodeParameter: (key, _index, fallback) => params[key] ?? fallback,
  getCredentials: async () => ({ 'server-url': 'https://example.invalid', apikey: 'synthetic' }),
  helpers: { request: async options => { request = options; return { method: 'fetchPrivacyExceptions', result: { category: 'status', exceptions: [] } }; } },
};
await getPrivacyExceptions(ef);
assert.equal(request.uri, 'https://example.invalid/baileys/account/fetchPrivacyExceptions/demo');
assert.deepEqual(request.body, { category: 'status' });
assert.equal(request.qs, undefined);
params.privacyExceptionsCategory = 'unknown'; request = undefined;
await assert.rejects(() => getPrivacyExceptions(ef), /privacy category/);
assert.equal(request, undefined);
console.log('privacy exceptions smoke passed');
