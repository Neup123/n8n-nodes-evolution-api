import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { setWebhook } = require('../dist/nodes/EvolutionApi/execute/events/setWebhook.js');
const { setRabbitMQ } = require('../dist/nodes/EvolutionApi/execute/events/setRabbitMQ.js');
for (const [fn, operation, field] of [[setWebhook,'setWebhook','webhookEvents'],[setRabbitMQ,'setRabbitMQ','rabbitMQEvents']]) {
  let request;
  const params = { instanceName:'demo',resourceForWebhook:operation,resourceForRabbitMQ:operation,enabled:true,webhookUrl:'https://example.invalid',webhookByEvents:false,webhookBase64:false,[field]:['GROUP_UPDATE'] };
  const ef = { getNode:()=>({name:'test',type:'test',typeVersion:1,position:[0,0],parameters:params}),getNodeParameter:(name,_,fallback)=>params[name]??fallback,continueOnFail:()=>false,getCredentials:async()=>({'server-url':'https://example.invalid',apikey:'synthetic'}),helpers:{request:async options=>{request=options;return {ok:true};}} };
  await assert.rejects(()=>fn(ef),/GROUP_UPDATE/); assert.equal(request,undefined);
  params[field]=['GROUP_UPDATE']; request=undefined; ef.continueOnFail=()=>true; const failed=await fn(ef); assert.equal(failed.json.success,false); assert.match(failed.json.error.details,/GROUP_UPDATE/); assert.equal(request,undefined); ef.continueOnFail=()=>false;
  params[field]=['GROUPS_UPDATE']; await fn(ef); assert.deepEqual(request.body[operation === 'setWebhook' ? 'webhook' : 'rabbitmq'].events,['GROUPS_UPDATE']);
}
console.log('legacy event migration smoke passed');
