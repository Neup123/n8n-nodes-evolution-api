// A synthetic loopback receiver; not an n8n runtime or Evolution server.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const Ajv=require('ajv');
const contract=require('../test/fixtures/receipt-contract.json');
const validate=new Ajv().compile({ $ref:'#/components/schemas/Receipt', components:{schemas:contract.schemas} });
let accepted=0;
const server=createServer(async (req,res)=>{
  const chunks=[];for await(const chunk of req)chunks.push(chunk);
  let body;try { body=JSON.parse(Buffer.concat(chunks).toString()); } catch { res.writeHead(400).end();return; }
  if(req.method!=='POST'||req.url!=='/synthetic-webhook'||body.event!=='message-receipt.update'||!Array.isArray(body.data)||!body.data.every(validate)){res.writeHead(422).end();return;}
  accepted++;res.writeHead(204).end();
});
server.listen(0,'127.0.0.1');await once(server,'listening');
try {
 const url=`http://127.0.0.1:${server.address().port}/synthetic-webhook`;
 const item={key:{remoteJid:'15551234567@s.whatsapp.net',id:'SYNTHETIC',fromMe:true},receipt:{userJid:'15551234567@s.whatsapp.net',playedTimestamp:1760000001}};
 const send=body=>fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
 assert.equal((await send({event:'message-receipt.update',data:[item]})).status,204);
 assert.equal((await send({event:'message-receipt.update',data:[{...item,receipt:{playedTimestamp:'invalid'}}]})).status,422);
 assert.equal(accepted,1);console.log('synthetic receipt HTTP contract smoke passed');
} finally {server.close();await once(server,'close');}
