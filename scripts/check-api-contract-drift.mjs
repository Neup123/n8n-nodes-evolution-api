// Run against a locally checked out API draft: node scripts/check-api-contract-drift.mjs /path/to/evolution-api
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
const root = process.argv[2];
if (!root) throw new Error('Provide the API checkout path; no network access is performed.');
// Whole-file hashes deliberately fail closed even for unrelated documentation changes.
const pinned = {
  'docs/openapi.yaml': 'e552a66e4101f2e5a4e2ae71a07ce055cc2c5d9c1bfbe8f79b053620ccfe2f67',
  'docs/asyncapi.yaml': '99218a19db28bd52016c35d889126eb328922ffb94eff5da1949a0ba032ddce3',
};
for (const [path, expected] of Object.entries(pinned)) {
  const actual = createHash('sha256').update(await readFile(join(root, path))).digest('hex');
  if (actual !== expected) throw new Error(`${path} differs from API eb825043; review contract and refresh snapshots before updating the pin.`);
}
console.log('API contract files match eb825043');
