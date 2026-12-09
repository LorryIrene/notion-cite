const assert=require('node:assert/strict'),S=require('./search.js');
const make=(key,title,author,date,extras={})=>S.metadata({key,data:{title,creators:[{lastName:author}],date,itemType:'journalArticle',...extras}});
const library=[make('A','Sleep disturbances in early alcohol recovery','Kolla','2020',{DOI:'10.1016/j.drugalcdep.2019.107655'}),make('B','Alcohol craving and sleep quality','Baskerville','2022'),make('C','Sleep loss and emotion','Palmer','2024'),make('D','Neural negative emotionality in alcohol use disorder','Grodin','2026',{tags:[{tag:'sleep'}]}),make('E','An unrelated paper','Kolla','2010'),make('F','Café and cognition','García','2021'),make('G','Clinical outcomes','Smith','2019',{abstractNote:'Alcohol craving and sleep disturbances'}),make('H','睡眠障碍与酒精渴求','张','2025')];
const keys=q=>S.rank(library,q).map(x=>x.item.key);
let n=0;function test(name,fn){fn();n++;console.log('PASS',name);}
test('mixed author year punctuation',()=>{assert.equal(keys('Kolla et al., 2020')[0],'A');});
test('unordered keywords and partial matches',()=>{const k=keys('recovery alcohol sleep');assert.equal(k[0],'A');assert.ok(k.includes('B'));});
test('misspelling and transposition',()=>{assert.equal(keys('Kola 2020')[0],'A');assert.equal(keys('Kolal')[0],'A');assert.equal(S.editDistance('kolal','kolla'),1);});
test('exact DOI first',()=>{assert.equal(keys('https://doi.org/10.1016/j.drugalcdep.2019.107655')[0],'A');});
test('accents and case insensitive',()=>{assert.equal(keys('GARCIA cafe')[0],'F');});
test('numeric year does not fuzzy match',()=>{assert.equal(keys('2020')[0],'A');assert.ok(!keys('2020').includes('C'));});
test('Chinese substring',()=>{assert.equal(keys('睡眠障碍')[0],'H');});
test('title weighs more than abstract',()=>{const k=keys('alcohol craving');assert.ok(k.indexOf('B')<k.indexOf('G'));});
test('tags searchable',()=>{assert.equal(keys('sleep Grodin')[0],'D');});
test('no unrelated matches',()=>{assert.deepEqual(keys('zzzzqqqq'),[]);});
test('skip attachment; empty query',()=>{assert.equal(S.metadata({key:'X',data:{title:'PDF',itemType:'attachment'}}),null);assert.deepEqual(S.rank(library,'!!!'),[]);});
console.log(n+' search tests passed. No live Zotero API or browser UI exercised.');
