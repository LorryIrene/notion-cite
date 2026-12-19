const assert=require('node:assert/strict'),C=require('./collections.js');
const A='AAAA1111',B='BBBB2222',D='DDDD4444',E='EEEE5555',F='FFFF6666';
const c=(key,name,parentCollection=false)=>({key,data:{name,parentCollection}});
const raw=[c(D,'EEG',B),c(B,'Sleep',A),c(A,'AUD'),c(E,'Sleep'),c(F,'BHI',A)];
const rows=C.collectionRows(raw),root='collections/'+A+'/items/top',child='collections/'+B+'/items/top',deep='collections/'+D+'/items/top',sib='collections/'+F+'/items/top';
let n=0;async function test(name,fn){await fn();n++;console.log('PASS',name);}
(async()=>{
await test('nested paths distinguish duplicate names',()=>{assert.equal(rows.find(x=>x.key===D).path,'AUD / Sleep / EEG');assert.equal(rows.find(x=>x.key===E).path,'Sleep');});
await test('single folder only or include descendants',()=>{assert.deepEqual(C.scopePaths(rows,A,false),[root]);assert.deepEqual(new Set(C.scopePaths(rows,A,true)),new Set([root,child,deep,sib]));assert.deepEqual(C.scopePaths(rows,'',true),['items/top']);});
await test('missing collection never falls back to library',()=>assert.throws(()=>C.scopePaths(rows,'ZZZZ9999',true)));
await test('cyclic and missing parents terminate',()=>{let r=C.collectionRows([c(A,'a',B),c(B,'b',A),c(D,'d','ZZZZ9999')]);assert.equal(r.length,3);assert.equal(C.scopePaths(r,A,true).length,2);});
await test('collection pagination beyond first 100',async()=>{let calls=[];const batch=Array.from({length:101},(_,i)=>c('Z'+String(i).padStart(7,'0'),'name'+i));const r=await C.readCollections(async(path,p)=>{calls.push([path,p.start]);return {batch:batch.slice(p.start,p.start+100),total:101};});assert.equal(r.length,101);assert.deepEqual(calls,[['collections',0],['collections',100]]);});
await test('scoped requests never read unrelated folders, shared paper deduplicated',async()=>{let calls=[];const r=await C.readScopedIndex(async(path,p)=>{calls.push(path);return {batch:[{key:'ONE'},{key:path}],total:2};},[root,child],x=>x);assert.deepEqual(calls,[root,child]);assert.equal(r.items.size,3);assert.equal(r.count,4);assert.equal(r.complete,true);});
await test('cap applies across descendants; incomplete scopes tracked',async()=>{let calls=[];let r=await C.readScopedIndex(async(path,p)=>{calls.push([path,p.limit]);return {batch:Array.from({length:p.limit},(_,i)=>({key:String(i)})),total:20};},[root,child],x=>x,3);assert.deepEqual(calls,[[root,3]]);assert.deepEqual(r.unfinished,[root,child]);assert.equal(r.complete,false);assert.equal(r.count,3);});
await test('bounded supplements restricted to unfinished paths',()=>{const r=C.supplementPlan([child,deep],['sleep','sleep','alcohol'],3);assert.equal(r.length,3);assert.ok(r.every(x=>[child,deep].includes(x.path)));});
await test('empty folder does not trigger whole-library fetch',async()=>{let r=await C.readScopedIndex(async(path)=>{assert.equal(path,root);return {batch:[],total:0};},[root],x=>x);assert.equal(r.items.size,0);assert.equal(r.complete,true);});
console.log(n+' collection tests passed. Mocked API only.');
})().catch(e=>{console.error(e);process.exitCode=1;});
