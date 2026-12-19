(function(root){
'use strict';
const KEY=/^[A-Z0-9]{8}$/;
const MARK='notion-cite-v1';
const PART=MARK+'-part';
const NARRATIVE=MARK+'-narrative';
const REF_MARK='https://www.zotero.org/#notion-cite-references-v1';
const REF_TITLE='References · Notion Cite（自动维护）';
function isManaged(b){let r=b?.toggle?.rich_text;return b?.type==='toggle'&&r?.length===1&&r[0].text?.content===REF_TITLE&&r[0].text?.link?.url===REF_MARK;}
function managedBlocks(bs){return bs.filter(isManaged);}
function rawLinks(t){return String(t||'').match(/https:\/\/www\.zotero\.org\/users\/\d+\/items\/[A-Z0-9]{8}#notion-cite-v1(?:-narrative)?(?![\w-])/g)||[];}
function sameRefs(a,b){return JSON.stringify([...new Set(a)].sort())===JSON.stringify([...new Set(b)].sort());}
function rtSignature(rt){return JSON.stringify(rt.map(r=>[r.type,r.text?.content,r.text?.link?.url||null,!!r.annotations?.italic,!!r.annotations?.bold,!!r.annotations?.underline,!!r.annotations?.strikethrough,!!r.annotations?.code,r.annotations?.color||'default']));}
function planRefs(old,desired){if(old.some(b=>b.type!=='paragraph'||b.has_children||!b.paragraph?.rich_text?.every(r=>r.type==='text')))throw Error('References 中包含非托管内容，请移出该区域后重试。');let patch=[],append=[],remove=[];for(let i=0;i<desired.length;i++){if(!old[i])append.push(desired[i]);else if(rtSignature(old[i].paragraph.rich_text)!==rtSignature(desired[i]))patch.push({id:old[i].id,rt:desired[i]});}for(let i=desired.length;i<old.length;i++)remove.push(old[i].id);return {patch,append,remove};}
function link(user,key,part=false){if(!/^\d+$/.test(String(user))||!KEY.test(key))throw Error('文献标识无效');return `https://www.zotero.org/users/${user}/items/${key}#${part==='narrative'?NARRATIVE:part?PART:MARK}`;}
function parseLink(raw){try{let u=new URL(raw);let m=u.pathname.match(/^\/users\/(\d+)\/items\/([A-Z0-9]{8})\/?$/);return u.origin==='https://www.zotero.org'&&(u.hash==='#'+MARK||u.hash==='#'+PART||u.hash==='#'+NARRATIVE)&&m?{user:m[1],key:m[2],...(u.hash==='#'+PART?{part:true}:u.hash==='#'+NARRATIVE?{narrative:true}:{})}:null;}catch{return null;}}
function pageId(value){let s=String(value||'').trim().split(/[?#]/)[0].replace(/\/$/,'');let m=s.match(/([0-9a-f]{32}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i);if(!m)throw Error('无法识别 Notion 页面 ID，请粘贴页面链接（不是数据库视图 ID）。');return m[1].replace(/-/g,'');}
function notionPageUrl(raw){try{let u=new URL(raw);if(u.protocol!=='https:'||!(u.hostname==='notion.so'||u.hostname==='www.notion.so'||u.hostname==='app.notion.com'||u.hostname.endsWith('.notion.site')))return '';pageId(u.href);return u.origin+u.pathname;}catch{return '';}}
function escape(s){return String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));}
function scan(blocks,user){let matches=[],foreign=[],unsupported=[];for(let b of blocks){if(isManaged(b))continue;let p=b[b.type]||{};let lists=Array.isArray(p.rich_text)?[{list:p.rich_text,field:'rich_text'}]:Array.isArray(p.cells)?p.cells.map((list,i)=>({list,field:'cells',cell:i})):[];function add(c,record){if(c.user!==String(user))foreign.push(record);else if(record.unsupported)unsupported.push(record);else matches.push(record);}if(['bookmark','embed'].includes(b.type)){let c=parseLink(p.url);if(c)add(c,{block:b,key:c.key,text:p.url,field:'url',urlMode:true});}for(let {list,field,cell} of lists)list.forEach((r,i)=>{let text=r.plain_text??r.text?.content??'',url=r.text?.link?.url||r.href,c=parseLink(url);if(c){add(c,{block:b,index:i,field,cell,key:c.key,text,urlMode:text.trim()===url,unsupported:r.type!=='text'});return;}for(let raw of rawLinks(text)){let c=parseLink(raw);if(c)add(c,{block:b,index:i,field,cell,key:c.key,text,urlMode:true,unsupported:r.type!=='text'});}});}return {matches,foreign,unsupported,keys:[...new Set(matches.map(m=>m.key))]};}
function writable(r){let o={type:r.type};if(r.annotations)o.annotations={...r.annotations};if(r.type==='text')o.text={content:r.text.content,link:r.text.link??null};else if(r.type==='equation')o.equation={expression:r.equation.expression};else if(r.type==='mention'){let m=r.mention; if(!m||!['user','page','database','date','link_preview','template_mention','link_mention','custom_emoji'].includes(m.type))throw Error('区块含无法安全保留的 mention');o.mention={type:m.type,[m.type]:m[m.type]};}else throw Error('区块包含未知富文本类型');return o;}

function citationBody(value){
 const t=String(value||'').trim();
 if(!/^\([^()\n]+\)$/.test(t))throw Error('Zotero 返回了不支持的 APA 引文格式；请检查文献。');
 return t.slice(1,-1).trim();
}

// Convert Zotero's isolated APA parenthetical label, not an arbitrary sentence.
// Last comma separates the date; unsupported forms are rejected rather than guessed.
function narrativeCitation(value){
 const body=citationBody(value);
 const match=body.match(/^(.+),\s*((?:\d{4}[a-z]?(?:[\/–-]\d{2,4}[a-z]?)?|n\.d\.(?:-?[a-z])?|in press(?:-?[a-z])?))$/i);
 if(!match||!match[1].trim())throw Error('该文献的 APA 作者—年份格式暂不支持叙述式转换，请使用括号式引用并人工核对。');
 return match[1].trim().replace(/ & /g,' and ')+' ('+match[2]+')';
}
function formatCitation(value,parsed){return parsed?.part?citationBody(value):parsed?.narrative?narrativeCitation(value):value;}
function citationForMode(user,key,value,mode){
 if(mode==='url'){const url=link(user,key);return {url,text:url};}
 if(mode==='narrative')return {url:link(user,key,'narrative'),text:narrativeCitation(value)};
 return {url:link(user,key),text:value};
}

function clusterParts(items){
 const unique=new Map();for(const i of items)if(!unique.has(i.key))unique.set(i.key,{...i,label:citationBody(i.citation)});
 if(unique.size<2)throw Error('请至少选择两篇不同文献。');
 const parts=[...unique.values()],collator=new Intl.Collator('en',{sensitivity:'base',numeric:true});
 parts.sort((a,b)=>collator.compare(a.label,b.label)||a.key.localeCompare(b.key));
 if(parts.some((p,i)=>i>0&&collator.compare(p.label,parts[i-1].label)===0))throw Error('存在相同作者—年份的不同文献；暂不支持自动 a/b 消歧，请人工核对。');
 return parts;
}
function textRun(content,url=null,annotations){return {type:'text',text:{content,link:url?{url}:null},...(annotations?{annotations:{...annotations}}:{})};}
function clusterRich(user,items){
 const rt=[textRun('(')];clusterParts(items).forEach((p,i)=>{if(i)rt.push(textRun('; '));rt.push(textRun(p.label,link(user,p.key,true),p.annotations));});rt.push(textRun(')'));return rt;
}
// Only complete adjacent marked citations within one rich-text block.
function planMerge(rt,user,labels){
 if(!rt.every(r=>r.type==='text'||r.type==='equation'))return {rt:null,groups:[]};
 const tokens=[];
 for(const r of rt){
  if(r.type!=='text'){tokens.push({r:writable(r)});continue;}
  const t=r.text.content,u=r.text.link?.url,c=parseLink(u);
  if(c&&!c.part&&!c.narrative&&c.user===String(user)&&!r.annotations?.code&&labels.has(c.key)&&(t.trim()===u||t.trim()===labels.get(c.key))){
   tokens.push({r:writable(r),key:c.key});continue;
  }
  if(u||r.annotations?.code){tokens.push({r:writable(r)});continue;}
  const pattern=/https:\/\/www\.zotero\.org\/users\/\d+\/items\/[A-Z0-9]{8}#notion-cite-v1(?![\w-])/g;let pos=0;
  for(const m of t.matchAll(pattern)){
   const parsed=parseLink(m[0]);if(!parsed||parsed.user!==String(user)||!labels.has(parsed.key))continue;
   if(m.index>pos)tokens.push({r:textRun(t.slice(pos,m.index),null,r.annotations)});
   tokens.push({r:textRun(m[0],null,r.annotations),key:parsed.key});pos=m.index+m[0].length;
  }
  if(pos<t.length||!t.length)tokens.push({r:textRun(t.slice(pos),null,r.annotations)});
 }
 const sep=x=>x&&!x.key&&x.r.type==='text'&&!x.r.text.link&&!x.r.annotations?.code&&/^[ \t\u00a0,;，；]*$/.test(x.r.text.content);
 const out=[],groups=[];
 for(let i=0;i<tokens.length;){
  if(!tokens[i].key){out.push(tokens[i++].r);continue;}
  let end=i,chosen=[tokens[i]],j=i+1;
  while(j<tokens.length){while(sep(tokens[j]))j++;if(!tokens[j]?.key)break;chosen.push(tokens[j]);end=j;j++;}
  if(new Set(chosen.map(x=>x.key)).size<2){out.push(tokens[i++].r);continue;}
  const next=clusterRich(user,chosen.map(x=>({key:x.key,citation:labels.get(x.key),annotations:x.r.annotations})));
  groups.push({old:tokens.slice(i,end+1).map(x=>x.r.text?.content||'').join(''),next:next.map(x=>x.text.content).join('')});out.push(...next);i=end+1;
 }
 if(!groups.length)return {rt:null,groups};
 if(out.length>100||out.some(r=>r.type==='text'&&r.text.content.length>2000))throw Error('合并后的富文本超出 Notion 区块限制，请拆分段落。');
 return {rt:out,groups};
}


// Locate the exact user-selected text within one API block. Never guess offsets
// or expand a selection to adjacent citations. Reject repeated matches.
function selectedSpan(rt,user,selection){
 if(!Array.isArray(rt)||!rt.every(r=>r.type==='text'&&typeof r.text?.content==='string'))throw Error('选区所在区块含复杂富文本，暂不能安全合并。');
 const wanted=String(selection||'').replace(/^[ \t\u00a0]+|[ \t\u00a0]+$/g,'');
 if(!wanted||/[\r\n]/.test(wanted)||wanted.length>20000)throw Error('请选择同一段落内完整的两个或多个引用，不要跨行。');
 const full=rt.map(r=>r.text.content).join(''),start=full.indexOf(wanted);
 if(start<0||full.indexOf(wanted,start+1)!==-1)throw Error('选中文字与 Notion API 正文不一致，或在此段重复出现。请重新选择完整引用；必要时刷新页面。');
 const end=start+wanted.length,before=[],after=[],picked=[],parts=[];
 let pos=0,depth=0;
 function delimiters(t){
  if(!/^[ \t\u00a0,;，；()（）]*$/.test(t))throw Error('选区包含普通正文或不支持的分隔符，请仅选择引用。');
  for(const c of t){if(c==='('||c==='（')depth++;else if(c===')'||c==='）'){if(--depth<0)throw Error('请选中联合引文的完整括号。');}}
 }
 function add(c,display,annotations){
  if(!c||c.user!==String(user))throw Error('选区包含不属于当前 Zotero 文献库的链接。');
  if(annotations?.code)throw Error('不能合并代码格式中的引用。');
  if(c.narrative)throw Error('叙述式引用可能是句子主语，不能直接合并为括号式；请保留原句或重新插入括号式引用。');
  if(c.part&&depth<1)throw Error('请连同已有联合引文的整个括号一起选中。');
  parts.push({key:c.key,part:!!c.part,display,annotations});
 }
 for(const r of rt){
  const t=r.text.content,lo=pos,hi=pos+t.length;pos=hi;
  if(hi<=start){before.push(writable(r));continue;}
  if(lo>=end){after.push(writable(r));continue;}
  const a=Math.max(0,start-lo),b=Math.min(t.length,end-lo),url=r.text.link?.url;
  if(url&&(a!==0||b!==t.length))throw Error('选区切断了超链接，请完整选中每条引用。');
  if(a>0)before.push(textRun(t.slice(0,a),null,r.annotations));
  if(b<t.length)after.push(textRun(t.slice(b),null,r.annotations));
  const piece=t.slice(a,b);picked.push(piece);
  if(url){
   const c=parseLink(url);
   if(!c)throw Error('选区包含非 Notion Cite 链接。');
   // Parentheses attached to a malformed cluster member are recognized, but
   // the visible member must still match its Zotero citation in the next step.
   let display=piece;
   if(c.part){
    const opening=display.match(/^[ \t]*[(（]/)?.[0]||'';
    if(opening){delimiters(opening);display=display.slice(opening.length);}
    const closing=display.match(/[)）][ \t]*$/)?.[0]||'';
    if(closing)display=display.slice(0,-closing.length);
    add(c,display,r.annotations);if(closing)delimiters(closing);
   }else{
    // Normal single APA citations are balanced by themselves. A pasted single
    // citation inside an existing cluster may instead have one trailing ')'.
    let stripped=display.trim();
    if(depth>0&&!stripped.startsWith('(')&&/[)）]$/.test(stripped)){
     add(c,stripped.slice(0,-1),r.annotations);delimiters(stripped.slice(-1));
    }else add(c,display,r.annotations);
   }
  }else{
   const pattern=/https:\/\/www\.zotero\.org\/users\/\d+\/items\/[A-Z0-9]{8}#notion-cite-v1(?![\w-])/g;
   let cur=0;for(const m of piece.matchAll(pattern)){delimiters(piece.slice(cur,m.index));add(parseLink(m[0]),m[0],r.annotations);cur=m.index+m[0].length;}delimiters(piece.slice(cur));
  }
 }
 if(depth!==0)throw Error('选区的括号不完整，请选中完整引文组。');
 const keys=[...new Set(parts.map(p=>p.key))];if(keys.length<2)throw Error('请选中至少两篇不同的 Notion Cite 文献。');
 // Prevent selection of a partial raw URL (e.g. selecting only the marker prefix).
 if(/[\w-]/.test(full[end]||'')&&/notion-cite-v1$/.test(wanted))throw Error('选区切断了 URL，请完整选择。');
 if(keys.length>50)throw Error('一次最多合并 50 篇不同文献。');
 return {before,after,parts,keys,old:picked.join('')};
}
function planSelectedMerge(rt,user,selection,labels){
 const s=selectedSpan(rt,user,selection);
 const items=s.parts.map(p=>{
  const citation=labels.get(p.key);if(!citation)throw Error('未找到选中的文献。');
  const body=citationBody(citation),display=p.display.trim();
  // Only expected author/year or the exact URL; allow punctuation accidentally
  // attached to a cluster member, never drop page locators or ordinary text.
  const clean=display.replace(/[,;，；][ \t]*$/,'');
  if(display!==link(user,p.key)&&display!==citation&&clean!==body)
   throw Error('选区包含已修改的引文文字或页码，不能安全合并。');
  return {key:p.key,citation,annotations:p.annotations};
 });
 const next=clusterRich(user,items),out=[...s.before,...next,...s.after];
 if(out.length>100||out.some(r=>r.type==='text'&&r.text.content.length>2000))throw Error('合并后超出 Notion 富文本限制，请拆分段落。');
 return {rt:out,keys:s.keys,old:s.old,next:next.map(r=>r.text.content).join('')};
}

const api={narrativeCitation,formatCitation,citationForMode,selectedSpan,planSelectedMerge,citationBody,clusterParts,clusterRich,planMerge,link,parseLink,pageId,notionPageUrl,escape,scan,writable,REF_MARK,REF_TITLE,isManaged,managedBlocks,sameRefs,rtSignature,planRefs};if(typeof module!=='undefined')module.exports=api;else root.CiteCore=api;
})(globalThis);
