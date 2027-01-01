// Real n8n webhook runtime fixture. Uses a new temporary user directory, synthetic data and loopback only.
import assert from 'node:assert/strict';
import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const Ajv = require('ajv');
const receiptContract = require('../test/fixtures/receipt-contract.json');
const validateReceipt = new Ajv().compile({ $ref:'#/components/schemas/Receipt', components:{schemas:receiptContract.schemas} });
const bin=process.env.N8N_FIXTURE_BIN;
if (!bin || !bin.startsWith('/')) throw new Error('N8N_FIXTURE_BIN must be an absolute path to the isolated n8n binary');
const probe=createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
const dir=await mkdtemp(join(tmpdir(),'evo-webhook-runtime-'));
const env={PATH:process.env.PATH || '/usr/bin:/bin',DB_TYPE:'sqlite',DB_SQLITE_DATABASE:join(dir,'fixture.sqlite'),N8N_USER_FOLDER:dir,N8N_LISTEN_ADDRESS:'127.0.0.1',N8N_PORT:String(port),N8N_DIAGNOSTICS_ENABLED:'false',N8N_VERSION_NOTIFICATIONS_ENABLED:'false',N8N_TEMPLATES_ENABLED:'false',N8N_PERSONALIZATION_ENABLED:'false',N8N_RUNNERS_ENABLED:'false',N8N_SECURE_COOKIE:'false',N8N_ENCRYPTION_KEY:'synthetic-fixture-key-not-for-production'};
const run=promisify(execFile);let child;
try {
 const workflow=[{id:'SyntheticHook001',name:'Synthetic receipt webhook',active:false,nodes:[{id:'hook',name:'Webhook',type:'n8n-nodes-base.webhook',typeVersion:2,position:[0,0],webhookId:'synthetic-receipt-hook',parameters:{httpMethod:'POST',path:'synthetic-receipt-hook',responseMode:'lastNode',options:{}}}],connections:{},settings:{executionOrder:'v1'}}];
 const file=join(dir,'workflow.json');await writeFile(file,JSON.stringify(workflow));
 await run(bin,['import:workflow',`--input=${file}`],{env,timeout:120000});
 await run(bin,['publish:workflow','--id=SyntheticHook001'],{env,timeout:120000});
 child=spawn(bin,['start'],{env,stdio:'ignore'});
 const payload={event:'message-receipt.update',instance:'synthetic',data:[{key:{remoteJid:'15551234567@s.whatsapp.net',id:'TEST',fromMe:true},receipt:{userJid:'15551234567@s.whatsapp.net',playedTimestamp:1760000001}}]};
 let response;
 for(let i=0;i<80;i++) {
  try { const result=await fetch(`http://127.0.0.1:${port}/webhook/synthetic-receipt-hook`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});if(result.ok){response=result;break;} if(result.status!==404 && result.status!==503) throw new Error(`Unexpected webhook status ${result.status}`); } catch {}
  if(child.exitCode!==null)throw new Error('Isolated n8n exited before webhook became ready');
  await new Promise(resolve=>setTimeout(resolve,500));
 }
 assert.ok(response,'Isolated webhook did not become ready');assert.equal(response.status,200);
 const output=await response.json();assert.deepEqual(output.body,payload);assert.ok(validateReceipt(output.body.data[0]),JSON.stringify(validateReceipt.errors));
 for (const body of [
  {event:'messages.upsert',instance:'synthetic',data:{key:{remoteJid:'15551234567@s.whatsapp.net',id:'ABC123',fromMe:false},pushName:'Synthetic',message:{conversation:'Hello'},messageType:'conversation',messageTimestamp:1760000000}},
  {event:'messages.update',instance:'synthetic',data:{key:{remoteJid:'15551234567@s.whatsapp.net',id:'ABC123',fromMe:true},status:'READ',instanceId:'synthetic'}}
 ]) {
  const result=await fetch(`http://127.0.0.1:${port}/webhook/synthetic-receipt-hook`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
  assert.equal(result.status,200);assert.deepEqual((await result.json()).body,body);
 }
 console.log('N8N_WEBHOOK_RUNTIME_PASS: synthetic receipt, upsert and update preserved');
} finally {
 if(child && child.exitCode===null){child.kill('SIGTERM');await Promise.race([once(child,'exit'),new Promise(resolve=>setTimeout(resolve,5000))]);if(child.exitCode===null && child.signalCode===null)child.kill('SIGKILL');}
 await rm(dir,{recursive:true,force:true});
}
