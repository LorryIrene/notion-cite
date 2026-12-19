const assert=require('node:assert/strict');
const O=require('./onboarding.js');
const ID='1234567890abcdef1234567890abcdef',KEY='synthetic-test-key',TOKEN='synthetic-test-token';
const keyInfo={userID:12345,access:{user:{library:true,write:false}}};
function fake(...steps){let i=0;return async(url,opts)=>{let step=steps[i++];assert.ok(step,'unexpected request');assert.equal(url,step.url);assert.equal(opts.method,'GET');assert.equal(opts.redirect,'error');assert.equal(opts.credentials,'omit');assert.ok(!url.includes(KEY)&&!url.includes(TOKEN));if(url.includes('zotero'))assert.equal(opts.headers['Zotero-API-Key'],KEY);else assert.equal(opts.headers.Authorization,'Bearer '+TOKEN);return {ok:!step.status,status:step.status||200,json:async()=>step.data};};}
const z=(data,status)=>({url:'https://api.zotero.org/keys/current',data,status});
const items=data=>({url:'https://api.zotero.org/users/12345/items/top?limit=1',data});
const n=(data,status)=>({url:'https://api.notion.com/v1/users/me',data,status});
const page=(data,status)=>({url:`https://api.notion.com/v1/pages/${ID}`,data,status});
const children=(data,status)=>({url:`https://api.notion.com/v1/blocks/${ID}/children?page_size=1`,data,status});
const tests=[
 ['default APA; existing explicitly selected URL preserved',async()=>{assert.equal(O.defaultMode(undefined),'apa');assert.equal(O.defaultMode('apa'),'apa');assert.equal(O.defaultMode('url'),'url');}],
 ['Zotero discovers numeric ID and checks library',async()=>assert.deepEqual(await O.verifyZotero(KEY,fake(z(keyInfo),items([{}]))),{uid:'12345',empty:false})],
 ['empty library is a warning not an auth failure',async()=>assert.deepEqual(await O.verifyZotero(KEY,fake(z(keyInfo),items([]))),{uid:'12345',empty:true})],
 ['invalid key returns 401 diagnostic',async()=>assert.rejects(O.verifyZotero(KEY,fake(z(null,401))),/401/)],
 ['missing read access rejected before library lookup',async()=>assert.rejects(O.verifyZotero(KEY,fake(z({userID:12345,access:{user:{library:false}}}))),/读取权限/)],
 ['write key rejected before library lookup',async()=>assert.rejects(O.verifyZotero(KEY,fake(z({userID:12345,access:{user:{library:true,write:true}}}))),/写入权限/)],
 ['group write key rejected',async()=>assert.rejects(O.verifyZotero(KEY,fake(z({...keyInfo,access:{...keyInfo.access,groups:{all:{write:true}}}}))),/写入权限/)],
 ['Notion bot verified with read-only request',async()=>assert.deepEqual(await O.verifyNotion(TOKEN,fake(n({type:'bot',name:'Notion Cite'}))),{name:'Notion Cite'})],
 ['Notion token 401 distinguished from page access',async()=>assert.rejects(O.verifyNotion(TOKEN,fake(n(null,401))),/401/)],
 ['page access verifies page and children',async()=>assert.equal(await O.verifyPage(TOKEN,ID,fake(page({object:'page'}),children({results:[]}))),true)],
 ['page 404 gives connection instructions',async()=>assert.rejects(O.verifyPage(TOKEN,ID,fake(page(null,404))),/Connections/)],
 ['page children 403 returns permissions diagnostic',async()=>assert.rejects(O.verifyPage(TOKEN,ID,fake(page({object:'page'}),children(null,403))),/403/)],
 ['invalid page ID never makes API call',async()=>assert.rejects(O.verifyPage(TOKEN,'invalid',()=>assert.fail()),/无效/)],
 ['network errors do not expose arbitrary original error text',async()=>assert.rejects(O.verifyZotero(KEY,async()=>{throw Error(KEY)}),e=>!e.message.includes(KEY)&&e.message.includes('网络'))]
];
(async()=>{for(const [name,fn] of tests){await fn();console.log('PASS',name);}console.log(`${tests.length} onboarding tests passed (mocked GET endpoints; no live credentials).`);})().catch(e=>{console.error(e);process.exitCode=1;});

const narrativeMode=require('./onboarding.js').defaultMode;require('node:assert/strict').equal(narrativeMode('narrative'),'narrative');
