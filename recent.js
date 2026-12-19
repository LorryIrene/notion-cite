(function(root){
'use strict';
const KEY=/^[A-Z0-9]{8}$/;
function date(item){const d=Date.parse(item?.data?.dateAdded||'');return Number.isFinite(d)?d:-Infinity;}
function eligible(item){return KEY.test(item?.key||'')&&typeof item?.data?.title==='string'&&item.data.title.trim()&&!['note','attachment','annotation'].includes(item.data.itemType);}
async function recentItems(fetchPage,paths,{limit=8,maxPaths=16,pageSize=32,maxPages=3}={}){
 const map=new Map(),chosen=[...new Set(paths)],visited=chosen.slice(0,maxPaths);let complete=visited.length===chosen.length;
 for(const path of visited){
  let start=0,found=0,done=false;
  for(let page=0;page<maxPages;page++){
   const {batch,total}=await fetchPage(path,{include:'data',limit:pageSize,start,sort:'dateAdded',direction:'desc'});
   if(!Array.isArray(batch)||batch.length>pageSize)throw Error('Zotero 返回无效的最近文献列表。');
   for(const x of batch)if(eligible(x)){found++;if(!map.has(x.key)||date(x)>date(map.get(x.key)))map.set(x.key,x);}
   start+=batch.length;
   if(found>=limit||batch.length<pageSize||(total!==null&&total!==undefined&&start>=total)){done=true;break;}
  }
  if(!done)complete=false;
 }
 const items=[...map.values()].sort((a,b)=>(date(b)-date(a)||0)||a.key.localeCompare(b.key)).slice(0,limit);
 return {items,complete};
}
function orderCitations(items,formatted){const map=new Map(formatted.map(x=>[x.key,x]));return items.map(x=>map.get(x.key)).filter(x=>eligible(x)&&x.citation);}
const api={recentItems,orderCitations};if(typeof module!=='undefined')module.exports=api;else root.CiteRecent=api;
})(globalThis);
