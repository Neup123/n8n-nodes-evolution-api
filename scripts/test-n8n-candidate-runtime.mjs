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
  requests.push({ method: req.method, path: req.url, body: JSON.parse(payload || '{}'), keyMatches: req.headers.apikey === 'fixture-only-not-a-real-key', otherKeyMatches: req.headers.apikey === 'fixture-other-key', archiveKeyMatches: req.headers['x-archive-key'] === 'fixture-archive-key' });
  if (req.url.startsWith('/archive/receipts/')) { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify([{messageId:'synthetic',receiptType:'read',receiptTimestamp:1700000010}])); return; }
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
}, {
  id: 'FixtureCred00002', name: 'Isolated alternate credentials', type: 'evolutionApi',
  data: { 'server-url': 'http://127.0.0.1:' + address.port, apikey: 'fixture-other-key', archiveApiKey: 'fixture-archive-key' },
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
const nativeWorkflow = (id, resource, operation, parameters) => {
  const w = workflow(id, {});
  w.nodes[1].name = 'Baileys Operation';
  w.nodes[1].parameters = { resource, operation, instanceName: 'fixture-instance', ...parameters };
  w.connections['Manual Trigger'].main[0][0].node = 'Baileys Operation';
  return w;
};
const retryParams = { baileys_sendRetryRequest_node: '{"tag":"receipt","attrs":{}}' };
const receiptParams = { baileys_sendReceipt_jid: '15551234567@s.whatsapp.net', baileys_sendReceipt_participant: '15551234567@s.whatsapp.net', baileys_sendReceipt_messageIds: ['synthetic'], baileys_sendReceipt_type: 'read' };
const groupParams = { baileys_groupCreate_subject: 'Synthetic group', baileys_groupCreate_participants: ['15551234567@s.whatsapp.net'] };
try {
  console.log('N8N_VERSION', (await cli('--version')).trim());
  const credPath = join(temp, 'credentials.json');
  const workflowsPath = join(temp, 'workflows.json');
  const workflows = [
    workflow('FixtureLegacy001', {}),
    workflow('FixtureGif000001', { gifPlayback: true, gifAttribution: 2 }),
    workflow('FixtureGif000002', { gifPlayback: false, gifAttribution: 0 }),
    nativeWorkflow('FixtureRetry0001', 'baileys-messages', 'sendRetryRequest', retryParams),
    nativeWorkflow('FixtureRetry0002', 'baileys-messages', 'sendRetryRequest', { ...retryParams, baileys_sendRetryRequest_statusSessionMode: 0, baileys_sendRetryRequest_decodedStatusKind: 'group' }),
    nativeWorkflow('FixtureReceip001', 'baileys-messages', 'sendReceipt', receiptParams),
    nativeWorkflow('FixtureReceip002', 'baileys-messages', 'sendReceipt', { ...receiptParams, baileys_sendReceipt_receiptClass: 'status' }),
    nativeWorkflow('FixtureGroup0001', 'baileys-groups', 'groupCreate', groupParams),
    nativeWorkflow('FixtureGroup0002', 'baileys-groups', 'groupCreate', { ...groupParams, baileys_groupCreate_options: '{"memberShareGroupHistoryMode":"admin_share"}' }),
  ];
  const live = nativeWorkflow('FixtureLive00001','baileys-account','fetchBlocklist',{live:true,instanceName:'other-instance'});
  live.nodes[1].credentials.evolutionApi={id:credentials[1].id,name:credentials[1].name};
  const receipts = nativeWorkflow('FixtureArchive01','archive-api','receipts',{archiveInstanceName:'other-instance',archiveQuery:'{"limit":5}'});
  receipts.nodes[1].credentials.evolutionApi={id:credentials[1].id,name:credentials[1].name};
  workflows.push(live,receipts,
    nativeWorkflow('FixtureCatalog01','baileys-business','getCatalog',{baileys_getCatalog_options:'{}'}),
    nativeWorkflow('FixtureCatalog02','baileys-business','getCatalog',{baileys_getCatalog_options:JSON.stringify({jid:'123456789@lid',limit:25,cursor:'opaque:cursor-not-base64'})}),
    nativeWorkflow('FixtureCollect01','baileys-business','getCollections',{baileys_getCollections_jid:'123456789@lid',baileys_getCollections_limit:20}),
    nativeWorkflow('FixtureGroup0003','baileys-groups','groupParticipantsUpdate',{baileys_groupParticipantsUpdate_jid:'120363000000000000@g.us',baileys_groupParticipantsUpdate_participants:['123456789@lid','987654321@lid'],baileys_groupParticipantsUpdate_action:'add'}),
  );
  const groupJid = '120363000000000000@g.us';
  const mixed = ['15551234567@s.whatsapp.net', '987654321@lid'];
  const parent = { id: 'album-parent-fixture', remoteJid: groupJid, fromMe: true };
  const album = { album: { expectedImageCount: 2 } };
  const child = { image: { $base64: 'Zml4dHVyZQ==' }, association: { type: 'MEDIA_ALBUM', parent } };
  const imagePoll = { poll: { name: 'Synthetic poll', values: ['A', 'B'], selectableCount: 1, contentType: 'IMAGE',
    optionImageHashes: [{ $base64: Buffer.alloc(32, 1).toString('base64') }, { $base64: Buffer.alloc(32, 2).toString('base64') }] } };
  const publication = (id, content, messageId) => nativeWorkflow(id, 'baileys-messages', 'sendMessage', {
    baileys_sendMessage_jid: groupJid, baileys_sendMessage_content: JSON.stringify(content),
    baileys_sendMessage_options: JSON.stringify({ messageId }),
  });
  workflows.push(
    nativeWorkflow('FixtureGroup0004', 'baileys-groups', 'groupParticipantsUpdate', {
      baileys_groupParticipantsUpdate_jid: groupJid, baileys_groupParticipantsUpdate_participants: mixed, baileys_groupParticipantsUpdate_action: 'modify',
    }),
    nativeWorkflow('FixtureApprove01', 'baileys-groups', 'groupRequestParticipantsUpdate', {
      baileys_groupRequestParticipantsUpdate_jid: groupJid, baileys_groupRequestParticipantsUpdate_participants: ['987654321@lid'], baileys_groupRequestParticipantsUpdate_action: 'approve',
    }),
    publication('FixtureAlbum0001', album, parent.id),
    publication('FixtureAlbum0002', child, 'album-child-fixture'),
    publication('FixturePoll00001', imagePoll, 'image-poll-fixture'),
    nativeWorkflow('FixtureRemove001','baileys-groups','groupParticipantsUpdate',{baileys_groupParticipantsUpdate_jid:groupJid,baileys_groupParticipantsUpdate_participants:mixed,baileys_groupParticipantsUpdate_action:'remove'}),
    nativeWorkflow('FixtureRemove002','groups-api','update-participants',{groupJid,participants:mixed.join(', '),action:'remove'}),
  );
  workflows.push(
    nativeWorkflow('FixtureTplList01','settings-templates-api','list',{}),
    nativeWorkflow('FixtureTplList02','settings-templates-api','list',{templateSettings:'stale-invalid-json'}),
    nativeWorkflow('FixtureTplEdit01','settings-templates-api','edit',{templateId:'fixture-template'}),
    nativeWorkflow('FixtureTplCreate','settings-templates-api','create',{templateName:'fixture-new',templateSettings:'{"localReadTtlSeconds":30}'}),
  );
  const product = {name:'Synthetic',description:'fixture',price:1000,currency:'EUR',images:[{url:'https://mmg.whatsapp.net/retained'},{$base64:'aW1hZ2U='}]};
  const {price,currency,...noPriceProduct}=product;
  workflows.push(
    nativeWorkflow('FixtureProduct01','baileys-business','productCreate',{baileys_productCreate_create:JSON.stringify(product)}),
    nativeWorkflow('FixtureProduct02','baileys-business','productUpdate',{baileys_productUpdate_productId:'test-product',baileys_productUpdate_update:JSON.stringify(product)}),
    nativeWorkflow('FixtureProduct03','baileys-business','productDelete',{baileys_productDelete_productIds:['test-product']}),
    nativeWorkflow('FixtureProduct04','baileys-business','productCreate',{baileys_productCreate_create:JSON.stringify(noPriceProduct)}),
    nativeWorkflow('FixtureProduct05','baileys-business','productUpdate',{baileys_productUpdate_productId:'test-product',baileys_productUpdate_update:JSON.stringify({...noPriceProduct,isHidden:true})}),
  );
  await writeFile(credPath, JSON.stringify(credentials), { mode: 0o600 });
  await writeFile(workflowsPath, JSON.stringify(workflows));
  await cli('import:credentials', '--input=' + credPath);
  await cli('import:workflow', '--input=' + workflowsPath);
  for (const w of workflows) await cli('execute', '--id=' + w.id);
  assert.equal(requests.length, 31);
  for (const request of requests.slice(0, 3)) {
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
  for (const [index, path] of [[3, 'messages/sendRetryRequest'], [4, 'messages/sendRetryRequest'], [5, 'messages/sendReceipt'], [6, 'messages/sendReceipt'], [7, 'groups/groupCreate'], [8, 'groups/groupCreate']]) {
    assert.equal(requests[index].method, 'POST');
    assert.equal(requests[index].keyMatches, true);
    assert.equal(requests[index].path, '/baileys/' + path + '/fixture-instance');
  }
  assert(!Object.hasOwn(requests[3].body, 'statusSessionMode'));
  assert(!Object.hasOwn(requests[3].body, 'decodedStatusKind'));
  assert.equal(requests[4].body.statusSessionMode, 0);
  assert.equal(requests[4].body.decodedStatusKind, 'group');
  assert(!Object.hasOwn(requests[5].body, 'receiptClass'));
  assert.equal(requests[6].body.receiptClass, 'status');
  assert(!Object.hasOwn(requests[7].body, 'options'));
  assert.deepEqual(requests[8].body.options, { memberShareGroupHistoryMode: 'admin_share' });
  assert.equal(requests[9].path,'/baileys/account/fetchBlocklist/other-instance?live=true');
  assert.equal(requests[9].body.live,true);
  assert.equal(requests[9].otherKeyMatches,true);
  assert.equal(requests[9].keyMatches,false);
  assert.equal(requests[10].method,'GET');
  assert.equal(requests[10].path,'/archive/receipts/other-instance?limit=5');
  assert.equal(requests[10].otherKeyMatches,true);
  assert.equal(requests[10].archiveKeyMatches,true);
  assert.equal(requests[11].path,'/baileys/business/getCatalog/fixture-instance');
  assert.deepEqual(requests[11].body.options,{});
  assert.equal(requests[12].path,'/baileys/business/getCatalog/fixture-instance');
  assert.deepEqual(requests[12].body.options,{jid:'123456789@lid',limit:25,cursor:'opaque:cursor-not-base64'});
  assert.equal(requests[13].path,'/baileys/business/getCollections/fixture-instance');
  assert.deepEqual(requests[13].body,{jid:'123456789@lid',limit:20});
  assert.equal(requests[14].path,'/baileys/groups/groupParticipantsUpdate/fixture-instance');
  assert.deepEqual(requests[14].body,{jid:'120363000000000000@g.us',participants:['123456789@lid','987654321@lid'],action:'add'});
  assert.ok(requests.slice(11).every(r=>r.keyMatches));
  assert.equal(requests[15].path, '/baileys/groups/groupParticipantsUpdate/fixture-instance');
  assert.deepEqual(requests[15].body, { jid: groupJid, participants: mixed, action: 'modify' });
  assert.equal(requests[16].path, '/baileys/groups/groupRequestParticipantsUpdate/fixture-instance');
  assert.deepEqual(requests[16].body, { jid: groupJid, participants: ['987654321@lid'], action: 'approve' });
  for (const [index, content, messageId] of [[17, album, parent.id], [18, child, 'album-child-fixture'], [19, imagePoll, 'image-poll-fixture']]) {
    assert.equal(requests[index].path, '/baileys/messages/sendMessage/fixture-instance');
    assert.deepEqual(requests[index].body, { jid: groupJid, content, options: { messageId } });
  }
  assert.equal(requests[20].path, '/baileys/groups/groupParticipantsUpdate/fixture-instance');
  assert.deepEqual(requests[20].body, {jid:groupJid,participants:mixed,action:'remove'});
  assert.equal(requests[21].path, '/group/updateParticipant/fixture-instance?groupJid='+groupJid);
  assert.deepEqual(requests[21].body, {participants:mixed,action:'remove'});
  assert.equal(requests[20].method,'POST');
  assert.equal(requests[21].method,'POST');
  for (const index of [22,23]) {
    assert.equal(requests[index].method,'GET');
    assert.equal(requests[index].path,'/settings-template/list');
    assert.deepEqual(requests[index].body,{});
  }
  assert.equal(requests[24].method,'POST');
  assert.equal(requests[24].path,'/settings-template/edit');
  assert.deepEqual(requests[24].body,{templateId:'fixture-template'});
  assert.equal(requests[25].method,'POST');
  assert.equal(requests[25].path,'/settings-template/create');
  assert.deepEqual(requests[25].body,{name:'fixture-new',settings:{localReadTtlSeconds:30}});
  for (const [index,operation,body] of [[26,'productCreate',{create:product}],[27,'productUpdate',{productId:'test-product',update:product}],[28,'productDelete',{productIds:['test-product']}],[29,'productCreate',{create:noPriceProduct}],[30,'productUpdate',{productId:'test-product',update:{...noPriceProduct,isHidden:true}}]]) {
    assert.equal(requests[index].path, '/baileys/business/'+operation+'/fixture-instance');
    assert.deepEqual(requests[index].body,body);
    assert.equal(requests[index].keyMatches,true);
  }
  console.log('N8N_RUNTIME_PASS: 31 isolated workflows, including catalog CRUD image arrays, typed and legacy PN/LID removal, linked media and settings templates');
} finally {
  await new Promise(resolve => server.close(resolve));
  await rm(temp, { recursive: true, force: true });
}
