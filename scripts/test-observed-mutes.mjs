import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { getObservedStatusMutes } = require('../dist/nodes/EvolutionApi/execute/messages/getObservedStatusMutes.js');
let request;
const params = { statusMutesInstanceName: 'demo', live: true };
const ef = {
  getNode: () => ({ name: 'Synthetic', type: 'test', typeVersion: 1, position: [0, 0], parameters: params }),
  getNodeParameter: (key, _index, fallback) => params[key] ?? fallback,
  getCredentials: async () => ({ 'server-url': 'https://example.invalid', apikey: 'synthetic' }),
  helpers: { request: async options => { request = options; return { method: 'getObservedStatusMutes', result: { observations: [] } }; } },
};
const value = await getObservedStatusMutes(ef);
assert.equal(request.uri, 'https://example.invalid/baileys/account/getObservedStatusMutes/demo');
assert.deepEqual(request.body, {});
assert.equal(request.qs, undefined);
assert.deepEqual(value.json.data.result.observations, []);
params.statusMutesInstanceName = ' ';
await assert.rejects(() => getObservedStatusMutes(ef), /Instance Name/);
console.log('observed mutes smoke passed');
