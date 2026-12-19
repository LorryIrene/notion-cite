const assert=require('node:assert/strict');const C=require('./core.js');
const A='ABCD1234',B='EFGH5678';
const rich=(key,text,user='123')=>({type:'text',text:{content:text,link:{url:C.link(user,key)}},plain_text:text,href:C.link(user,key),annotations:{bold:false,italic:false,color:'default'}});
const block=(id,...r)=>({id,type:'paragraph',paragraph:{rich_text:r}});
let tests=0;function test(name,fn){fn();tests++;console.log('PASS',name)};
test('stable citation identity',()=>{assert.deepEqual(C.parseLink(C.link('123',A)),{user:'123',key:A});assert.equal(C.parseLink('https://example.com/users/123/items/ABCD1234#notion-cite-v1'),null);assert.equal(C.parseLink('https://www.zotero.org/users/123/items/ABCD1234'),null);assert.throws(()=>C.link('12x',A));});
test('Notion page ID parsing',()=>{assert.equal(C.pageId('https://www.notion.so/work/Example-1234567890abcdef1234567890abcdef?v=1'),'1234567890abcdef1234567890abcdef');assert.equal(C.pageId('12345678-90ab-cdef-1234-567890abcdef'),'1234567890abcdef1234567890abcdef');assert.throws(()=>C.pageId('https://www.notion.so/'));});
test('deduplicate multiple references, ignore plain text',()=>{let s=C.scan([block('1',rich(A,'(A, 2025)'),rich(B,'(B, 2020)')),block('2',rich(A,'(A, 2025)'),{type:'text',text:{content:'(C, 2021)'}})],'123');assert.equal(s.matches.length,3);assert.deepEqual(s.keys,[A,B]);});
test('deleting last citation removes it from next scan',()=>{assert.deepEqual(C.scan([block('2',rich(B,'(B, 2020)'))],'123').keys,[B]);});
test('foreign library separated',()=>{let s=C.scan([block('1',rich(A,'(A, 2025)','999'))],'123');assert.equal(s.foreign.length,1);assert.equal(s.keys.length,0);});
test('table cells are scanned',()=>{let s=C.scan([{type:'table_row',table_row:{cells:[[rich(A,'(A, 2025)')],[rich(B,'(B, 2020)')]]}}],'123');assert.equal(s.matches[0].field,'cells');assert.equal(s.matches[1].cell,1);assert.deepEqual(s.keys,[A,B]);});
test('rich text update preserves link and annotations without read-only fields',()=>{let r=rich(A,'(A, 2025)'),w=C.writable(r);w.text.content='(A, 2026)';assert.equal(w.text.link.url,r.text.link.url);assert.deepEqual(w.annotations,r.annotations);assert.equal(w.plain_text,undefined);assert.equal(r.text.content,'(A, 2025)');});
test('HTML escaping',()=>assert.equal(C.escape('<x> & "a"'), '&lt;x&gt; &amp; &quot;a&quot;'));
test('follow recognizes Notion page URL and rejects unrelated sites',()=>{let id='1234567890abcdef1234567890abcdef';assert.equal(C.notionPageUrl('https://www.notion.so/Page-'+id+'?v=123#test'),'https://www.notion.so/Page-'+id);assert.equal(C.notionPageUrl('https://app.notion.com/'+id),'https://app.notion.com/'+id);assert.equal(C.notionPageUrl('https://team.notion.site/'+id),'https://team.notion.site/'+id);assert.equal(C.notionPageUrl('https://example.com/'+id),'');assert.equal(C.notionPageUrl('https://www.notion.so/my-integrations'),'');assert.equal(C.notionPageUrl(undefined),'');});
test('URL display and raw URL are recognized and remain URL mode',()=>{let url=C.link('123',A);let r=rich(A,url);let s=C.scan([block('1',r),block('2',{type:'text',text:{content:'See '+url+' for details'}})],'123');assert.equal(s.matches.length,2);assert.ok(s.matches.every(m=>m.urlMode));assert.deepEqual(s.keys,[A]);});
test('marked bookmark is recognized but unmarked URL is not',()=>{let s=C.scan([{id:'1',type:'bookmark',bookmark:{url:C.link('123',A)}},{id:'2',type:'bookmark',bookmark:{url:'https://www.zotero.org/users/123/items/'+B}}],'123');assert.deepEqual(s.keys,[A]);assert.equal(s.matches[0].urlMode,true);});
test('old APA citation still scans as editable citation',()=>{let s=C.scan([block('1',rich(A,'(A, 2025)'))],'123');assert.equal(s.matches[0].urlMode,false);});
test('managed toggle is identified only by title and exact marker',()=>{let r={type:'text',text:{content:C.REF_TITLE,link:{url:C.REF_MARK}}},b={type:'toggle',toggle:{rich_text:[r]}};assert.ok(C.isManaged(b));assert.equal(C.managedBlocks([b,block('1',r)]).length,1);assert.ok(!C.isManaged({type:'toggle',toggle:{rich_text:[{...r,text:{content:C.REF_TITLE}}]}}));});
const plain=t=>({type:'text',text:{content:t,link:null}});
test('bibliography update plan is idempotent and preserves existing block IDs',()=>{let p=C.planRefs([block('1',plain('Alpha')),block('2',plain('Beta'))],[[plain('Alpha')],[plain('Beta')]]);assert.deepEqual(p,{patch:[],append:[],remove:[]});});
test('addition, removal, replacement, and zero references update only managed list',()=>{let old=[block('1',plain('Alpha')),block('2',plain('Beta'))];assert.deepEqual(C.planRefs(old,[[plain('Alpha')],[plain('Beta')],[plain('Gamma')]]).append,[[plain('Gamma')]]);let p=C.planRefs(old,[[plain('（当前正文没有引用）')]]);assert.equal(p.patch[0].id,'1');assert.deepEqual(p.remove,['2']);});
test('unexpected nested blocks and rich-text mentions stop managed write',()=>{assert.throws(()=>C.planRefs([{...block('1',plain('Alpha')),has_children:true}],[]));assert.throws(()=>C.planRefs([{id:'2',type:'heading_2'}],[]));assert.throws(()=>C.planRefs([block('3',{type:'mention'})],[]));});
test('reference key comparison ignores order and repeats',()=>{assert.ok(C.sameRefs([A,B,A],[B,A]));assert.ok(!C.sameRefs([A],[B]));});

test('cluster retains separate identifiers, sorts and deduplicates',()=>{let rt=C.clusterRich('123',[{key:A,citation:'(Zed, 2025)'},{key:B,citation:'(Able, 2020)'},{key:A,citation:'(Zed, 2025)'}]);assert.equal(rt.map(x=>x.text.content).join(''),'(Able, 2020; Zed, 2025)');let s=C.scan([block('1',...rt)],'123');assert.deepEqual(s.keys,[B,A]);assert.equal(C.parseLink(rt[1].text.link.url).part,true);assert.equal(C.citationBody('(Zed, 2025)'),'Zed, 2025');});
test('cluster rejects ambiguous identical labels, invalid format and single items',()=>{assert.throws(()=>C.clusterRich('123',[{key:A,citation:'(A, 2025)'},{key:B,citation:'(A, 2025)'}]));assert.throws(()=>C.clusterRich('123',[{key:A,citation:'A, 2025'},{key:B,citation:'(B, 2025)'}]));assert.throws(()=>C.clusterRich('123',[{key:A,citation:'(A, 2025)'}]));});
const labels=new Map([[A,'(Zed, 2025)'],[B,'(Able, 2020)']]);
test('merge adjacent URL links preserves surrounding prose and identities',()=>{let p=C.planMerge([plain('Before '),rich(A,C.link('123',A)),plain('； '),rich(B,C.link('123',B)),plain('. After')],'123',labels);assert.equal(p.groups.length,1);assert.equal(p.rt.map(x=>x.text.content).join(''),'Before (Able, 2020; Zed, 2025). After');assert.ok(C.sameRefs(C.scan([block('1',...p.rt)],'123').keys,[A,B]));});
test('merge raw URLs inside text and preserve formatting',()=>{let r={...plain('Prefix '+C.link('123',A)+' '+C.link('123',B)+'. Suffix'),annotations:{bold:true}};let p=C.planMerge([r],'123',labels);assert.equal(p.rt.map(x=>x.text.content).join(''),'Prefix (Able, 2020; Zed, 2025). Suffix');assert.equal(p.rt[0].annotations.bold,true);assert.equal(p.rt.at(-1).annotations.bold,true);});
test('merge mixed legacy APA and URL',()=>{let p=C.planMerge([rich(A,'(Zed, 2025)'),plain(' '),rich(B,C.link('123',B))],'123',labels);assert.equal(p.groups.length,1);assert.equal(p.groups[0].next,'(Able, 2020; Zed, 2025)');});
test('merge never crosses prose, newline or unrelated link',()=>{for(const sep of [plain(' and '),plain('\n'),{type:'text',text:{content:' ',link:{url:'https://example.com'}}}])assert.equal(C.planMerge([rich(A,C.link('123',A)),sep,rich(B,C.link('123',B))],'123',labels).rt,null);});
test('existing clusters, foreign users and modified APA untouched',()=>{let rt=C.clusterRich('123',[{key:A,citation:'(Zed, 2025)'},{key:B,citation:'(Able, 2020)'}]);assert.equal(C.planMerge(rt,'123',labels).rt,null);assert.equal(C.planMerge([rich(A,'(Zed, 2025, p. 5)'),plain(' '),rich(B,C.link('123',B))],'123',labels).rt,null);assert.equal(C.planMerge([rich(A,C.link('999',A),'999'),plain(' '),rich(B,C.link('123',B))],'123',labels).rt,null);});
test('duplicate-only and complex mentions skipped',()=>{assert.equal(C.planMerge([rich(A,C.link('123',A)),plain(' '),rich(A,C.link('123',A))],'123',labels).rt,null);assert.equal(C.planMerge([rich(A,C.link('123',A)),{type:'mention'},rich(B,C.link('123',B))],'123',labels).rt,null);});
test('merge two separate groups in a block',()=>{let rt=[rich(A,C.link('123',A)),plain(' '),rich(B,C.link('123',B)),plain('. Second '),rich(B,C.link('123',B)),plain('; '),rich(A,C.link('123',A))];let p=C.planMerge(rt,'123',labels);assert.equal(p.groups.length,2);assert.equal(p.rt.map(x=>x.text.content).join(''),'(Able, 2020; Zed, 2025). Second (Able, 2020; Zed, 2025)');});


test('selected merge replaces only exact range, not neighboring citations',()=>{const D='IJKL9012';const rt=[plain('Prefix '),rich(A,C.link('123',A)),plain(' '),rich(B,C.link('123',B)),plain(' '),rich(D,C.link('123',D)),plain(' suffix')];const wanted=C.link('123',A)+' '+C.link('123',B);const p=C.planSelectedMerge(rt,'123',wanted,labels);assert.equal(p.rt.map(r=>r.text.content).join(''),'Prefix (Able, 2020; Zed, 2025) '+C.link('123',D)+' suffix');assert.ok(C.sameRefs(C.scan([block('1',...p.rt)],'123').keys,[A,B,D]));});
test('selected raw URL pair in plain run preserves prefix and suffix',()=>{const wanted=C.link('123',A)+'; '+C.link('123',B);let p=C.planSelectedMerge([plain('Before '+wanted+'. After')],'123',wanted,labels);assert.equal(p.rt.map(r=>r.text.content).join(''),'Before (Able, 2020; Zed, 2025). After');});
test('selected whole existing cluster and an independent APA reference',()=>{const D='IJKL9012',lm=new Map([...labels,[D,'(Middle, 2022)']]);let rt=[...C.clusterRich('123',[{key:A,citation:labels.get(A)},{key:B,citation:labels.get(B)}]),plain(' '),rich(D,'(Middle, 2022)')];const wanted=rt.map(r=>r.text.content).join('');let p=C.planSelectedMerge(rt,'123',wanted,lm);assert.equal(p.next,'(Able, 2020; Middle, 2022; Zed, 2025)');assert.ok(C.sameRefs(p.keys,[A,B,D]));});
test('selected malformed cluster with attached comma and closing parenthesis',()=>{const D='IJKL9012',lm=new Map([...labels,[D,'(Middle, 2022)']]);let part=(k,t)=>({type:'text',text:{content:t,link:{url:C.link('123',k,true)}}});let rt=[plain('('),part(A,'Zed, 2025, '),rich(D,'Middle, 2022)'),plain(' '),rich(B,'(Able, 2020)')];const wanted=rt.map(r=>r.text.content).join('');assert.equal(C.planSelectedMerge(rt,'123',wanted,lm).next,'(Able, 2020; Middle, 2022; Zed, 2025)');});
test('selected merge rejects partial links, ordinary prose, foreign links and repeat matches',()=>{let a=C.link('123',A),b=C.link('123',B),rt=[rich(A,a),plain(' '),rich(B,b)];assert.throws(()=>C.selectedSpan(rt,'123',a.slice(1)+' '+b));assert.throws(()=>C.selectedSpan([rich(A,a),plain(' and '),rich(B,b)],'123',a+' and '+b));assert.throws(()=>C.selectedSpan([...rt,plain(' / '),...rt],'123',a+' '+b));assert.throws(()=>C.selectedSpan([rich(A,C.link('999',A),'999'),plain(' '),rich(B,b)],'123',C.link('999',A)+' '+b));});
test('selected merge rejects partial clusters, missing metadata and edited locators',()=>{let rt=C.clusterRich('123',[{key:A,citation:labels.get(A)},{key:B,citation:labels.get(B)}]);assert.throws(()=>C.selectedSpan(rt,'123','Able, 2020; Zed, 2025'));let p=[rich(A,'(Zed, 2025, p. 5)'),plain(' '),rich(B,'(Able, 2020)')];assert.throws(()=>C.planSelectedMerge(p,'123',p.map(r=>r.text.content).join(''),labels));assert.throws(()=>C.planSelectedMerge(p,'123',p.map(r=>r.text.content).join(''),new Map()));});

console.log(`${tests} tests passed. No live APIs or browser UI exercised.`);

test('narrative formats one author, et al., two authors and dates',()=>{
 assert.equal(C.narrativeCitation('(Miller et al., 2024)'),'Miller et al. (2024)');
 assert.equal(C.narrativeCitation('(Koob & Colrain, 2020)'),'Koob and Colrain (2020)');
 assert.equal(C.narrativeCitation('(World Health Organization, n.d.)'),'World Health Organization (n.d.)');
 assert.equal(C.narrativeCitation('(Smith, 2025a)'),'Smith (2025a)');
 assert.equal(C.narrativeCitation('(Smith, n.d.-a)'),'Smith (n.d.-a)');
 assert.throws(()=>C.narrativeCitation('(Unknown format)'));
});
test('copy modes retain identity and separate narrative marker',()=>{
 const a=C.citationForMode('123',A,'(Smith, 2025)','narrative'),b=C.citationForMode('123',A,'(Smith, 2025)','apa'),c=C.citationForMode('123',A,'(Smith, 2025)','url');
 assert.equal(a.text,'Smith (2025)');assert.deepEqual(C.parseLink(a.url),{user:'123',key:A,narrative:true});
 assert.equal(b.text,'(Smith, 2025)');assert.equal(b.url,C.link('123',A));assert.equal(c.text,c.url);
 const r={type:'text',text:{content:a.text,link:{url:a.url}}};
 const sc=C.scan([block('1',r,rich(A,b.text))],'123');assert.deepEqual(sc.keys,[A]);assert.equal(sc.matches.length,2);
});
test('refresh preserves narrative, group member and parenthetical styles',()=>{
 assert.equal(C.formatCitation('(New & Name, 2026)',C.parseLink(C.link('123',A,'narrative'))),'New and Name (2026)');
 assert.equal(C.formatCitation('(New, 2026)',C.parseLink(C.link('123',A,true))),'New, 2026');
 assert.equal(C.formatCitation('(New, 2026)',C.parseLink(C.link('123',A))),'(New, 2026)');
});
test('narrative raw URL still contributes to references',()=>{
 const url=C.link('123',A,'narrative'),s=C.scan([block('1',plain(url))],'123');assert.deepEqual(s.keys,[A]);assert.equal(s.matches[0].urlMode,true);
});
test('narrative citations never silently merge into parentheses',()=>{
 const r={type:'text',text:{content:'Zed (2025)',link:{url:C.link('123',A,'narrative')}}},b=rich(B,'(Able, 2020)'),rt=[r,plain(' '),b];
 assert.equal(C.planMerge(rt,'123',labels).rt,null);
 assert.throws(()=>C.planSelectedMerge(rt,'123','Zed (2025) (Able, 2020)',labels));
});
