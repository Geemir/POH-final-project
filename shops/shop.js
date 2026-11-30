'use strict';
const variant=document.body.dataset.variant;
const storageKey='chance-store-v1-'+variant;
const main=document.querySelector('#store');
const label=READER_DATA.caseData.scenes[1].label;
const topics={
  help:{title:'Help center',links:[['contents','Pack contents and odds'],['delivery','Delivery and access']]},
  contents:{title:'Pack contents and odds',links:[['october','October Comet Pack'],['standard','Standard collection']]},
  delivery:{title:'Delivery and access',text:'A digital card goes into your collection when the pack is opened.'},
  standard:{title:'Standard collection',text:'These packs contain ordinary cards. For the signed comet card, open the October Comet Pack entry.'},
  october:{title:'October Comet Pack',text:'Each digital pack contains one card. The seller lists this chance for the signed edition.'}
};
function fresh(){return {page:'offer',history:[],actions:0,firstFoundAt:null}}
let visit=fresh();
try{
 const saved=JSON.parse(sessionStorage.getItem(storageKey));
 if(saved&&(saved.page==='offer'||Object.hasOwn(topics,saved.page))&&Array.isArray(saved.history)&&Number.isInteger(saved.actions))visit=saved;
}catch{}
function persist(){try{sessionStorage.setItem(storageKey,JSON.stringify(visit))}catch{}}
function showsRate(){return visit.page==='october'||(variant==='open'&&visit.page==='offer')}
function pageButtons(links){return `<div class="links">${links.map(([page,text])=>`<button data-page="${page}">${text} →</button>`).join('')}</div>`}
function render(focus=false){
 if(showsRate()&&visit.firstFoundAt===null)visit.firstFoundAt=visit.actions;
 const rate=showsRate()?`<p class="rate">Published chance for a signed card: ${label.split(': ')[1]}</p>`:'';
 if(visit.page==='offer'){
  main.innerHTML=`<div class="product"><img src="../assets/signed-card.webp" alt="Signed comet card, one possible reward"><div><small>Digital packs</small><h1 tabindex="-1">October Comet Pack</h1><p>One randomly selected card from the October collection.</p><p class="price">2 demo credits per pack</p>${rate}<button data-page="contents" class="product-guide">Browse collection guide</button></div></div>`;
  if(variant==='help') main.querySelector('.product-guide').remove();
 }else{
  const topic=topics[visit.page];
  main.innerHTML=`<button class="back" data-back>← Back</button><h1 tabindex="-1">${topic.title}</h1>${topic.text?`<p>${topic.text}</p>`:''}${rate}${topic.links?pageButtons(topic.links):''}`;
 }
 const count=visit.firstFoundAt;
 document.querySelector('#counter').textContent=count===null?`Navigation actions: ${visit.actions}`:`First saw the signed-card rate after ${count} navigation ${count===1?'action':'actions'}.`;
 if(focus)main.querySelector('h1').focus({preventScroll:true});
 persist();resize();
}
function resize(){
 if(parent!==window)parent.postMessage({type:'chance-store-size',height:document.body.offsetHeight},'*');
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='reset'){visit=fresh();render(true);return}
 if(b.hasAttribute('data-back'))visit.page=visit.history.pop()||'offer';
 else if(b.dataset.page){
   if(b.dataset.page===visit.page)return;
   visit.history.push(visit.page);visit.page=b.dataset.page;
 }else return;
 visit.actions++;render(true);
 document.querySelector('#status').textContent=showsRate()?label:main.querySelector('h1').textContent;
});
new ResizeObserver(resize).observe(document.body);
render();
