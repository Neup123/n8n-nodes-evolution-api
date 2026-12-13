import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { EvolutionApiBaileys7 } = require('/opt/evolution-extension/nodes/EvolutionApi/EvolutionApiBaileys7.node.js');
const field = new EvolutionApiBaileys7().description.properties.find(p=>p.name==='reaction'&&p.displayOptions?.show?.operation?.includes('send-reaction'));
assert.equal(field.type,'options');
assert.notEqual(field.noDataExpression,true);
assert.equal(field.options.length,10);
assert.equal(field.default,'\u{1f44d}');
const requests=[];
const server=createServer(async(req,res)=>{
  let payload=''; for await(const chunk of req) payload+=chunk;
  requests.push({path:req.url,method:req.method,body:JSON.parse(payload),keyMatches:req.headers.apikey==='fixture-only'});
  res.writeHead(201,{'Content-Type':'application/json'}); res.end(JSON.stringify({status:'PENDING'}));
});
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
const temp=await mkdtemp(join(tmpdir(),'reaction-fixture-'));
const env={...process.env,N8N_USER_FOLDER:temp,DB_TYPE:'sqlite',N8N_DIAGNOSTICS_ENABLED:'false',N8N_VERSION_NOTIFICATIONS_ENABLED:'false',N8N_TEMPLATES_ENABLED:'false',N8N_ENFORCE_SETTINGS_FILE_PERMISSIONS:'true',N8N_RUNNERS_ENABLED:'false',N8N_SSRF_PROTECTION_ENABLED:'false'};
const run=promisify(execFile);
const cli=async(...args)=>{const r=await run('n8n',args,{env,timeout:120000,maxBuffer:8*1024*1024});console.log('CLI_OK',args[0]);return r.stdout};
const credentials=[{id:'FixtureCred00001',name:'Synthetic',type:'evolutionApi',data:{'server-url':'http://127.0.0.1:'+server.address().port,apikey:'fixture-only'}}];
const cases=[['FixtureChoice001','\u{1f44d}','\u{1f44d}'],['FixtureLegacy001','\u{1f680}','\u{1f680}'],['FixtureExpr00001',"={{ '\\u{1f984}' }}",'\u{1f984}']];
const workflows=cases.map(([id,reaction])=>({id,name:id,active:false,settings:{executionOrder:'v1'},nodes:[
{id:'manual',name:'Manual Trigger',type:'n8n-nodes-base.manualTrigger',typeVersion:1,position:[0,0],parameters:{}},
{id:'reaction',name:'Send Reaction',type:'CUSTOM.evolutionApiBaileys7',typeVersion:1,position:[200,0],credentials:{evolutionApi:{id:credentials[0].id,name:credentials[0].name}},parameters:{resource:'messages-api',operation:'send-reaction',instanceName:'fixture-instance',settingsTemplateId:'fixture-template',remoteJid:'15551234567@s.whatsapp.net',messageId:'synthetic-message',fromMe:false,reaction}}
],connections:{'Manual Trigger':{main:[[{node:'Send Reaction',type:'main',index:0}]]}}}));
try{
 console.log('N8N_VERSION',(await cli('--version')).trim());
 const credPath=join(temp,'credentials.json'), wfPath=join(temp,'workflows.json');
 await writeFile(credPath,JSON.stringify(credentials),{mode:0o600});await writeFile(wfPath,JSON.stringify(workflows));
 await cli('import:credentials','--input='+credPath);await cli('import:workflow','--input='+wfPath);
 for(const w of workflows) await cli('execute','--id='+w.id);
 assert.equal(requests.length,cases.length);
 for(const [i,r] of requests.entries()) {assert.equal(r.method,'POST');assert.equal(r.path,'/message/sendReaction/fixture-instance');assert.equal(r.keyMatches,true);assert.equal(r.body.reaction,cases[i][2]);assert.equal(r.body.settingsTemplateId,'fixture-template');assert.deepEqual(r.body.key,{remoteJid:'15551234567@s.whatsapp.net',fromMe:false,id:'synthetic-message'});}
 console.log('REACTION_RUNTIME_PASS: compiled selector, saved arbitrary emoji, expression, exact HTTP payload');
}catch(e){console.error(e.message,e.stdout,e.stderr);process.exitCode=1}finally{await new Promise(resolve=>server.close(resolve));await rm(temp,{recursive:true,force:true})}
