(function(root){
'use strict';
const KEY=/^[A-Z0-9]{8}$/;
function collectionRows(raw){
 const m=new Map();
 for(const x of raw){const d=x?.data;if(!KEY.test(x?.key||'')||typeof d?.name!=='string')continue;m.set(x.key,{key:x.key,name:d.name,parent:KEY.test(d.parentCollection||'')?d.parentCollection:null});}
 const children=new Map();for(const c of m.values()){let p=m.has(c.parent)?c.parent:null;if(!children.has(p))children.set(p,[]);children.get(p).push(c);}
 for(const a of children.values())a.sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true})||a.key.localeCompare(b.key));
 const seen=new Set(),rows=[];
 function walk(c,ancestors){if(seen.has(c.key))return;seen.add(c.key);const path=[...ancestors,c.name];rows.push({...c,depth:ancestors.length,path:path.join(' / ')});for(const k of children.get(c.key)||[])walk(k,path);}
 for(const c of children.get(null)||[])walk(c,[]);
 for(const c of m.values())walk(c,[]); // malformed cycle/orphan never loops
 return rows;
}
function scopePaths(rows,key,descendants){
 if(!key)return ['items/top'];
 if(!KEY.test(key)||!rows.some(c=>c.key===key))throw Error('所选文献分类已不存在，请刷新分类并重新选择。');
 const keys=[key],seen=new Set(keys);
 if(descendants)for(let i=0;i<keys.length;i++)for(const c of rows)if(c.parent===keys[i]&&!seen.has(c.key)){seen.add(c.key);keys.push(c.key);}
 return keys.map(k=>'collections/'+k+'/items/top');
}
function pageDone(batch,start,total){return batch.length<100||(total!==null&&start+batch.length>=total);}
async function readCollections(fetchPage,limit=10000){
 const all=[];for(let start=0;start<limit;start+=100){
  const {batch,total}=await fetchPage('collections',{include:'data',limit:100,start});
  if(!Array.isArray(batch))throw Error('Zotero 返回无效分类列表。');
  all.push(...batch);
  if(pageDone(batch,start,total))return collectionRows(all);
 }
 throw Error('分类数量超过安全上限，无法完整读取；请联系维护者。');
}
// Cap actual returned records across all selected collections, not unique
// keys; records shared across folders are deduplicated before ranking.
async function readScopedIndex(fetchPage,paths,metadata,limit=3000){
 const items=new Map(),unfinished=[];let count=0;
 for(const path of paths){
  if(count>=limit){unfinished.push(path);continue;}
  let start=0,done=false;
  while(count<limit){
   const size=Math.min(100,limit-count);
   const {batch,total}=await fetchPage(path,{include:'data',limit:size,start,sort:'dateModified',direction:'desc'});
   if(!Array.isArray(batch)||batch.length>size)throw Error('Zotero 返回无效文献分页。');
   for(const x of batch){const m=metadata(x);if(m)items.set(m.key,m);}
   count+=batch.length;start+=batch.length;
   if(batch.length<size||(total!==null&&start>=total)){done=true;break;}
  }
  if(!done)unfinished.push(path);
 }
 return {items,count,complete:unfinished.length===0,unfinished};
}
function supplementPlan(paths,terms,max=12){
 const out=[];for(const term of [...new Set(terms)])for(const path of paths){if(out.length>=max)return out;out.push({path,term});}return out;
}
const api={collectionRows,scopePaths,readCollections,readScopedIndex,supplementPlan};if(typeof module!=='undefined')module.exports=api;else root.CiteCollections=api;
})(globalThis);
