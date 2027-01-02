import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
const require=createRequire(import.meta.url),ts=require('typescript');
const compile=path=>ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const metadata={};runInNewContext(compile('nodes/EvolutionApi/properties/baileys.metadata.ts'),{exports:metadata});
let calls=0;class NodeOperationError extends Error {}
const module={exports:{}};
const stub=name=>name==='n8n-workflow'?{NodeOperationError}:name.endsWith('baileys.metadata')?metadata:name.endsWith('baileys.fields')?{baileysParameterFieldName:(_m,n)=>n,isStableExplicitField:()=>false}:name.endsWith('evolutionRequest')?{evolutionRequest:async()=>{calls++;return {}}}:(()=>{throw Error(name)})();
runInNewContext(compile('nodes/EvolutionApi/execute/baileys/invokeBaileys.ts'),{module,exports:module.exports,require:stub,JSON,TypeError,Set,Number});
let messages;const params={operation:'star'};const ef={getNode:()=>({parameters:params}),getNodeParameter:(name,_i,fallback)=>name==='instanceName'?'synthetic':name==='jid'?'synthetic@g.us':name==='messages'?messages:name==='star'?false:fallback};
for(const v of [[{}],[{id:3}],[{id:'m',fromMe:'false'}],[{id:'m',unknown:true}]]){messages=v;await assert.rejects(()=>module.exports.executeBaileysMethod(ef));assert.equal(calls,0)}
messages=[{id:'synthetic',fromMe:false}];await module.exports.executeBaileysMethod(ef);assert.equal(calls,1);
console.log('Synthetic star metadata contract passed');
