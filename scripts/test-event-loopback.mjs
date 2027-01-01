// Real loopback HTTP transport with synthetic data; not an n8n server.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { setWebhook } = require('../dist/nodes/EvolutionApi/execute/events/setWebhook.js');
const { setRabbitMQ } = require('../dist/nodes/EvolutionApi/execute/events/setRabbitMQ.js');
const received = [];
const server = createServer(async (req,res) => {
  const chunks=[]; for await (const chunk of req) chunks.push(chunk);
  received.push({ url:req.url, method:req.method, key:req.headers.apikey, body:JSON.parse(Buffer.concat(chunks).toString()) });
  res.writeHead(200,{'content-type':'application/json'}); res.end('{"ok":true}');
});
server.listen(0,'127.0.0.1'); await once(server,'listening');
const base = `http://127.0.0.1:${server.address().port}`;
try {
  for (const [fn, operation, field, path] of [[setWebhook,'setWebhook','webhookEvents','/webhook/set/demo'],[setRabbitMQ,'setRabbitMQ','rabbitMQEvents','/rabbitmq/set/demo']]) {
    const params={instanceName:'demo',resourceForWebhook:operation,resourceForRabbitMQ:operation,enabled:true,webhookUrl:'https://example.invalid/synthetic',webhookByEvents:false,webhookBase64:false,[field]:['MESSAGE_RECEIPT_UPDATE','MESSAGES_UPDATE']};
    const ef={getNode:()=>({name:'test',type:'test',typeVersion:1,position:[0,0],parameters:params}),getNodeParameter:(name,_,fallback)=>params[name]??fallback,continueOnFail:()=>false,getCredentials:async()=>({'server-url':base,apikey:'synthetic-only'}),helpers:{request:async options=>{const response=await fetch(options.uri,{method:options.method,headers:{...options.headers,'content-type':'application/json'},body:JSON.stringify(options.body)});if(!response.ok)throw new Error('loopback failure');return response.json();}}};
    await fn(ef); const last=received.at(-1); assert.equal(last.url,path);assert.equal(last.method,'POST');assert.equal(last.key,'synthetic-only');assert.deepEqual(last.body[operation === 'setWebhook'?'webhook':'rabbitmq'].events,params[field]);
    params[field]=[]; const count=received.length;await assert.rejects(()=>fn(ef));assert.equal(received.length,count);
  }
  console.log('event subscription loopback HTTP smoke passed');
} finally { server.close(); await once(server,'close'); }
