import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
const require=createRequire(import.meta.url),ts=require('typescript');
const js=ts.transpileModule(readFileSync('nodes/EvolutionApi/EvolutionApiBaileys7.node.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const module={exports:{}};let calls=0;class NodeApiError extends Error {}
const maps={safe:{read:async()=>{calls++;return []}}};
runInNewContext(js,{module,exports:module.exports,require:name=>name==='n8n-workflow'?{NodeApiError}:name.endsWith('/execute')?{resourceOperationsFunctions:maps}:{},Object});
const Node=module.exports.EvolutionApiBaileys7;const node=new Node();let params;const ctx={getNode:()=>({parameters:params}),helpers:{returnJsonArray:x=>x}};
for(const pair of [['constructor','call'],['safe','toString'],['__proto__','constructor'],[['safe'],'read'],['safe',['read']]]){params={resource:pair[0],operation:pair[1]};await assert.rejects(()=>node.execute.call(ctx));assert.equal(calls,0)}
params={resource:'safe',operation:'read'};await node.execute.call(ctx);assert.equal(calls,1);
console.log('Synthetic node dispatch guard passed');
