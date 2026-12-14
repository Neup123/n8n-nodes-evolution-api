const assert = require('node:assert/strict');
const { test } = require('node:test');
const { settingsTemplateOperation } = require('../dist/nodes/EvolutionApi/execute/settingsTemplates/settingsTemplateOperation.js');

const cases = [
  ['list', {}, 'GET', '/settings-template/list', undefined],
  ['list', { templateSettings: 'invalid stale JSON' }, 'GET', '/settings-template/list', undefined],
  ['bindings', { instanceName: 'fixture' }, 'GET', '/settings-template/bindings/fixture', undefined],
  ['create', { templateName: 'new', templateSettings: '{"localReadTtlSeconds":30}' }, 'POST', '/settings-template/create', { name: 'new', settings: { localReadTtlSeconds: 30 } }],
  ['edit', { templateId: 'id' }, 'POST', '/settings-template/edit', { templateId: 'id' }],
  ['edit', { templateId: 'id', templateName: 'renamed', templateSettings: '{}' }, 'POST', '/settings-template/edit', { templateId: 'id', name: 'renamed', settings: {} }],
  ['duplicate', { templateId: 'id', templateName: 'copy' }, 'POST', '/settings-template/duplicate', { templateId: 'id', name: 'copy' }],
  ['delete', { templateId: 'id' }, 'DELETE', '/settings-template/delete', { templateId: 'id' }],
  ['assign', { instanceName: 'fixture', templateId: 'id', templateScope: 'instance', templateTarget: 'stale' }, 'POST', '/settings-template/assign/fixture', { templateId: 'id', scope: 'instance' }],
  ['assign', { instanceName: 'fixture', templateId: 'id', templateScope: 'group', templateTarget: '123@g.us' }, 'POST', '/settings-template/assign/fixture', { templateId: 'id', scope: 'group', target: '123@g.us' }],
  ['unassign', { instanceName: 'fixture', templateScope: 'contact', templateTarget: '123@lid' }, 'DELETE', '/settings-template/unassign/fixture', { scope: 'contact', target: '123@lid' }],
  ['unassign', { instanceName: 'fixture' }, 'DELETE', '/settings-template/unassign/fixture', { scope: 'instance' }],
];

const visible = {
  list: [], bindings: ['instanceName'],
  create: ['templateName', 'templateSettings'],
  edit: ['templateId', 'templateName', 'templateSettings'],
  duplicate: ['templateId', 'templateName'], delete: ['templateId'],
  assign: ['instanceName', 'templateId', 'templateScope'],
  unassign: ['instanceName', 'templateScope'],
};
function fixture(operation, params) {
  const reads = [], requests = [];
  const allowed = new Set(['operation', 'live', ...(Object.hasOwn(visible, operation) ? visible[operation] : [])]);
  if (['assign', 'unassign'].includes(operation) && ['group','contact'].includes(params.templateScope)) allowed.add('templateTarget');
  const ef = {
    getNodeParameter(key, _index, fallback) {
      reads.push(key);
      assert.ok(allowed.has(key), 'Hidden parameter read: ' + key);
      return key === 'operation' ? operation : (params[key] ?? fallback);
    },
    getCredentials: async () => ({ 'server-url': 'http://fixture.invalid', apikey: 'synthetic-only' }),
    helpers: { request: async (options) => { requests.push(options); return { fixture: true }; } },
    continueOnFail: () => true,
  };
  return { ef, reads, requests };
}
for (const [index, [operation, params, method, uri, body]] of cases.entries()) {
  test(operation + ' request contract #' + index, async () => {
    const { ef, requests } = fixture(operation, params);
    const result = await settingsTemplateOperation(ef);
    assert.deepEqual(result, { json: { success: true, data: { fixture: true } } });
    assert.equal(requests.length, 1);
    assert.equal(requests[0].method, method);
    assert.equal(requests[0].uri, 'http://fixture.invalid' + uri);
    assert.deepEqual(requests[0].body, body);
    assert.equal(requests[0].headers.apikey, 'synthetic-only');
  });
}
for (const operation of ['create', 'edit']) {
  test(operation + ' rejects invalid JSON before transport', async () => {
    const { ef, requests } = fixture(operation, { templateId: 'id', templateName: 'name', templateSettings: 'invalid JSON' });
    const result = await settingsTemplateOperation(ef);
    assert.equal(result.json.success, false);
    assert.match(result.json.error.message, /Settings must be valid JSON/);
    assert.equal(requests.length, 0);
  });
}
test('unknown operation is rejected without transport', async () => {
  const { ef, requests } = fixture('constructor', {});
  const result = await settingsTemplateOperation(ef);
  assert.equal(result.json.success, false);
  assert.match(result.json.error.message, /Unsupported settings-template operation/);
  assert.equal(requests.length, 0);
});
