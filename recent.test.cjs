const assert=require('node:assert/strict'),R=require('./recent.js');
const A='AAAA1111',B='BBBB2222',C='CCCC3333',D='DDDD4444',E='EEEE5555';
const item=(key,day,extras={})=>({key,data:{title:'Paper '+key,dateAdded:'2026-01-'+String(day).padStart(2,'0')+'T12:00:00Z',date:'1990',itemType:'journalArticle',...extras}});
let n=0;async function test(name,fn){await fn();n++;console.log('PASS',name);}
(async()=>{
await test('sort by date added not publication year and deduplicate',async()=>{let calls=[];let r=await R.recentItems(async(path,p)=>{calls.push([path,p.sort,p.direction]);return {batch:path==='a'?[item(A,3),item(B,2)]:[item(C,5),item(A,3)],total:2};},['a','b'],{limit:3});assert.deepEqual(r.items.map(x=>x.key),[C,A,B]);assert.deepEqual(calls,[['a','dateAdded','desc'],['b','dateAdded','desc']]);assert.equal(r.complete,true);});
await test('exclude notes and standalone attachments and paginate',async()=>{let calls=[];let r=await R.recentItems(async(path,p)=>{calls.push(p.start);return {batch:p.start===0?[item(A,6,{itemType:'note'}),item(B,5,{itemType:'attachment'})]:[item(C,4),item(D,3)],total:4};},['a'],{limit:2,pageSize:2});assert.deepEqual(r.items.map(x=>x.key),[C,D]);assert.deepEqual(calls,[0,2]);});
await test('default eight items',async()=>{let r=await R.recentItems(async()=>({batch:Array.from({length:10},(_,i)=>item('Z'+String(i).padStart(7,'0'),10-i)),total:10}),['items/top']);assert.equal(r.items.length,8);});
await test('scope cap explicit and never expands to library',async()=>{let calls=[];let r=await R.recentItems(async(path)=>{calls.push(path);return {batch:[item(A,3)],total:1};},['a','b','c'],{maxPaths:2});assert.deepEqual(calls,['a','b']);assert.equal(r.complete,false);});
await test('empty and page cap',async()=>{let r=await R.recentItems(async()=>({batch:[],total:0}),['a']);assert.equal(r.items.length,0);assert.equal(r.complete,true);r=await R.recentItems(async()=>({batch:[item(A,1,{itemType:'note'})],total:10}),['a'],{pageSize:1,maxPages:2});assert.equal(r.complete,false);});
await test('APA results retain recent order and exclude absent citations',()=>{let a=item(A,3),b=item(B,2),c=item(C,1);let result=R.orderCitations([a,b,c],[{...b,citation:'B'},{...a,citation:'A'},c,{...item(E,4),citation:'E'}]);assert.deepEqual(result.map(x=>x.key),[A,B]);});
console.log(n+' recent tests passed. Mocked API only.');
})().catch(e=>{console.error(e);process.exitCode=1;});
