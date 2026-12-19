(function(root){
'use strict';
// Read-only verification. Never include credentials in URLs, error messages or logs.
async function getJSON(url,headers,fetcher=fetch){
  let response;
  try{response=await fetcher(url,{method:'GET',headers,redirect:'error',cache:'no-store',credentials:'omit'});}catch{throw Error('网络连接失败，请检查网络并重试。');}
  if(!response.ok){let e=Error(`HTTP ${response.status}`);e.status=response.status;throw e;}
  return response.json();
}
function diagnostic(service,e,phase){
  const code=e?.status;
  if(!code)return e.message||'验证失败，请重试。';
  if(code===401)return `${service}：密钥无效或已撤销（401），请重新复制。`;
  if(code===403)return `${service}：权限不足（403），请检查读取权限及页面连接。`;
  if(code===404&&phase==='page')return 'Notion：页面不存在或未授权（404）。确认页面属于该工作区，并在页面 ··· → Connections 添加集成。';
  if(code===404)return `${service}：找不到资源（404），请检查密钥。`;
  if(code===429)return `${service}：请求过于频繁（429），请稍后再试。`;
  return `${service}：验证失败（HTTP ${code}），请重试。`;
}
async function verifyZotero(key,fetcher=fetch){
  if(!key.trim())throw Error('请先填写 Zotero API Key。');
  const headers={'Zotero-API-Version':'3','Zotero-API-Key':key.trim()};
  try{
    const info=await getJSON('https://api.zotero.org/keys/current',headers,fetcher);
    const uid=String(info.userID??'');
    if(!/^\d+$/.test(uid)||!info.access?.user?.library)throw Error('密钥未授予个人文献库读取权限，请重新创建只读密钥。');
    if(info.access.user.write||Object.values(info.access.groups||{}).some(g=>g?.write))throw Error('此密钥包含写入权限。为安全起见，请创建仅含读取权限的专用密钥。');
    const items=await getJSON(`https://api.zotero.org/users/${uid}/items/top?limit=1`,headers,fetcher);
    if(!Array.isArray(items))throw Error('Zotero 未返回有效文献列表。');
    return {uid,empty:items.length===0};
  }catch(e){throw Error(diagnostic('Zotero',e,'key'));}
}
const notionHeaders=token=>({Authorization:`Bearer ${token.trim()}`,'Notion-Version':'2022-06-28'});
async function verifyNotion(token,fetcher=fetch){
  if(!token.trim())throw Error('请先填写 Notion 集成密钥。');
  try{const me=await getJSON('https://api.notion.com/v1/users/me',notionHeaders(token),fetcher);if(me.type!=='bot')throw Error('请使用内部集成的密钥。');return {name:me.name||'Notion connection'};}catch(e){throw Error(diagnostic('Notion',e,'key'));}
}
async function verifyPage(token,id,fetcher=fetch){
  if(!token.trim())throw Error('请先验证 Notion 密钥。');
  if(!/^[0-9a-f]{32}$/i.test(id))throw Error('无效的页面 ID。');
  try{const headers=notionHeaders(token);const page=await getJSON(`https://api.notion.com/v1/pages/${id}`,headers,fetcher);if(page.object!=='page')throw Error('请选择 Notion 正文页面。');const data=await getJSON(`https://api.notion.com/v1/blocks/${id}/children?page_size=1`,headers,fetcher);if(!Array.isArray(data.results))throw Error('未返回有效的区块列表。');return true;}catch(e){throw Error(diagnostic('Notion',e,'page'));}
}
// A stored value represents an explicit mode selection in V0.3; unset defaults to APA.
function defaultMode(saved){return ['url','narrative'].includes(saved)?saved:'apa';}
const api={verifyZotero,verifyNotion,verifyPage,defaultMode,diagnostic};if(typeof module!=='undefined')module.exports=api;else root.CiteOnboarding=api;
})(globalThis);
