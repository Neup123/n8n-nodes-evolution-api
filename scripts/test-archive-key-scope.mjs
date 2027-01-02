import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
const source=(await readFile(new URL('../nodes/EvolutionApi/execute/evolutionRequest.ts',import.meta.url),'utf8')).replace(/^import .* from 'n8n-workflow';\s*/,'');
const {evolutionRequest}=await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);
let observed;const ef={getCredentials:async()=>({'server-url':'http://synthetic.invalid',apikey:'synthetic',archiveApiKey:'archive-synthetic'}),getNodeParameter:(_n,_i,f)=>f,helpers:{request:async options=>{observed=options}}};
for(const path of ['/archive','/archive/status','/archive/messages/example']){await evolutionRequest(ef,{uri:path,method:'GET'});assert.equal(observed.headers['x-archive-key'],'archive-synthetic')}
for(const path of ['/baileys/messages/example','/archive-evil','/chat/findMessages/example']){await evolutionRequest(ef,{uri:path,method:'POST'});assert.equal(observed.headers['x-archive-key'],undefined);assert.equal(observed.headers.apikey,'synthetic')}
console.log('Synthetic archive credential scope passed; no network');
