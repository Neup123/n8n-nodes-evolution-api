import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
const require=createRequire(import.meta.url),ts=require('typescript');
const code=ts.transpileModule(readFileSync('nodes/EvolutionApi/execute/messages/accountObservation.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const module={exports:{}};let count=0;class NodeOperationError extends Error {}
runInNewContext(code,{module,exports:module.exports,require:name=>name==='n8n-workflow'?{NodeOperationError}:{evolutionRequest:async()=>{count++;return {}}}});
let operation;const ef={getNode:()=>({parameters:{operation}}),getNodeParameter:()=> 'synthetic'};
for(const name of ['toString','constructor','__proto__','unknown']) {operation=name;await assert.rejects(()=>module.exports.accountObservation(ef));assert.equal(count,0)}
operation='get-new-chat-thread-cap';await module.exports.accountObservation(ef);assert.equal(count,1);
console.log('Synthetic account operation guard passed');
