'use strict';
// This isolated-world script runs only on Notion domains. No network, storage,
// credentials or DOM mutations. Retain a short-lived selection in tab memory.
(()=>{
 let cached=null;
 function element(n){return n?.nodeType===1?n:n?.parentElement;}
 function read(){
  const s=document.getSelection();if(!s||s.rangeCount!==1||s.isCollapsed)return null;
  const r=s.getRangeAt(0),a=element(r.startContainer),b=element(r.endContainer);
  const first=a?.closest('[data-block-id]'),last=b?.closest('[data-block-id]');
  if(!first||first!==last||!a.closest('[contenteditable="true"],[contenteditable="plaintext-only"]')||!b.closest('[contenteditable="true"],[contenteditable="plaintext-only"]'))return null;
  const blockId=first.getAttribute('data-block-id')||'',text=s.toString();
  if(!/^[0-9a-f-]{32,36}$/i.test(blockId)||!text.trim()||text.length>20000||/[\r\n]/.test(text))return null;
  return {blockId,text,href:location.href,at:Date.now()};
 }
 function capture(){if(document.hasFocus())cached=read();}
 document.addEventListener('selectionchange',capture);
 document.addEventListener('pointerup',capture,true);
 document.addEventListener('keyup',capture,true);
 document.addEventListener('pointerdown',()=>{cached=null;},true);
 document.addEventListener('input',()=>{cached=null;},true);
 chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(sender.id!==chrome.runtime.id||msg?.type!=='notion-cite:read-selection')return;
  const live=read();
  const current=live||(!document.hasFocus()&&cached&&Date.now()-cached.at<=60000&&cached.href===location.href?cached:null);
  reply(current||{error:'请先在 Notion 正文中选中同一段落的完整引用，再立即点击合并选中引用。'});
 });
})();
