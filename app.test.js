import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from './app.js';
test('feed privacy, mutual likes, duplicate swipes, persistence and exhaustion',async()=>{
 const folder=mkdtempSync(join(tmpdir(),'coy-'));
 async function open(){
   const store=createApp(join(folder,'db'));
   const server=store.app.listen(0,'127.0.0.1');
   await new Promise(resolve=>server.once('listening',resolve));
   const base='http://127.0.0.1:'+server.address().port;
   return {get:async route=>(await fetch(base+route)).json(),swipe:(id,decision)=>fetch(base+'/swipe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,decision})}),close:async()=>{await new Promise(resolve=>server.close(resolve));store.close();}};
 }
 let api=await open();
 try{
   const profiles=await api.get('/feed');
   assert.equal(profiles.length,30);
   for(const p of profiles)assert.deepEqual(Object.keys(p).sort(),['age','bio','city','id','interests','name','photo']);
   assert.deepEqual(await api.get('/matches'),[]);
   assert.equal((await api.swipe(0,'like')).status,400);
   assert.deepEqual(await (await api.swipe(1,'like')).json(),{matched:false});
   assert.deepEqual(await (await api.swipe(6,'pass')).json(),{matched:false});
   assert.deepEqual(await (await api.swipe(2,'like')).json(),{matched:true});
   assert.equal((await api.swipe(2,'pass')).status,409);
   await api.close();api=await open();
   const remaining=await api.get('/feed');
   assert.equal(remaining.length,27);
   assert.deepEqual((await api.get('/matches')).map(p=>p.id),[2]);
   for(const p of remaining)assert.equal((await api.swipe(p.id,'pass')).status,200);
   assert.deepEqual(await api.get('/feed'),[]);
 }finally{await api.close();rmSync(folder,{recursive:true,force:true});}
});
