'use strict';
const C=CiteCore,$=id=>document.getElementById(id);let cfg={},snapshot=null,changes=null,busy=false,followPending=false,followEpoch=0,autoSignature=null,lastAuto=0;
function status(s,err=false){$('status').textContent=s;$('status').className=err?'error':'ok';}
function node(tag,text,cls){let n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function buttons(){let valid=false;try{C.pageId($('page').value);valid=true;}catch{} for(let id of ['scan','bib','refresh','syncBib','mergeCites','mergeSelected'])$(id).disabled=busy||!valid;for(let id of ['collectionScope','reloadCollections','refreshSearchIndex','refreshRecent','query','insertMode'])$(id).disabled=busy;$('includeSubcollections').disabled=busy||!$('collectionScope').value||$('collectionScope').value==='__missing__';$('searchSubmit').disabled=busy||$('collectionScope').value==='__missing__';}
function reset(){autoSignature=null;$('autoHint').textContent='';snapshot=null;changes=null;buttons();$('scanResult').replaceChildren();$('preview').replaceChildren();$('bibPreview').replaceChildren();$('confirmRow').hidden=true;}
async function run(fn){if(busy||wizBusy)return;busy=true;buttons();$('page').disabled=true;$('follow').disabled=true;try{await fn();}catch(e){status(e.message||String(e),true);}finally{busy=false;$('page').disabled=false;$('follow').disabled=false;buttons();if(followPending){followPending=false;await followCurrent();}}}
function requireZ(){if(!/^\d+$/.test(cfg.uid||'')||!cfg.zk)throw Error('请先保存 Zotero User ID 和只读 API Key。');}
async function request(url,options={}){let r=await fetch(url,options);if(!r.ok){let msg=r.status===401?'身份验证失败，请检查密钥':r.status===403?'权限不足，请检查 API Key 权限及页面连接':r.status===404?'未找到资源，请检查页面 ID / 文献 ID 和授权':r.status===429?'请求过于频繁，请稍后重试':`HTTP ${r.status}`;throw Error((String(url).includes('api.notion.com')?'Notion': 'Zotero')+'：'+msg+'（HTTP '+r.status+'）');}return r;}
async function z(path,params={}){requireZ();let u=new URL(`https://api.zotero.org/users/${cfg.uid}/${path}`);Object.entries(params).forEach(([k,v])=>u.searchParams.set(k,v));return request(u,{headers:{'Zotero-API-Version':'3','Zotero-API-Key':cfg.zk}});}
async function n(path,method='GET',body){if(!cfg.nk)throw Error('请先配置 Notion 集成密钥，并将测试页面连接至该集成。');return (await request(`https://api.notion.com/v1/${path}`,{method,headers:{Authorization:`Bearer ${cfg.nk}`,'Notion-Version':'2022-06-28','Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})).json();}
function htmlText(html){return new DOMParser().parseFromString(String(html||''),'text/html').body.textContent.trim();}
function citation(item){let t=htmlText(item.citation);if(!t)throw Error('Zotero 没有返回格式化 citation，请检查该文献。');return t;}
async function copy(html,plain){if(!navigator.clipboard?.write||typeof ClipboardItem==='undefined')throw Error('浏览器不支持富文本剪贴板；请使用新版 Chrome/Edge。');await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([plain],{type:'text/plain'})})]);}
async function getItems(keys){if(keys.length>50)throw Error('实验版每页最多支持 50 篇不同文献。');let items=await (await z('items',{itemKey:keys.join(','),include:'data,citation',style:'apa',limit:50})).json();let map=new Map(items.map(x=>[x.key,x]));if(keys.some(k=>!map.has(k)))throw Error('部分文献已删除或没有读取权限；为避免丢失引用，操作已停止。');return map;}
async function blocks(id){let result=[],seen=new Set();async function walk(parent){if(seen.has(parent))return;seen.add(parent);let cursor;do{let q='?page_size=100'+(cursor?'&start_cursor='+encodeURIComponent(cursor):'');let data=await n(`blocks/${parent}/children${q}`);for(let b of data.results){result.push(b);if(result.length>1000)throw Error('实验版最多扫描 1000 个区块；请拆分页面。');if(b.has_children&&!C.isManaged(b)&&!['child_page','child_database','synced_block'].includes(b.type))await walk(b.id);}cursor=data.has_more?data.next_cursor:null;}while(cursor);}await walk(id);return result;}
function checkScan(s,allowEmpty=false){if(s.foreign.length||s.unsupported.length)throw Error('页面含其他 Zotero 用户或不支持的引用类型，实验版为防止遗漏而停止。');if(!allowEmpty&&!s.keys.length)throw Error('未发现 Notion Cite 引用。请确认粘贴时保留超链接；普通 APA 文本不会被识别。');if(s.keys.length>50)throw Error('实验版最多支持 50 篇不同文献。');}
async function scanNow(allowEmpty=false){requireZ();let id=C.pageId($('page').value),all=await blocks(id),s=C.scan(all,cfg.uid);checkScan(s,allowEmpty);return {id,all,...s};}
function renderScan(s){$('scanResult').textContent=`识别到 ${s.matches.length} 处引用 / ${s.keys.length} 篇不同文献`; buttons();}
function safeBib(raw){let doc=new DOMParser().parseFromString(raw,'text/html'), entries=[...doc.querySelectorAll('.csl-entry')];if(!entries.length)throw Error('Zotero 没有返回可识别的参考文献条目。');function clean(n){if(n.nodeType===3)return C.escape(n.nodeValue);if(n.nodeType!==1)return '';let content=[...n.childNodes].map(clean).join('');let tag=n.tagName.toLowerCase();if(['i','em','b','strong','sup','sub'].includes(tag))return `<${tag}>${content}</${tag}>`;if(tag==='a'){try{let u=new URL(n.getAttribute('href'));if(['https:','http:'].includes(u.protocol))return `<a href="${C.escape(u.href)}">${content}</a>`;}catch{}}if(tag==='br')return '<br>';if(['script','style','iframe'].includes(tag))return '';return content;}return {entries:entries.map(e=>({html:[...e.childNodes].map(clean).join(''),text:e.textContent.trim()}))};}
$('save').onclick=()=>run(async()=>{let uid=$('uid').value.trim(),zk=$('zk').value.trim(),nk=$('nk').value.trim();if(uid&&!/^\d+$/.test(uid))throw Error('User ID 必须为数字。');if(cfg.uid!==uid||cfg.zk!==zk){clearSelection(true);clearCollections();await chrome.storage.local.remove('collectionScopePref');}cfg={uid,zk,nk};await chrome.storage.local.set({cfg});$('connection').textContent=uid&&zk?'已保存':'未配置';reset();status('设置已保存于本机。');if(cfg.uid&&cfg.zk&&!collectionsLoaded)await loadCollections();});
$('test').onclick=()=>run(async()=>{status('测试 Zotero 连接…');await z('items/top',{limit:1});if(cfg.nk){let id=C.pageId($('page').value);await n(`blocks/${id}/children?page_size=1`);}status('连接成功：Zotero'+(cfg.nk?' + 当前 Notion 页面':'（Notion 尚未配置）'));});

const selected=new Map();
function renderSelection(){
 $('selectionCount').textContent='已选 '+selected.size+' 篇（可跨搜索保留）';
 $('copyCluster').disabled=selected.size<2;$('clearSelection').disabled=!selected.size;$('selectedItems').replaceChildren();
 for(const [key,p] of selected){let row=node('div',undefined,'selected-item'),b=node('button','移除','secondary compact');b.type='button';b.onclick=()=>{selected.delete(key);renderSelection();};row.append(node('span',p.citation),b);$('selectedItems').append(row);}
 for(const cb of document.querySelectorAll('#results input[data-key], #recentResults input[data-key]'))cb.checked=selected.has(cb.dataset.key);
}
function clearSelection(clearResults=false){selected.clear();if(clearResults){$('results').replaceChildren();$('recentResults').replaceChildren();}renderSelection();}
$('clearSelection').onclick=()=>clearSelection();
$('copyCluster').onclick=()=>run(async()=>{
 requireZ();let rt=C.clusterRich(cfg.uid,[...selected.values()]);
 let html=rt.map(r=>r.text.link?'<a href="'+C.escape(r.text.link.url)+'">'+C.escape(r.text.content)+'</a>':C.escape(r.text.content)).join('');
 await copy(html,rt.map(r=>r.text.content).join(''));status('已复制联合 APA 引用。回到 Notion 正常粘贴，保留每篇独立链接。');
});


// Per-scope temporary caches. Only selected collection keys/preferences persist.
const INDEX_LIMIT=3000, INDEX_TTL=5*60*1000, DISPLAY_LIMIT=40;
const searchIndexes=new Map();let collections=[],collectionsLoaded=false,scopePref=null;
function invalidateIndex(){searchIndexes.clear();}
function clearCollections(){
 invalidateIndex();collections=[];collectionsLoaded=false;scopePref=null;
 $('collectionScope').replaceChildren(new Option('全部文献库',''));
 $('includeSubcollections').checked=true;
 $('collectionHint').textContent='连接 Zotero 后可加载分类。';
 $('searchInfo').textContent='';$('recentResults').replaceChildren();$('recentHint').textContent='连接 Zotero 后自动显示最近添加的文献。';
}
async function honorBackoff(r){let b=Number(r.headers.get('Backoff'));if(Number.isFinite(b)&&b>0){if(b>15)throw Error('Zotero 请求退避时间较长，请稍后重新搜索。');await new Promise(resolve=>setTimeout(resolve,b*1000));}}
async function collectionPage(path,params){
 let r=await z(path,params),batch=await r.json(),raw=r.headers.get('Total-Results'),total=raw!==null&&/^\d+$/.test(raw)?Number(raw):null;
 await honorBackoff(r);return {batch,total};
}
function saveScope(){
 scopePref={uid:cfg.uid,key:$('collectionScope').value,descendants:$('includeSubcollections').checked};
 chrome.storage.local.set({collectionScopePref:scopePref}).catch(e=>status('未能保存分类偏好：'+e.message,true));
}
function scopeChanged(){
 $('results').replaceChildren();$('searchInfo').textContent='';saveScope();
 $('collectionHint').textContent=$('collectionScope').value?'仅检索此分类'+($('includeSubcollections').checked?'及其子分类':'')+'。':'检索整个个人文献库。';
 buttons();$('recentPanel').open=true;run(loadRecent);
}
$('collectionScope').onchange=scopeChanged;$('includeSubcollections').onchange=scopeChanged;
async function loadCollections(){
 requireZ();$('collectionHint').textContent='正在读取 Zotero 分类…';
 const old=collectionsLoaded?{uid:cfg.uid,key:$('collectionScope').value,descendants:$('includeSubcollections').checked}:scopePref;
 try{
  const rows=await CiteCollections.readCollections(collectionPage);
  collections=rows;collectionsLoaded=true;
  const select=$('collectionScope');select.replaceChildren(new Option('全部文献库',''));
  for(const c of rows)select.add(new Option(c.path,c.key));
  let valid=old?.uid===cfg.uid&&rows.some(c=>c.key===old.key);
  select.value=valid?old.key:'';$('includeSubcollections').checked=old?.uid===cfg.uid?old.descendants!==false:true;
  if(old?.uid===cfg.uid&&old.key&&!valid){select.add(new Option('原分类已不存在，请重新选择','__missing__'));select.value='__missing__';$('collectionHint').textContent='原分类已不存在，请重新选择，未扩大搜索范围。';}
  else $('collectionHint').textContent=rows.length?'已加载 '+rows.length+' 个分类，可限定搜索范围。':'个人文献库暂未同步任何分类。';
  invalidateIndex();$('results').replaceChildren();$('searchInfo').textContent='';buttons();await loadRecent();
 }catch(e){$('collectionHint').textContent='分类加载失败：'+e.message+'；可点击刷新分类重试。';throw e;}
}
$('reloadCollections').onclick=()=>run(async()=>{await loadCollections();status('分类已刷新。');});
async function loadSearchIndex(paths){
 requireZ();const key=cfg.uid+':'+paths.join(','),now=Date.now(),cached=searchIndexes.get(key);
 if(cached&&now-cached.at<INDEX_TTL){searchIndexes.delete(key);searchIndexes.set(key,cached);return cached;}
 const index=await CiteCollections.readScopedIndex(async(path,params)=>{
  status('正在建立当前范围的临时文献索引… '+(params.start||0)+' 条（当前分类）');return collectionPage(path,params);
 },paths,CiteSearch.metadata,INDEX_LIMIT);
 index.at=Date.now();searchIndexes.delete(key);searchIndexes.set(key,index);
 while(searchIndexes.size>3)searchIndexes.delete(searchIndexes.keys().next().value);
 return index;
}
async function searchRanked(query,paths){
 const index=await loadSearchIndex(paths),candidates=new Map(index.items);
 if(!index.complete){
  const words=CiteSearch.queryTokens(query).filter(t=>!/^\d{4}$/.test(t)).sort((a,b)=>b.length-a.length);
  for(const {path,term} of CiteCollections.supplementPlan(index.unfinished,[query,...words.slice(0,3)],12)){
   status('当前范围较大：补充范围内 Zotero 云端搜索…');
   const {batch}=await collectionPage(path,{q:term,include:'data',limit:100});
   if(!Array.isArray(batch))throw Error('Zotero 返回了无效的补充搜索结果。');
   for(const x of batch){const m=CiteSearch.metadata(x);if(m)candidates.set(m.key,m);}
  }
 }
 const ranked=CiteSearch.rank([...candidates.values()],query),top=ranked.slice(0,DISPLAY_LIMIT);
 if(!top.length)return {items:[],total:0,complete:index.complete,count:index.count};
 // Fetch formatted APA only by keys already matched within the scope.
 const data=await(await z('items',{itemKey:top.map(x=>x.item.key).join(','),include:'data,citation',style:'apa',limit:DISPLAY_LIMIT})).json();
 if(!Array.isArray(data))throw Error('Zotero 返回了无效的引文数据。');
 const byKey=new Map(data.map(x=>[x.key,x]));
 return {items:top.map(x=>({item:byKey.get(x.item.key),rank:x})).filter(x=>x.item?.citation&&x.item?.data?.title),total:ranked.length,complete:index.complete,count:index.count};
}
$('refreshSearchIndex').onclick=()=>{if(busy||wizBusy)return;invalidateIndex();$('searchInfo').textContent='索引已清空，下次搜索将重新读取当前范围。';if($('query').value.trim())$('searchForm').requestSubmit();};
function updateCitationButtons(){for(const b of document.querySelectorAll('.citation-copy'))b.classList.toggle('secondary',b.dataset.mode!==$('insertMode').value);}
function renderPapers(container,entries,uid){
 for(let {item,detail} of entries){
  if(!item.data?.title||!item.citation||!item.key)continue;let t=citation(item),r=node('div',undefined,'result'),label=node('label',undefined,'pick-paper'),cb=node('input');
  cb.type='checkbox';cb.dataset.key=item.key;cb.checked=selected.has(item.key);
  let meta=node('span');meta.append(node('strong',item.data.title),node('small',t),node('small',detail,'match-note'));label.append(cb,meta);r.append(label);
  cb.onchange=()=>{if(cfg.uid!==uid){cb.checked=false;return;}if(cb.checked){if(selected.size>=50){cb.checked=false;status('一次最多选择 50 篇文献。',true);return;}selected.set(item.key,{key:item.key,citation:t});}else selected.delete(item.key);renderSelection();};
  let actions=node('div',undefined,'citation-actions');
  for(const [mode,label] of [['apa','句末引用'],['narrative','句首引用'],['url','URL']]){
   let b=node('button',label,'citation-copy');b.type='button';b.dataset.mode=mode;b.dataset.label=label;
   b.title=mode==='apa'?'括号式 APA 引用':mode==='narrative'?'叙述式 APA 引用（英文 and）':'复制可追踪 Zotero URL';
   if(mode==='narrative'){try{C.narrativeCitation(t);}catch(e){b.disabled=true;b.title=e.message;}}
   b.onclick=()=>run(async()=>{
    if(cfg.uid!==uid)throw Error('文献库已切换，请重新搜索。');
    let result=C.citationForMode(uid,item.key,t,mode);
    await copy('<a href="'+C.escape(result.url)+'">'+C.escape(result.text)+'</a>',result.text);
    for(let x of document.querySelectorAll('.citation-copy')){x.textContent=x.dataset.label;x.classList.remove('copied');}
    b.textContent='✓ 已复制';b.classList.add('copied');status('已复制'+label+'。点击 Notion 正文并正常粘贴。');
   });actions.append(b);
  }
  r.append(actions);container.append(r);
  updateCitationButtons();
 }
}

let lastRecent=0;
function recentDate(item){const d=new Date(item.data.dateAdded);return Number.isFinite(d.getTime())?'添加于 '+d.toLocaleDateString('zh-CN'):'最近添加';}
async function loadRecent(){
 const container=$('recentResults'),hint=$('recentHint');container.replaceChildren();
 if(!cfg.uid||!cfg.zk){hint.textContent='连接 Zotero 后自动显示最近添加的文献。';return;}
 if($('collectionScope').value==='__missing__'){hint.textContent='请重新选择有效的文献分类。';return;}
 hint.textContent='正在读取最近添加的文献…';
 try{
  const uid=cfg.uid,paths=CiteCollections.scopePaths(collections,$('collectionScope').value,$('includeSubcollections').checked);
  const result=await CiteRecent.recentItems(collectionPage,paths);
  let formatted=[];
  if(result.items.length){
   formatted=await(await z('items',{itemKey:result.items.map(x=>x.key).join(','),include:'data,citation',style:'apa',limit:result.items.length})).json();
   if(!Array.isArray(formatted))throw Error('Zotero 返回无效引文数据。');
  }
  const ordered=CiteRecent.orderCitations(result.items,formatted);
  renderPapers(container,ordered.map(item=>({item,detail:recentDate(item)})),uid);
  renderSelection();lastRecent=Date.now();
  hint.textContent=(ordered.length?'按入库时间由新到旧 · '+ordered.length+' 篇':'当前范围暂无可引用文献')+(result.complete?'':' · 分类较多或含大量非文献条目，列表可能不完整')+(ordered.length<result.items.length?' · 部分条目未返回 APA 引文':'');
 }catch(e){container.replaceChildren();hint.textContent='最近添加加载失败：'+e.message+'；可点击刷新重试。';}
}
$('refreshRecent').onclick=()=>run(loadRecent);
$('recentPanel').addEventListener('toggle',()=>{if($('recentPanel').open&&!busy&&!wizBusy&&cfg.uid&&cfg.zk&&Date.now()-lastRecent>60000)run(loadRecent);});
window.addEventListener('focus',()=>{if($('recentPanel').open&&!busy&&!wizBusy&&$('onboarding').hidden&&cfg.uid&&cfg.zk&&Date.now()-lastRecent>60000)run(loadRecent);});

$('searchForm').onsubmit=e=>{e.preventDefault();run(async()=>{
 requireZ();const query=$('query').value.trim();if(!CiteSearch.queryTokens(query).length)throw Error('请输入标题、作者、年份、关键词或 DOI。');$('results').replaceChildren();$('searchInfo').textContent='';status('正在搜索并排序…');let uid=cfg.uid;const scope=$('collectionScope').value,paths=CiteCollections.scopePaths(collections,scope,$('includeSubcollections').checked),scopeName=scope?collections.find(c=>c.key===scope).path+($('includeSubcollections').checked?'（含子分类）':''):'全部文献库',result=await searchRanked(query,paths);
 $('recentPanel').open=false;renderPapers($('results'),result.items.map(({item,rank})=>({item,detail:rank.kind})),uid);
 renderSelection();$('searchInfo').textContent=scopeName+' · 按相关性排序 · 显示 '+$('results').children.length+' / '+result.total+' 条匹配 · 读取 '+result.count+' 条记录'+(result.complete?'':'（达到上限，补充检索可能仍有遗漏）')+'。';status($('results').children.length?'搜索完成，可勾选后联合引用。':'未找到文献，试试更短的关键词或刷新索引。');
});};
$('scan').onclick=()=>run(async()=>{reset();status('正在通过 Notion API 扫描页面…');snapshot=await scanNow();renderScan(snapshot);status('扫描完成。');});
$('bib').onclick=()=>run(async()=>{reset();status('重新扫描并生成参考文献…');snapshot=await scanNow();renderScan(snapshot);let raw=await (await z('items',{itemKey:snapshot.keys.join(','),format:'bib',style:'apa',linkwrap:1})).text();let {entries}=safeBib(raw);if(entries.length!==snapshot.keys.length)throw Error('参考文献数量与引用数量不一致，停止复制。');let p=$('bibPreview');p.replaceChildren(node('strong',`References · ${entries.length} 篇`));for(let e of entries)p.append(node('div',e.text,'ref'));let b=node('button','复制完整 References');b.onclick=()=>run(async()=>{await copy('<h2>References</h2>'+entries.map(e=>`<p>${e.html}</p>`).join(''),'References\n\n'+entries.map(e=>e.text).join('\n\n'));status('已复制参考文献（含斜体富文本）。请粘贴到文末；再次生成时先手动替换旧列表。');});p.prepend(b);status('已生成 Zotero CSL 排序的参考文献，请检查预览后复制。');});
$('refresh').onclick=()=>run(async()=>{changes=null;$('confirmRow').hidden=true;$('preview').replaceChildren();status('重新读取最新文献和正文…');snapshot=await scanNow();renderScan(snapshot);let map=await getItems(snapshot.keys);let grouped=new Map(),skips=0;for(let m of snapshot.matches){if(m.urlMode)continue;let next;try{next=C.formatCitation(citation(map.get(m.key)),C.parseLink(m.block[m.block.type].rich_text?.[m.index]?.text?.link?.url));}catch{skips++;continue;}if(next===m.text)continue;let p=m.block[m.block.type];if(m.field!=='rich_text'||!p.rich_text.every(x=>x.type==='text'||x.type==='equation')){skips++;continue;}if(!grouped.has(m.block.id))grouped.set(m.block.id,{block:m.block,edits:[]});grouped.get(m.block.id).edits.push({index:m.index,old:m.text,next});}changes=[...grouped.values()];for(let g of changes)for(let e of g.edits)$('preview').append(node('div',`${e.old} → ${e.next}`,'ref'));if(!changes.length){status(`没有可更新的引用。${skips?`另有 ${skips} 处复杂区块或不支持格式已跳过。`:''}`);return;}$('confirmRow').hidden=false;status(`预览：${changes.length} 个区块将被修改。${skips?`跳过 ${skips} 处复杂区块或不支持格式。`:''} 请关闭其他设备上的编辑，确认后更新。`);});


$('mergeSelected').onclick=()=>run(async()=>{
 changes=null;$('confirmRow').hidden=true;$('preview').replaceChildren();requireZ();
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true}),url=C.notionPageUrl(tab?.url);
 if(!url||C.pageId(url)!==C.pageId($('page').value))throw Error('请打开目标 Notion 页面，并确认侧边栏正在跟随该页。');
 let sel;try{sel=await chrome.tabs.sendMessage(tab.id,{type:'notion-cite:read-selection'});}catch{throw Error('无法读取选区：更新扩展后请刷新 Notion 网页，再选择引用。');}
 if(!sel||sel.error)throw Error(sel?.error||'未读取到选区。');
 if(C.pageId(C.notionPageUrl(sel.href))!==C.pageId(url))throw Error('选区所属页面已变化，请重新选择。');
 const page=C.pageId(url),id=C.pageId(sel.blockId);
 status('正在验证选区并获取文献信息…');
 const all=await blocks(page),block=all.find(b=>C.pageId(b.id)===id);
 if(!block||C.isManaged(block)||!['paragraph','bulleted_list_item','numbered_list_item','to_do','quote','callout','toggle','heading_1','heading_2','heading_3'].includes(block.type))throw Error('无法定位此页的可编辑正文区块，或选区位于不支持的区域。');
 const rt=block[block.type].rich_text,span=C.selectedSpan(rt,cfg.uid,sel.text);
 const map=await getItems(span.keys),labels=new Map([...map].map(([k,v])=>[k,citation(v)]));
 const plan=C.planSelectedMerge(rt,cfg.uid,sel.text,labels);
 const before=C.scan([block],cfg.uid),after=C.scan([{...block,[block.type]:{...block[block.type],rich_text:plan.rt}}],cfg.uid);
 if(!C.sameRefs(before.keys,after.keys)||before.foreign.length!==after.foreign.length||before.unsupported.length!==after.unsupported.length)throw Error('合并前后文献身份不一致，已停止。');
 if(C.rtSignature(rt)===C.rtSignature(plan.rt)){status('选区已经是该联合引文，无需修改。');return;}
 changes=[{block,rt:plan.rt,selectionPage:page,selectionTab:tab.id}];
 $('preview').append(node('strong','仅合并选中的 '+plan.keys.length+' 篇文献'),node('div',plan.old,'before-merge'),node('div','→ '+plan.next,'after-merge'));
 $('confirmRow').hidden=false;status('请检查选区合并预览，确认后仅替换这一处。');
});

$('mergeCites').onclick=()=>run(async()=>{
 changes=null;$('confirmRow').hidden=true;$('preview').replaceChildren();status('扫描同一段落内相邻独立引用…');
 snapshot=await scanNow();renderScan(snapshot);
 let map=await getItems(snapshot.keys),labels=new Map([...map].map(([k,v])=>[k,citation(v)]));
 let plan=[],groupCount=0;
 for(const b of snapshot.all){
  if(C.isManaged(b)||!['paragraph','bulleted_list_item','numbered_list_item','to_do','quote','callout','toggle','heading_1','heading_2','heading_3'].includes(b.type))continue;
  let rt=b[b.type]?.rich_text;if(!Array.isArray(rt))continue;
  let p=C.planMerge(rt,cfg.uid,labels);
  if(p.rt){let before=C.scan([b],cfg.uid),after=C.scan([{...b,[b.type]:{...b[b.type],rich_text:p.rt}}],cfg.uid);if(!C.sameRefs(before.keys,after.keys))throw Error('合并前后文献身份不一致，已停止。');plan.push({block:b,rt:p.rt,groups:p.groups});groupCount+=p.groups.length;}
 }
 if(!plan.length){status('未找到可安全合并的相邻独立引用。请将两个带 Notion Cite 标记的 URL 或完整 APA 引用放在同一段落，中间仅留空格、逗号或分号；已有联合引文、换行、书签及复杂区块不会合并。');return;}
 changes=plan;
 for(let g of plan){let wrap=node('div',undefined,'ref'),label=node('label',undefined,'follow'),cb=node('input');cb.type='checkbox';cb.checked=true;g.enabled=true;cb.onchange=()=>{g.enabled=cb.checked;};label.append(cb,node('span','合并此段落的 '+g.groups.length+' 组引用'));wrap.append(label);for(let pair of g.groups){wrap.append(node('div',pair.old,'before-merge'),node('div','→ '+pair.next,'after-merge'));}$('preview').append(wrap);}
 $('confirmRow').hidden=false;status('找到 '+groupCount+' 组相邻引用。请核对预览、取消不需要的段落，再确认更新。');
});

$('cancel').onclick=()=>{changes=null;$('confirmRow').hidden=true;$('preview').replaceChildren();status('已取消。');};
$('apply').onclick=()=>run(async()=>{if(!changes?.length)throw Error('请先预览。');let plan=changes.filter(g=>g.enabled!==false);if(!plan.length)throw Error('没有选中要更新的段落。');changes=null;$('confirmRow').hidden=true;let done=0;try{for(let g of plan){if(g.selectionPage){const [tab]=await chrome.tabs.query({active:true,currentWindow:true});if(tab?.id!==g.selectionTab||C.pageId(C.notionPageUrl(tab?.url))!==g.selectionPage||C.pageId($('page').value)!==g.selectionPage)throw Error('选区所在页面已切换，请重新选择。');}let fresh=await n(`blocks/${g.block.id}`),type=fresh.type;let before=g.block[g.block.type].rich_text,current=fresh[type]?.rich_text;if(fresh.last_edited_time!==g.block.last_edited_time||JSON.stringify(before)!==JSON.stringify(current))throw Error('页面内容已变更，请重新扫描。');let rt=g.rt||current.map(C.writable);for(let e of g.edits||[])rt[e.index].text.content=e.next;await writeN(`blocks/${fresh.id}`,'PATCH',{[type]:{rich_text:rt}});done++;}autoSignature=null;status(`已更新 ${done} 个区块。请在 Notion 检查；自动维护开启时会重新检查 References。`);$('preview').replaceChildren();}catch(e){throw Error(`已更新 ${done}/${plan.length} 个区块；${e.message}。请检查 Notion 页面后重新扫描。`);}});
// Managed bibliography: only write inside an explicitly labeled, top-level toggle.
const rich=(content,link=null,annotations={})=>({type:'text',text:{content,link:link?{url:link}:null},...(Object.keys(annotations).length?{annotations}:{})});
function entryRich(html){let doc=new DOMParser().parseFromString(html,'text/html'),out=[];function visit(node,ann={},link=null){if(node.nodeType===3){let text=node.nodeValue;for(let i=0;i<text.length;i+=1800)out.push(rich(text.slice(i,i+1800),link,ann));return;}if(node.nodeType!==1)return;let t=node.tagName.toLowerCase(),a={...ann};if(['i','em'].includes(t))a.italic=true;if(['b','strong'].includes(t))a.bold=true;if(t==='a')link=node.getAttribute('href');if(t==='br'){out.push(rich('\n',link,a));return;}for(let c of node.childNodes)visit(c,a,link);}for(let c of doc.body.childNodes)visit(c);if(!out.length||out.length>100)throw Error('参考文献格式超出 Notion 区块限制。');return out;}
const para=rt=>({object:'block',type:'paragraph',paragraph:{rich_text:rt}});
async function children(id){let out=[],cursor;do{let d=await n(`blocks/${id}/children?page_size=100`+(cursor?'&start_cursor='+encodeURIComponent(cursor):''));out.push(...d.results);cursor=d.has_more?d.next_cursor:null;}while(cursor);return out;}
function target(s){let found=C.managedBlocks(s.all);if(found.length>1)throw Error('发现多个自动 References 区块，请只保留一个。');let b=found[0];if(b&&(b.parent?.type!=='page_id'||C.pageId(b.parent.page_id)!==s.id))throw Error('自动 References 必须位于当前页面最外层。');return b;}
function fingerprint(bs){return JSON.stringify(bs.map(b=>[b.id,b.last_edited_time,b.type,b.has_children,b[b.type]?.rich_text]));}
async function entriesFor(keys){if(!keys.length)return [];let raw=await (await z('items',{itemKey:keys.join(','),format:'bib',style:'apa',linkwrap:1})).text();let {entries}=safeBib(raw);if(entries.length!==keys.length)throw Error('参考文献数量不一致，停止更新。');return entries;}
let lastWrite=0;async function writeN(path,method,body){let wait=Math.max(0,350-(Date.now()-lastWrite));if(wait)await new Promise(r=>setTimeout(r,wait));lastWrite=Date.now();return n(path,method,body);}
async function syncManaged(manual){let s=await scanNow(true),b=target(s);if(!b&&!manual){$('autoHint').textContent='尚未创建自动 References；点击上方创建。';return;}let sig=s.id+':'+JSON.stringify([...s.keys].sort())+':'+(b?.id||'');if(!manual&&autoSignature===sig&&Date.now()-lastAuto<300000){$('autoHint').textContent='自动检查：正文引用未变化。';return;}if(!b&&!s.keys.length)throw Error('正文还没有可识别的引用，暂不创建 References。');let entries=await entriesFor(s.keys),desired=entries.map(e=>entryRich(e.html));if(!desired.length)desired=[ [rich('（当前正文没有引用）')] ];let old=b?await children(b.id):[];let plan=C.planRefs(old,desired);let fresh=await scanNow(true),fb=target(fresh);if(!C.sameRefs(s.keys,fresh.keys)||b?.id!==fb?.id)throw Error('正文或 References 已变化，请重新检查。');if(b&&fingerprint(old)!==fingerprint(await children(b.id)))throw Error('References 正在被编辑，停止更新。');if(!b){let created=await writeN(`blocks/${s.id}/children`,'PATCH',{children:[{object:'block',type:'toggle',toggle:{rich_text:[rich(C.REF_TITLE,C.REF_MARK)],children:desired.map(para)}}]});b=created.results?.[0];if(!b?.id)throw Error('未能确认自动 References 已创建，请重新扫描。');}else{let done=0;try{for(let x of plan.patch){await writeN(`blocks/${x.id}`,'PATCH',{paragraph:{rich_text:x.rt}});done++;}if(plan.append.length){await writeN(`blocks/${b.id}/children`,'PATCH',{children:plan.append.map(para)});done++;}for(let id of plan.remove){await writeN(`blocks/${id}`,'DELETE');done++;}}catch(e){throw Error('References 更新未全部完成（已执行 '+done+' 次写入）。请再次点击更新修复：'+e.message);}}
renderScan(s);autoSignature=s.id+':'+JSON.stringify([...s.keys].sort())+':'+b.id;lastAuto=Date.now();$('autoHint').textContent=`References 已同步 · ${entries.length} 篇 · ${new Date().toLocaleTimeString()}`;if(manual)status('自动 References 已更新。后续保持侧边栏打开即可定期同步。');}
$('syncBib').onclick=()=>run(async()=>{if(!cfg.nk)throw Error('请先配置 Notion 集成密钥。');if(!confirm('只创建或更新插件管理的 References 折叠区块。区块内的手写内容可能被替换；其他正文不会修改。继续？'))return;await syncManaged(true);});
$('insertMode').onchange=()=>{updateCitationButtons();chrome.storage.local.set({insertMode:$('insertMode').value});};
$('autoBib').onchange=()=>{autoSignature=null;chrome.storage.local.set({autoBib:$('autoBib').checked});};
setInterval(()=>{if(busy||!$('onboarding').hidden||!$('autoBib').checked||!$('follow').checked||!cfg.nk||!cfg.uid||!cfg.zk||!$('page').value)return;run(async()=>{try{await syncManaged(false);}catch(e){$('autoHint').textContent='自动维护暂停本轮：'+e.message;autoSignature=null;}});},30000);
async function followCurrent(){
  if(!$('follow').checked)return;
  if(busy){followPending=true;return;}
  const epoch=++followEpoch;
  try{
    let [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    if(epoch!==followEpoch||!$('follow').checked)return;
    if(busy){followPending=true;return;}
    let url=C.notionPageUrl(tab?.url);
    if($('page').value!==url){$('page').value=url;reset();status(url?'已切换页面，请重新生成参考文献。':'当前标签页没有可识别的 Notion 页面。');}
    $('pageHint').textContent=url?'正在跟随当前 Notion 页面。':'请打开 Notion 正文页面，或手动填入页面链接。';
  }catch(e){$('pageHint').textContent='未能读取当前页面，请手动填写页面链接。';}
}
$('page').oninput=()=>{++followEpoch;$('follow').checked=false;$('pageHint').textContent='手动指定页面；重新勾选可恢复自动跟随。';reset();};
$('follow').onchange=()=>{++followEpoch;if($('follow').checked)followCurrent();else $('pageHint').textContent='已固定当前页面。';};
chrome.tabs.onActivated.addListener(()=>followCurrent());
chrome.tabs.onUpdated.addListener((id,change,tab)=>{if(tab.active&&(change.url||change.status==='complete'))followCurrent();});

(async()=>{let s=await chrome.storage.local.get(['cfg','insertMode','autoBib','onboardingDismissed','collectionScopePref']);cfg=s.cfg||{};scopePref=s.collectionScopePref||null;$('insertMode').value=CiteOnboarding.defaultMode(s.insertMode);$('autoBib').checked=s.autoBib!==false;for(let k of ['uid','zk','nk'])$(k).value=cfg[k]||'';$('connection').textContent=cfg.uid&&cfg.zk?'已保存':'未配置';$('setup').open=false;await followCurrent();buttons();if((!cfg.uid||!cfg.zk||!cfg.nk)&&!s.onboardingDismissed)openWizard();else if(cfg.uid&&cfg.zk){if(scopePref?.uid===cfg.uid&&scopePref.key){$('collectionScope').add(new Option('正在恢复上次分类…','__missing__'));$('collectionScope').value='__missing__';buttons();}await run(loadCollections);$('query').focus();}})().catch(e=>status(e.message,true));

// Guided setup; existing users can reopen it without reinstalling.
let wizStep=1,wizBusy=false;
function wizardFeedback(id,msg,error=false){const el=$(id);el.textContent=msg;el.classList.toggle('failed',error);}
function wizardGo(step){wizStep=step;for(let i=1;i<=4;i++)$('wizard'+i).hidden=i!==step;$('wizardBack').hidden=step===1;$('wizardProgress').replaceChildren(...['Zotero','Notion','页面授权'].map((v,i)=>node('span',`${i+1} ${v}`,i+1<step?'done':i+1===step?'current':'')));}
function openWizard(){if(busy||wizBusy)return;$('onboarding').hidden=false;$('setup').open=false;$('wizZk').value=cfg.zk||'';$('wizNk').value=cfg.nk||'';$('wizPage').value=$('page').value;for(let id of ['zFeedback','nFeedback','pFeedback'])wizardFeedback(id,'');wizardGo(!cfg.uid||!cfg.zk?1:!cfg.nk?2:3);}
async function persistWizard(next){await chrome.storage.local.set({cfg:next});if(cfg.uid!==next.uid||cfg.zk!==next.zk){clearSelection(true);clearCollections();await chrome.storage.local.remove('collectionScopePref');}cfg=next;for(let k of ['uid','zk','nk'])$(k).value=cfg[k]||'';$('connection').textContent=cfg.uid&&cfg.zk?'已保存':'未配置';reset();}
async function wizardTask(id,fn){if(wizBusy||busy)return;wizBusy=true;const controls=[...$('onboarding').querySelectorAll('button,input')];controls.forEach(x=>x.disabled=true);wizardFeedback(id,'正在验证…');try{await fn();}catch(e){wizardFeedback(id,e.message,true);}finally{wizBusy=false;controls.forEach(x=>x.disabled=false);}}
async function finishWizard(){if(wizBusy)return;await chrome.storage.local.set({onboardingDismissed:true});$('onboarding').hidden=true;$('wizZk').value='';$('wizNk').value='';if(cfg.uid&&cfg.zk&&!collectionsLoaded)await run(loadCollections);$('query').focus();}
$('openWizard').onclick=openWizard;$('dismissWizard').onclick=finishWizard;$('finishWizard').onclick=finishWizard;
$('wizardBack').onclick=()=>{if(!wizBusy)wizardGo(Math.max(1,wizStep-1));};
$('verifyZ').onclick=()=>wizardTask('zFeedback',async()=>{let zk=$('wizZk').value.trim(),info=await CiteOnboarding.verifyZotero(zk);await persistWizard({...cfg,uid:info.uid,zk});wizardGo(2);wizardFeedback('nFeedback',info.empty?'Zotero 已连接，但云端文献库为空。请先在 Zotero 同步文献。':'Zotero 已连接，User ID 已自动识别。');});
$('verifyN').onclick=()=>wizardTask('nFeedback',async()=>{if(!cfg.uid||!cfg.zk)throw Error('请先连接 Zotero。');let nk=$('wizNk').value.trim();await CiteOnboarding.verifyNotion(nk);await persistWizard({...cfg,nk});$('wizPage').value=$('page').value;wizardGo(3);wizardFeedback('pFeedback','Notion 密钥已验证；接下来授权测试页面。');});
$('skipN').onclick=()=>{if(wizBusy)return;$('finishNote').textContent='当前可以搜索和复制 Zotero 引用。未配置 Notion 时无法扫描或自动维护 References；可随时在连接设置中继续配置。';wizardGo(4);};
$('useCurrent').onclick=async()=>{try{let [tab]=await chrome.tabs.query({active:true,currentWindow:true});let url=C.notionPageUrl(tab?.url);if(!url)throw Error('请先打开 Notion 正文页面，或复制页面链接。');$('wizPage').value=url;wizardFeedback('pFeedback','已识别当前页面。');}catch(e){wizardFeedback('pFeedback',e.message,true);}};
$('verifyPage').onclick=()=>wizardTask('pFeedback',async()=>{const val=$('wizPage').value.trim(),id=C.pageId(val);await CiteOnboarding.verifyPage(cfg.nk,id);let current='';try{let [tab]=await chrome.tabs.query({active:true,currentWindow:true});current=C.notionPageUrl(tab?.url);}catch{}let follows=false;try{follows=C.pageId(current)===id;}catch{}$('page').value=follows?current:val;$('follow').checked=follows;$('pageHint').textContent=follows?'已连接当前页面；自动跟随已开启。':'已指定测试页面；打开该页面并重新勾选自动跟随，以启用定时维护。';reset();$('finishNote').textContent='Zotero 与 Notion 页面读取已验证。现在可安全预览参考文献。首次创建自动 References 时仍需确认 Notion 更新/插入权限。';wizardGo(4);});
