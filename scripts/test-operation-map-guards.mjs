import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
const require=createRequire(import.meta.url),ts=require('typescript');
let calls=0;class NodeOperationError extends Error { constructor(_node, message) { super(message); } }
function load(path) { const module={exports:{}}; const code=ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;runInNewContext(code,{module,exports:module.exports,require:name=>name==='n8n-workflow'?{NodeOperationError}:name.endsWith('baileys.metadata')?{BAILEYS_METHOD_METADATA:{}}:name.endsWith('evolutionRequest')?{evolutionRequest:async()=>{calls++;return {}}}:{},JSON,Set,Number});return module.exports; }
const {archiveOperation}=load('nodes/EvolutionApi/execute/archive/archiveOperation.ts');const {executeBaileysMethod}=load('nodes/EvolutionApi/execute/baileys/invokeBaileys.ts');
let operation;const ef={getNode:()=>({parameters:{operation}}),getNodeParameter:(name,_i,fallback)=>name==='operation'?operation:name==='instanceName'?'synthetic':fallback};
for(const name of ['toString','constructor','__proto__']) {operation=name;await assert.rejects(()=>archiveOperation(ef));await assert.rejects(()=>executeBaileysMethod(ef),/valid Baileys operation/);assert.equal(calls,0)}
operation='status';await archiveOperation(ef);assert.equal(calls,1);
console.log('Synthetic operation map guards passed');
