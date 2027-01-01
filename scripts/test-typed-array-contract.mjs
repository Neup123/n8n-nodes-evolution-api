import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
const require=createRequire(import.meta.url),ts=require('typescript');
const source=readFileSync('nodes/EvolutionApi/execute/baileys/invokeBaileys.ts','utf8');
const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const module={exports:{}};let requests=0;
class NodeOperationError extends Error {}
const metadata={example:{group:'test',parameters:[{name:'ids',required:true,schema:{type:'array',items:{type:'string',minLength:1},minItems:1,uniqueItems:true}},{name:'mode',required:true,schema:{type:'string',enum:['safe','other']}},{name:'label',required:true,schema:{type:'string'}},{name:'payload',required:true,schema:{type:'object'}},{name:'values',required:true,schema:{type:'array',items:{type:'number'}}},{name:'objects',required:true,schema:{type:'array',items:{type:'object'}}},{name:'enabled',required:true,schema:{type:'boolean'}},{name:'count',required:true,schema:{type:'number'}}]}};
function stub(name){if(name==='n8n-workflow')return {NodeOperationError};if(name.endsWith('baileys.metadata'))return {BAILEYS_METHOD_METADATA:metadata};if(name.endsWith('baileys.fields'))return {baileysParameterFieldName:(_m,n)=>n,isStableExplicitField:()=>false};if(name.endsWith('evolutionRequest'))return {evolutionRequest:async()=>{requests++;return {}}};throw Error(name)}
runInNewContext(code,{module,exports:module.exports,require:stub,JSON,TypeError,Set});
let ids, mode='safe', label='synthetic', payload={}, values=[1], objects=[{}], enabled=true, count=1;const ef={getNode:()=>({parameters:{operation:'example'}}),getNodeParameter:(name,_i,fallback)=>name==='instanceName'?'synthetic':name==='ids'?ids:name==='mode'?mode:name==='label'?label:name==='payload'?payload:name==='values'?values:name==='objects'?objects:name==='enabled'?enabled:name==='count'?count:fallback};
for(const v of [[],['a','a'],['a',' '], '["a",""]']){ids=v;await assert.rejects(()=>module.exports.executeBaileysMethod(ef));assert.equal(requests,0)}
ids=['a','b'];mode='invalid';await assert.rejects(()=>module.exports.executeBaileysMethod(ef));assert.equal(requests,0);mode='safe';label=42;await assert.rejects(()=>module.exports.executeBaileysMethod(ef));assert.equal(requests,0);label='synthetic';payload='[]';await assert.rejects(()=>module.exports.executeBaileysMethod(ef));assert.equal(requests,0);payload={};values='{}';await assert.rejects(()=>module.exports.executeBaileysMethod(ef));assert.equal(requests,0);values=[1];objects=[null];await assert.rejects(()=>module.exports.executeBaileysMethod(ef));assert.equal(requests,0);objects=[{}];enabled='false';await assert.rejects(()=>module.exports.executeBaileysMethod(ef));assert.equal(requests,0);enabled=false;count=Infinity;await assert.rejects(()=>module.exports.executeBaileysMethod(ef));assert.equal(requests,0);count=0;await module.exports.executeBaileysMethod(ef);assert.equal(requests,1);
console.log('Synthetic typed array contract passed');
