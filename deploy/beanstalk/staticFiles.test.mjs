import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {request} from 'node:http';
import {gunzipSync} from 'node:zlib';
import {compressedBuildFiles} from './staticFiles.mjs';
test('public static gzip honors negotiation and never compresses private API responses',async t=>{
 const root=await mkdtemp(join(tmpdir(),'field-static-'));t.after(()=>rm(root,{recursive:true,force:true}));await writeFile(join(root,'index.html'),'<h1>Synthetic field shell</h1>');const app=express();app.get('/api/private',(_req,res)=>res.set('Cache-Control','no-store').json({private:true}));app.use(compressedBuildFiles(root));app.use(express.static(root));const server=app.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(resolve=>server.close(resolve)));
 const get=(path,encoding)=>new Promise((resolve,reject)=>{const req=request({host:'127.0.0.1',port:server.address().port,path,headers:{'Accept-Encoding':encoding}},res=>{const chunks=[];res.on('data',b=>chunks.push(b));res.on('end',()=>resolve({headers:res.headers,status:res.statusCode,body:Buffer.concat(chunks)}));});req.on('error',reject);req.end();});
 const compressed=await get('/','gzip');assert.equal(compressed.headers['content-encoding'],'gzip');assert.match(compressed.headers['content-type'],/^text\/html/);assert.match(compressed.headers.vary,/Accept-Encoding/);assert.equal(gunzipSync(compressed.body).toString(),'<h1>Synthetic field shell</h1>');const identity=await get('/','gzip;q=0, identity');assert.equal(identity.headers['content-encoding'],undefined);assert.equal(identity.body.toString(),gunzipSync(compressed.body).toString());const api=await get('/api/private','gzip');assert.equal(api.headers['content-encoding'],undefined);assert.equal(api.headers['cache-control'],'no-store');assert.equal((await get('/../secret.js','gzip')).status,404);
});
