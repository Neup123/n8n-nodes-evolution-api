import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const { EvolutionApiBaileys7 } = require('../dist/nodes/EvolutionApi/EvolutionApiBaileys7.node.js');
const { BAILEYS_METHOD_METADATA } = require('../dist/nodes/EvolutionApi/properties/baileys.metadata.js');
const { executeBaileysMethod, normalizeStringArray } = require('../dist/nodes/EvolutionApi/execute/baileys/invokeBaileys.js');
const { resourceOperationsFunctions } = require('../dist/nodes/EvolutionApi/execute/index.js');

const properties = new EvolutionApiBaileys7().description.properties;
const failures = [];

const resourceSelector = properties.find((property) => property.name === 'resource');
if (resourceSelector?.options?.some((option) => option.value === 'baileys-api')) {
	failures.push('Legacy all-methods Baileys resource is still visible');
}

for (const selector of properties.filter((property) => property.name === 'operation')) {
	for (const resource of selector.displayOptions?.show?.resource ?? []) {
		for (const operation of selector.options ?? []) {
			if (typeof resourceOperationsFunctions[resource]?.[operation.value] !== 'function') {
				failures.push(`${resource}/${operation.value}: operation has no executor`);
			}
		}
	}
}

for (const [method, definition] of Object.entries(BAILEYS_METHOD_METADATA)) {
	const resource = `baileys-${definition.group}`;
	const selectors = properties.filter(
		(property) => property.name === 'operation' && property.displayOptions?.show?.resource?.includes(resource),
	);
	if (selectors.length !== 1 || !selectors[0].options?.some((option) => option.value === method)) {
		failures.push(`${method}: operation selector is missing from ${resource}`);
	}
	const option = selectors[0]?.options?.find((candidate) => candidate.value === method);
	if (!option?.description || /^Run (the )?/i.test(option.description)) {
		failures.push(`${method}: operation needs a human-readable description`);
	}
	if (
		['communities', 'groups', 'newsletters'].includes(definition.group)
		&& new RegExp(`^${definition.group.replace(/ies$/, 'y').replace(/s$/, '')} `, 'i').test(option?.name ?? '')
	) {
		failures.push(`${method}: focused operation name repeats its resource prefix`);
	}

	for (const parameter of definition.parameters) {
		const name = `baileys_${method}_${parameter.name}`;
		const fields = properties.filter((property) => property.name === name);
		if (fields.length !== 1) failures.push(`${method}: expected exactly one ${name} field, found ${fields.length}`);
		else if (!fields[0].displayOptions?.show?.operation?.includes(method)) failures.push(`${method}: ${name} has incorrect visibility`);
	}
}

if (failures.length) {
	throw new Error(`Baileys node audit failed:\n${failures.join('\n')}`);
}

const normalized = normalizeStringArray(["[151672961659093@lid]", [["15551234567@s.whatsapp.net"]]]);
if (normalized.join(',') !== '151672961659093@lid,15551234567@s.whatsapp.net') {
	throw new Error(`String-array normalization failed: ${JSON.stringify(normalized)}`);
}

const savedParameters = {
	resource: 'baileys-groups',
	operation: 'groupRequestParticipantsUpdate',
	instanceName: 'test-instance',
	baileys_groupRequestParticipantsUpdate_jid: '120363000000000000@g.us',
	baileys_groupRequestParticipantsUpdate_participants: ['[151672961659093@lid]'],
};
let request;
await executeBaileysMethod({
	getNode: () => ({ name: 'Audit', type: 'CUSTOM.evolutionApiBaileys7', typeVersion: 1, position: [0, 0], parameters: savedParameters }),
	getNodeParameter: (name, _item, fallback) => savedParameters[name] ?? fallback,
	getCredentials: async () => ({ 'server-url': 'https://evolution.example', apikey: 'redacted' }),
	helpers: { request: async (options) => { request = options; return { ok: true }; } },
});
if (
	request?.uri !== 'https://evolution.example/baileys/groups/groupRequestParticipantsUpdate/test-instance'
	|| request?.body?.action !== 'approve'
	|| request?.body?.participants?.[0] !== '151672961659093@lid'
) {
	throw new Error(`Generated execution request is incorrect: ${JSON.stringify(request)}`);
}

const liveReadParameters = {
	resource: 'baileys-account',
	operation: 'fetchBlocklist',
	instanceName: 'test-instance',
	live: true,
};
await executeBaileysMethod({
	getNode: () => ({ name: 'Audit', type: 'CUSTOM.evolutionApiBaileys7', typeVersion: 1, position: [0, 0], parameters: liveReadParameters }),
	getNodeParameter: (name, _item, fallback) => liveReadParameters[name] ?? fallback,
	getCredentials: async () => ({ 'server-url': 'https://evolution.example', apikey: 'redacted' }),
	helpers: { request: async (options) => { request = options; return { ok: true }; } },
});
if (request?.body?.live !== true || request?.qs?.live !== true) {
	throw new Error(`Live read override is missing: ${JSON.stringify(request)}`);
}

console.log(`Audited ${Object.keys(BAILEYS_METHOD_METADATA).length} Baileys operations successfully.`);

/* #24: candidate video fields. Exercise the real compiled executor and request wrapper. */
const { sendVideo } = require('../dist/nodes/EvolutionApi/execute/messages/sendVideo.js');
const videoOptions = properties.find((p) => p.name === 'options_message' && p.displayOptions?.show?.operation?.includes('send-video'));
assert(videoOptions?.options?.some((p) => p.name === 'gifPlayback'));
assert(videoOptions?.options?.some((p) => p.name === 'gifAttribution'));
const videoParams = { instanceName: 'test-instance', settingsTemplateId: 'template-1', remoteJid: '15551234567@s.whatsapp.net', media: 'https://example.invalid/video.mp4' };
let requests = [];
let videoError;
const videoContext = (options) => ({
	getNode: () => ({ name: 'Audit', type: 'CUSTOM.evolutionApiBaileys7', typeVersion: 1, position: [0, 0], parameters: {} }),
	getNodeParameter: (name, _item, fallback) => name === 'options_message' ? options : (videoParams[name] ?? fallback),
	getCredentials: async () => ({ 'server-url': 'https://evolution.example', apikey: 'synthetic-instance-key' }),
	continueOnFail: () => true,
	helpers: { request: async (options) => {
		requests.push(options);
		if (videoError) throw videoError;
		return { status: 'PENDING' };
	} },
});
const legacyVideo = await sendVideo(videoContext({}));
assert.equal(legacyVideo.json.data.status, 'PENDING');
assert.equal(requests[0].uri, 'https://evolution.example/message/sendMedia/test-instance');
assert.equal(requests[0].headers.apikey, 'synthetic-instance-key');
assert.equal(requests[0].body.settingsTemplateId, 'template-1');
assert(!Object.hasOwn(requests[0].body, 'gifPlayback'));
assert(!Object.hasOwn(requests[0].body, 'gifAttribution'));
await sendVideo(videoContext({ gifPlayback: 'true', gifAttribution: '2' }));
assert.equal(requests[1].body.gifPlayback, true);
assert.equal(requests[1].body.gifAttribution, 2);
await sendVideo(videoContext({ gifPlayback: false, gifAttribution: 0 }));
assert.equal(requests[2].body.gifPlayback, false);
assert.equal(requests[2].body.gifAttribution, 0);
for (const options of [{ gifPlayback: 'yes' }, { gifAttribution: 3 }]) {
	assert.equal((await sendVideo(videoContext(options))).json.success, false);
}
assert.equal(requests.length, 3, 'Invalid fields must not send HTTP requests');
videoError = new Error('Synthetic HTTP rejection');
assert.equal((await sendVideo(videoContext({ gifPlayback: true }))).json.success, false);
assert.equal(requests.length, 4, 'HTTP errors are not retried');
console.log('Candidate GIF video request fixtures passed.');

/* Exact generated stable method set; newly optional fields remain opt-in for saved RC14 workflows. */
const candidateManifest = JSON.parse(await readFile(new URL('../docs/baileys/contract-version.json', import.meta.url), 'utf8'));
assert.equal(candidateManifest.baileys, '7.2.4');
assert.deepEqual(Object.keys(BAILEYS_METHOD_METADATA).sort(), candidateManifest.methods);
async function invokeFixture(resource, operation, parameters) {
	const saved = { resource, operation, instanceName: 'test-instance', ...parameters };
	await executeBaileysMethod({
		getNode: () => ({ name: 'Audit', type: 'CUSTOM.evolutionApiBaileys7', typeVersion: 1, position: [0, 0], parameters: saved }),
		getNodeParameter: (name, _item, fallback) => saved[name] ?? fallback,
		getCredentials: async () => ({ 'server-url': 'https://evolution.example', apikey: 'synthetic-instance-key' }),
		helpers: { request: async (options) => { request = options; return { ok: true }; } },
	});
	return request.body;
}
const retryBase = { baileys_sendRetryRequest_node: '{"tag":"receipt","attrs":{}}' };
const retryOld = await invokeFixture('baileys-messages', 'sendRetryRequest', retryBase);
assert(!Object.hasOwn(retryOld, 'statusSessionMode'));
assert(!Object.hasOwn(retryOld, 'decodedStatusKind'));
const retryNew = await invokeFixture('baileys-messages', 'sendRetryRequest', { ...retryBase, baileys_sendRetryRequest_statusSessionMode: 0, baileys_sendRetryRequest_decodedStatusKind: 'group' });
assert.equal(retryNew.statusSessionMode, 0);
assert.equal(retryNew.decodedStatusKind, 'group');
const receiptBase = { baileys_sendReceipt_jid: '15551234567@s.whatsapp.net', baileys_sendReceipt_participant: '15551234567@s.whatsapp.net', baileys_sendReceipt_messageIds: ['synthetic'], baileys_sendReceipt_type: 'read' };
assert(!Object.hasOwn(await invokeFixture('baileys-messages', 'sendReceipt', receiptBase), 'receiptClass'));
assert.equal((await invokeFixture('baileys-messages', 'sendReceipt', { ...receiptBase, baileys_sendReceipt_receiptClass: 'status' })).receiptClass, 'status');
const groupBase = { baileys_groupCreate_subject: 'Synthetic group', baileys_groupCreate_participants: ['15551234567@s.whatsapp.net'] };
assert(!Object.hasOwn(await invokeFixture('baileys-groups', 'groupCreate', groupBase), 'options'));
assert(!Object.hasOwn(await invokeFixture('baileys-groups', 'groupCreate', { ...groupBase, baileys_groupCreate_options: '{}' }), 'options'));
assert.deepEqual((await invokeFixture('baileys-groups', 'groupCreate', { ...groupBase, baileys_groupCreate_options: '{"memberShareGroupHistoryMode":"admin_share"}' })).options, { memberShareGroupHistoryMode: 'admin_share' });
console.log('Stable contract manifest and legacy/new optional parameter fixtures passed.');
const catalogProduct = {name:'Synthetic',description:'fixture',price:1000,currency:'EUR',images:[{url:'https://mmg.whatsapp.net/retained'},{$base64:'aW1hZ2U='}]};
assert.deepEqual(await invokeFixture('baileys-business','productCreate',{baileys_productCreate_create:JSON.stringify(catalogProduct)}),{create:catalogProduct});
assert.deepEqual(await invokeFixture('baileys-business','productUpdate',{baileys_productUpdate_productId:'test-product',baileys_productUpdate_update:JSON.stringify(catalogProduct)}),{productId:'test-product',update:catalogProduct});
const {price, currency, ...noPriceProduct}=catalogProduct;
assert.deepEqual(await invokeFixture('baileys-business','productCreate',{baileys_productCreate_create:JSON.stringify(noPriceProduct)}),{create:noPriceProduct});
assert.deepEqual(await invokeFixture('baileys-business','productUpdate',{baileys_productUpdate_productId:'test-product',baileys_productUpdate_update:JSON.stringify({...noPriceProduct,isHidden:true})}),{productId:'test-product',update:{...noPriceProduct,isHidden:true}});

assert.deepEqual(await invokeFixture('baileys-business','productDelete',{baileys_productDelete_productIds:['test-product']}),{productIds:['test-product']});
console.log('Catalog CRUD image array request fixtures passed.');


/* 7.2.1 preserves opaque catalog cursors and optional participant PN output. */
const catalogOptions = { jid: '123456789@lid', limit: 25, cursor: 'opaque:cursor-not-base64' };
assert.deepEqual((await invokeFixture('baileys-business','getCatalog',{baileys_getCatalog_options:JSON.stringify(catalogOptions)})).options,catalogOptions);
assert.deepEqual((await invokeFixture('baileys-business','getCatalog',{baileys_getCatalog_options:'{}'})).options,{});
const collections = await invokeFixture('baileys-business','getCollections',{baileys_getCollections_jid:'123456789@lid',baileys_getCollections_limit:20});
assert.deepEqual(collections,{jid:'123456789@lid',limit:20});
const participantResult = {method:'groupParticipantsUpdate',result:[{status:'200',jid:'123456789@lid',phoneNumber:'15551234567@s.whatsapp.net',content:{tag:'participant',attrs:{}}},{status:'403',jid:'987654321@lid',content:{tag:'participant',attrs:{}}}]};
const participantSaved = {resource:'baileys-groups',operation:'groupParticipantsUpdate',instanceName:'test-instance',baileys_groupParticipantsUpdate_jid:'120363000000000000@g.us',baileys_groupParticipantsUpdate_participants:['15551234567@s.whatsapp.net','987654321@lid'],baileys_groupParticipantsUpdate_action:'remove'};
const result = await executeBaileysMethod({
  getNode:()=>({name:'Audit',type:'CUSTOM.evolutionApiBaileys7',typeVersion:1,position:[0,0],parameters:participantSaved}),
  getNodeParameter:(name,_item,fallback)=>participantSaved[name]??fallback,
  getCredentials:async()=>({'server-url':'https://evolution.example',apikey:'fixture-key'}),
  helpers:{request:async(options)=>{request=options;return participantResult;}},
});
assert.deepEqual(result.json.data,participantResult);
assert.deepEqual(request.body, {jid:'120363000000000000@g.us',participants:['15551234567@s.whatsapp.net','987654321@lid'],action:'remove'});
assert.equal(request.uri, 'https://evolution.example/baileys/groups/groupParticipantsUpdate/test-instance');
assert.equal(request.method, 'POST');
assert.equal(BAILEYS_METHOD_METADATA.groupParticipantsUpdate.response.items.properties.phoneNumber.type,'string');
assert(!BAILEYS_METHOD_METADATA.groupParticipantsUpdate.response.items.required.includes('phoneNumber'));
console.log('7.2.1 opaque cursor and optional participant PN fixtures passed.');

/* #22: the legacy delete executor must accept the same modern group identifiers as the server. */
const { deleteMessage } = require('../dist/nodes/EvolutionApi/execute/chat/deleteMessage.js');
const deleteRequests = [];
let deleteResponse = { deletion: { scope: 'EVERYONE', serverAcknowledged: true, status: 'SERVER_ACK' } };
const executeDelete = (remoteJid) => {
  const saved = { instanceName: 'fixture', remoteJid, messageId: 'message', participant: '123456789@lid', participantAlt: '15551234567@s.whatsapp.net' };
  return deleteMessage({
    getNode: () => ({ name: 'Audit', type: 'CUSTOM.evolutionApiBaileys7', typeVersion: 1, position: [0, 0], parameters: saved }),
    getNodeParameter: (name, _item, fallback) => saved[name] ?? fallback,
    getCredentials: async () => ({ 'server-url': 'https://example.invalid', apikey: 'fixture' }),
    continueOnFail: () => true,
    helpers: { request: async (options) => { deleteRequests.push(options); return deleteResponse; } },
  });
};
for (const jid of ['120363000000000000@g.us', '123456-123456@g.us', '15551234567@s.whatsapp.net', '123456789@lid']) {
  assert.equal((await executeDelete(jid)).json.success, true);
  assert.equal(deleteRequests.at(-1).body.remoteJid, jid);
  assert.equal(deleteRequests.at(-1).uri, 'https://example.invalid/chat/deleteMessageForEveryone/fixture');
  assert.equal(deleteRequests.at(-1).method, 'DELETE');
}
assert.equal((await executeDelete('123abc@g.us')).json.success, false);
assert.equal(deleteRequests.length, 4, 'Invalid chat must not send HTTP');
deleteResponse = { status: 'PENDING' };
assert.equal((await executeDelete('120363000000000000@g.us')).json.success, false);
assert.equal(deleteRequests.length, 5, 'Pending is not success and must not retry');
console.log('Modern/legacy group, PN/LID and pending deletion fixtures passed.');

/* Exact legacy participant removal request, including full authoritative LID. */
const { updateParticipants } = require('../dist/nodes/EvolutionApi/execute/groups/updateParticipants.js');
const legacyParams = {instanceName:'test-instance',groupJid:'120363000000000000@g.us',action:'remove',participants:'15551234567@s.whatsapp.net, 987654321@lid'};
const legacyRemove = await updateParticipants({
  getNode:()=>({name:'Audit',type:'CUSTOM.evolutionApiBaileys7',typeVersion:1,position:[0,0],parameters:legacyParams}),
  getNodeParameter:(name,_item,fallback)=>legacyParams[name]??fallback,
  getCredentials:async()=>({'server-url':'https://evolution.example',apikey:'fixture-key'}),
  continueOnFail:()=>false,
  helpers:{request:async(options)=>{request=options;return {updateParticipants:participantResult.result};}},
});
assert.equal(request.uri,'https://evolution.example/group/updateParticipant/test-instance?groupJid=120363000000000000@g.us');
assert.deepEqual(request.body,{action:'remove',participants:['15551234567@s.whatsapp.net','987654321@lid']});
assert.deepEqual(legacyRemove.json.data.updateParticipants,participantResult.result);
const stickerSound = {sticker:{$base64:'Zml4dHVyZQ=='},sound:{$base64:'Zml4dHVyZQ=='}};
assert.deepEqual((await invokeFixture('baileys-messages','sendMessage',{baileys_sendMessage_jid:'15551234567@s.whatsapp.net',baileys_sendMessage_content:JSON.stringify(stickerSound)})).content,stickerSound);
console.log('Baileys 7.2.4 typed/legacy remove, response errors and optional sticker sound contract passed.');
