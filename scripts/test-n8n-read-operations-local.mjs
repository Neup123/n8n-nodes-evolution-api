// Actual isolated n8n CLI and loopback API mock. Synthetic data only.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { mkdtemp, mkdir, cp, symlink, writeFile, rm } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const bin=process.env.N8N_FIXTURE_BIN;
const workflowLib=process.env.N8N_WORKFLOW_PACKAGE;
if(!bin?.startsWith('/')||!workflowLib?.startsWith('/'))throw new Error('Provide absolute N8N_FIXTURE_BIN and N8N_WORKFLOW_PACKAGE paths');
const dir=await mkdtemp(join(tmpdir(),'evo-node-runtime-'));const ext=join(dir,'extension');const requests=[];
const server=createServer(async(req,res)=>{const chunks=[];for await(const chunk of req)chunks.push(chunk);requests.push({path:req.url,key:req.headers.apikey,body:JSON.parse(Buffer.concat(chunks).toString())});res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify({method:'synthetic',result:{}}));});
server.listen(0,'127.0.0.1');await once(server,'listening');
const env={PATH:process.env.PATH || '/usr/bin:/bin',DB_TYPE:'sqlite',DB_SQLITE_DATABASE:join(dir,'fixture.sqlite'),N8N_USER_FOLDER:dir,N8N_CUSTOM_EXTENSIONS:ext,N8N_DIAGNOSTICS_ENABLED:'false',N8N_VERSION_NOTIFICATIONS_ENABLED:'false',N8N_TEMPLATES_ENABLED:'false',N8N_PERSONALIZATION_ENABLED:'false',N8N_ENCRYPTION_KEY:'synthetic-only-fixture-key'};
const run=promisify(execFile);
try {
 await mkdir(join(ext,'node_modules'),{recursive:true});await cp(resolve('dist/nodes'),join(ext,'nodes'),{recursive:true});await cp(resolve('dist/credentials'),join(ext,'credentials'),{recursive:true});await symlink(workflowLib,join(ext,'node_modules','n8n-workflow'),'dir');
 const credentials=[{id:'SyntheticCred001',name:'Synthetic only',type:'evolutionApi',data:{'server-url':`http://127.0.0.1:${server.address().port}`,apikey:'synthetic-only'}}];
 const specs=[['SyntheticRead001','get-interactive-response',{interactiveInstanceName:'demo',interactiveMessageId:'archive_1'}],['SyntheticRead002','get-message-evidence',{storedEvidenceInstance:'demo',storedEvidenceId:'archive_2'}],['SyntheticRead003','get-observed-status-mutes',{statusMutesInstanceName:'demo'}]];
 const workflows=specs.map(([id,operation,parameters])=>({id,name:`Synthetic ${operation}`,active:false,settings:{executionOrder:'v1'},nodes:[{id:'manual',name:'Manual',type:'n8n-nodes-base.manualTrigger',typeVersion:1,position:[0,0],parameters:{}},{id:'read',name:'Read',type:'CUSTOM.evolutionApiBaileys7',typeVersion:1,position:[200,0],credentials:{evolutionApi:{id:'SyntheticCred001',name:'Synthetic only'}},parameters:{resource:'messages-api',operation,...parameters}}],connections:{Manual:{main:[[{node:'Read',type:'main',index:0}]]}}}));
 const cred=join(dir,'credentials.json'),flow=join(dir,'workflows.json');await writeFile(cred,JSON.stringify(credentials));await writeFile(flow,JSON.stringify(workflows));
 for(const args of [['import:credentials',`--input=${cred}`],['import:workflow',`--input=${flow}`],...specs.map(([id])=>['execute',`--id=${id}`])])await run(bin,args,{env,timeout:120000,maxBuffer:8*1024*1024});
 assert.deepEqual(requests.map(item=>item.path),['/baileys/messages/getInteractiveResponse/demo','/baileys/messages/getMessageEvidence/demo','/baileys/account/getObservedStatusMutes/demo']);
 assert.deepEqual(requests.map(item=>item.body),[{messageId:'archive_1'},{messageId:'archive_2'},{}]);assert.ok(requests.every(item=>item.key==='synthetic-only'));
 console.log('N8N_NODE_RUNTIME_PASS: three synthetic read operations');
} finally {server.close();await once(server,'close');await rm(dir,{recursive:true,force:true});}
