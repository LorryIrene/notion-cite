(function(root){
'use strict';
const STOP=new Set('a an the of in on at to for from and or with by as is are was were be been this that these those et al study research article paper'.split(' '));
function normalize(s){return String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');}
function queryTokens(s){const all=[...new Set(normalize(s).split(' ').filter(Boolean))],filtered=all.filter(x=>!STOP.has(x));return filtered.length?filtered:all;}
function doi(s){return String(s??'').trim().toLowerCase().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/,'').replace(/[.,;]+$/,'');}
function field(s){const text=normalize(s);return {text,words:[...new Set(text.split(' ').filter(Boolean))]};}
function metadata(item){
 const d=item?.data||{};if(!item?.key||!d.title||['attachment','note','annotation'].includes(d.itemType))return null;
 const creators=(d.creators||[]).map(c=>[c.firstName,c.lastName,c.name].filter(Boolean).join(' ')).join(' ');
 return {key:item.key,title:d.title,creator:field(creators),titleField:field(d.title),year:String(d.date||'').match(/(?:^|\D)(\d{4})(?:\D|$)/)?.[1]||'',venue:field([d.publicationTitle,d.journalAbbreviation,d.bookTitle,d.publisher,d.conferenceName,d.university].filter(Boolean).join(' ')),tags:field((d.tags||[]).map(t=>t.tag||'').join(' ')),abstract:field(String(d.abstractNote||'').slice(0,6000)),doi:doi(d.DOI),doiField:field(d.DOI)};
}
function editDistance(a,b){
 if(Math.abs(a.length-b.length)>2)return 3;
 let prev2=null,prev=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){let row=[i];for(let j=1;j<=b.length;j++){let x=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])x=Math.min(x,prev2[j-2]+1);row[j]=x;}prev2=prev;prev=row;}return prev[b.length];
}
function match(t,f,allowTypo=true){
 if(!f.text)return 0;if(f.words.includes(t))return 1;if(/^\d+$/.test(t))return 0;
 if(t.length>=2&&f.text.includes(t))return .82;
 if(!allowTypo||! /^[a-z]{4,}$/.test(t)||t.length>60)return 0;
 let max=t.length>=8?2:1,best=0;
 for(const w of f.words){if(!/^[a-z]{3,}$/.test(w)||Math.abs(w.length-t.length)>max)continue;let d=editDistance(t,w);if(d<=max)best=Math.max(best,d===1?.69:.49);}
 return best;
}
function rank(items,query){
 const ts=queryTokens(query),phrase=normalize(query),qd=doi(query);if(!ts.length)return [];
 const ranked=[];
 for(const item of items){
  if(!item)continue;
  if(/^10\.\d{4,9}\//.test(qd)&&item.doi===qd){ranked.push({item,exact:true,score:10000,matched:ts.length,total:ts.length,kind:'DOI 精确匹配'});continue;}
  let sum=0,matched=0,strong=0;
  for(const t of ts){
   const v=/^\d{4}$/.test(t)?(item.year===t?10:0):Math.max(10*match(t,item.titleField),12*match(t,item.creator),5*match(t,item.venue),5*match(t,item.tags),2.5*match(t,item.abstract,false),7*match(t,item.doiField,false));
   if(v>0){matched++;sum+=v;if(v>=6)strong++;}
  }
  if(!matched)continue;
  let score=matched/ts.length*100+sum/ts.length*3+strong/ts.length*8;
  if(phrase.length>=4&&item.titleField.text.includes(phrase))score+=18;
  if(phrase.length>=4&&item.creator.text.includes(phrase))score+=18;
  ranked.push({item,exact:false,score,matched,total:ts.length,kind:matched===ts.length?'全部关键词匹配':matched+'/'+ts.length+' 个关键词匹配'});
 }
 return ranked.sort((a,b)=>Number(b.exact)-Number(a.exact)||b.matched-a.matched||b.score-a.score||Number(b.item.year)-Number(a.item.year)||a.item.title.localeCompare(b.item.title)||a.item.key.localeCompare(b.item.key));
}
const api={normalize,queryTokens,metadata,editDistance,rank};if(typeof module!=='undefined')module.exports=api;else root.CiteSearch=api;
})(globalThis);
