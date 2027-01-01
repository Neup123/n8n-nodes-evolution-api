import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { eventsFields } = require('../dist/nodes/EvolutionApi/properties/events.fields.js');
const root = process.argv[2];
if (!root) throw new Error('Provide the API checkout path');
const source = await readFile(`${root}/src/api/integrations/event/event.controller.ts`, 'utf8');
const match = source.match(/public static readonly events = \[([\s\S]*?)\];/);
if (!match) throw new Error('API event catalog not found');
const expected = new Set([...match[1].matchAll(/'([A-Z_]+)'/g)].map(entry => entry[1]));
const excluded = new Set(['CREDS_UPDATE', 'MESSAGING_HISTORY_SET']);
const legacy = new Set(['GROUP_UPDATE']);
for (const name of ['webhookEvents', 'rabbitMQEvents']) {
  const field = eventsFields.find(item => item.name === name);
  assert.ok(field, `Missing ${name}`);
  const values = field.options.map(option => option.value);
  assert.equal(new Set(values).size, values.length, `${name}: duplicate option`);
  for (const value of expected) if (!excluded.has(value)) assert.ok(values.includes(value), `${name}: missing ${value}`);
  for (const value of values) assert.ok(expected.has(value) || legacy.has(value), `${name}: unsupported ${value}`);
  for (const value of excluded) assert.ok(!values.includes(value), `${name}: sensitive event needs separate review: ${value}`);
  assert.deepEqual(field.default, []);
}
console.log('event catalog coverage matches API with reviewed omissions');
