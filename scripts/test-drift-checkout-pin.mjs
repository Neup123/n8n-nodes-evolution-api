import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const workflow=await readFile('.github/workflows/pull-request.yml','utf8');
const checker=await readFile('scripts/check-api-contract-drift.mjs','utf8');
assert.match(workflow,/ref: 6e45b492bb23ccb4b43c037b8ab6a7fced372f86/);
assert.match(workflow,/node scripts\/check-api-contract-drift\.mjs \.contract-api/);
assert.match(checker,/API 6e45b492/);
assert.match(checker,/5992c4a60a3242022d690b5ce23a39d873dcca9be9d0a2874de20b5a6decc729/);
console.log('Synthetic drift checkout pin consistency passed');
