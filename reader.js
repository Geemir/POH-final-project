'use strict';
const {caseData, references} = READER_DATA;
const [shelf, screenCase, desk, closing] = caseData.scenes;
const sceneBox = document.querySelector('#scene');
const sources = document.querySelector('#sources');
const ids = ['shelf', 'screen', 'desk', 'return'];
const titles = ['At the shelf', 'At the screen', 'At the review desk', 'Back at the shelf'];
const hints = ['Imagine spending the same amount on one of two sealed card packs. You won’t know what’s inside until you open it. Your only goal is to get a card signed by the artist. Which label gives you enough information to choose?', 'On the digital offer, the seller decides where to put the odds and which outcomes to show.', 'You can now require a seller to explain the offer. Decide what the documents establish.', 'Revisit your first choice with the information a shop and an investigator could obtain.'];
const storageKey = 'chance-classroom-v1';
const initial = {first:'', pick:'', batch:0, path:'open', full:false, shop:-1, exhibits:[], verdict:'', lastPick:''};
let state = {...initial};
try { Object.assign(state, JSON.parse(sessionStorage.getItem(storageKey)) || {}); } catch {}
const save = () => { try { sessionStorage.setItem(storageKey, JSON.stringify(state)); } catch {} };
const esc = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const route = () => location.hash.slice(1) || 'home';
const button = (action, value, label, selected, cls='option') => `<button type="button" class="${cls}" data-action="${action}" data-value="${esc(value)}" ${typeof selected==='boolean'?`aria-pressed="${selected}"`:''}>${esc(label)}</button>`;
const forward = (id, label) => `<a class="primary next" href="#${id}">${label} <span aria-hidden="true">→</span></a>`;
const cite = n => `<aside class="research"><span class="kicker">Research finding</span><h3>${esc(n.heading)}</h3><p>${esc(n.text)}</p><a href="https://doi.org/${esc(n.doi)}" target="_blank" rel="noopener noreferrer">${esc(n.locator)} ↗</a></aside>`;
const section = (heading,body) => `<section class="activity"><h2>${heading}</h2>${body}</section>`;
const dots = (signed,foil,ordinary,wide=false) => `<div class="dot-grid ${wide?'wide':''}" aria-hidden="true">${['signed','foil','ordinary'].map((k,i)=>`<i class="${k}"></i>`.repeat([signed,foil,ordinary][i])).join('')}</div>`;
const legend = (signed,foil,ordinary) => `<ul class="legend">${[['signed','Signed',signed],['foil','Foil only',foil],['ordinary','Ordinary',ordinary]].map(([k,name,n])=>`<li><i class="${k}" aria-hidden="true"></i>${name} <b>${n}</b></li>`).join('')}</ul>`;
function packExhibit(key, label) {
  return `<figure class="wrapper ${key}"><span class="kicker">The wrapper on Pack ${key.toUpperCase()}</span><p>${esc(label)}</p><figcaption>One card per pack</figcaption></figure>`;
}
function shelfView() {
  const picked = shelf.choices.find(c=>c.id===state.pick);
  const batch = shelf.batchSheets[state.batch] || shelf.batchSheets[0];
  const b = shelf.batchSheets[2];
  let comparison = '';
  if (picked) comparison = `<div class="result"><p class="feedback">${esc(picked.feedback)}</p><h3>How the same wrapper can mean two different things</h3><p>Imagine laying out 100 packs of each kind. For A, 10 contain either a signed card or an unsigned foil. Try both possible splits below. B stays at 5 signed cards per 100.</p><div class="options">${[0,1].map(i=>button('batch',i,`A with ${shelf.batchSheets[i].signed} signed cards`,state.batch===i)).join('')}</div><div class="two-grids">${[[batch,'A'],[b,'B']].map(([v,id])=>`<div><h4>Pack ${id}</h4>${dots(v.signed,v.foilOnly,v.ordinary)}${legend(v.signed,v.foilOnly,v.ordinary)}</div>`).join('')}</div><p class="finding">Here A has <strong>${batch.signed} signed cards</strong> per 100 and B has <strong>${b.signed}</strong>. Choose <strong>Pack ${batch.signed>b.signed?'A':'B'}</strong> in this example. The other split reverses the answer, even though the words on A’s wrapper stay the same.</p></div>`;
  return `${cardGuide()}<div class="wrapper-pair">${packExhibit('a',shelf.labels.a)}${packExhibit('b',shelf.labels.b)}</div>${section('Which would you choose?',`<p>Using just the wrappers, which pack gives you a better chance of getting a signature?</p><div class="options">${shelf.choices.map(c=>button('pick',c.id,c.label,c.id===state.pick)).join('')}</div>${comparison}`)}${cite(shelf.sourceNotes[0])}${retailExamples()}${forward('screen','Inspect the digital offer')}`;
}
function screenView() {
  const hidden=state.path==='help';
  const f=screenCase.feed;
  const shop=hidden?'behind-help':'on-the-offer';
  const name=hidden?'Orbit Card Shop':'Comet Editions';
  const storefront=`<div class="options">${button('path','open','On the offer',!hidden)}${button('path','help','Behind Help',hidden)}</div><iframe class="storefront" id="storefront" src="shops/${shop}.html" title="${name} simulated website"></iframe><p class="store-caption">Practice storefront. <a href="shops/${shop}.html" target="_blank" rel="noopener noreferrer">Open ${name} in a separate tab ↗</a></p>`;
  return section('Find the published chance',`<p>Visit both fictional shops. Find the seller’s stated chance of getting the signed card in the October Comet Pack. Start at the product page each time and compare how many actions it takes.</p>${storefront}`)+cite(screenCase.sourceNotes[0])+section('Five highlights from 400 outcomes',`<p>${esc(f.captionBeforeHighlights)}</p><div class="options">${button('feed','selected','Selected highlights',!state.full)}${button('feed','full','Full tally',state.full)}</div>${state.full?`<div class="tally">${dots(f.signed,f.foilOnly,f.ordinary,true)}${legend(f.signed,f.foilOnly,f.ordinary)}</div><p class="finding">${esc(f.debrief)}</p>`:`<figure class="highlight-set"><div class="card-row" aria-hidden="true">${Array.from({length:f.shown.signed},()=>'<img src="assets/signed-card.webp" alt="">').join('')}</div><figcaption>Five copies of the signed card, picked out of the same run.</figcaption></figure><p>All five cards are real wins within this example. If these were the only results you saw, how much would you offer for the next draw? Open the full tally before deciding.</p>`}`)+cite(screenCase.sourceNotes[1])+disclosureLimit()+cite(screenCase.sourceNotes[2])+screenExample()+forward('desk','Take the review desk');
}
function deskView() {
  const choice=desk.shopChoices[state.shop];
  const chosen=state.exhibits;
  const shop=`<blockquote>${esc(desk.shopRule)}</blockquote><div class="mini-labels"><b>Pack A</b> ${esc(shelf.labels.a)}<br><b>Pack B</b> ${esc(shelf.labels.b)}</div><div class="options">${desk.shopChoices.map((c,i)=>button('shop',i,c.label,state.shop===i)).join('')}</div>${choice?`<p class="feedback">${esc(choice.feedback)}</p>`:''}`;
  const recordImages={A:'offer',B:'observations',C:'setting'};
  const evidence=desk.digitalExhibits.map(e=>`<button class="exhibit record-tile" data-action="exhibit" data-value="${e.id}" aria-pressed="${chosen.includes(e.id)}"><span class="exhibit-label">Record ${e.id}<b aria-hidden="true">${chosen.includes(e.id)?'✓':'+'}</b></span><strong>${esc(e.item)}</strong><span class="record-value">${esc(e.metric)}</span><img src="assets/record-${recordImages[e.id]}.png" alt=""><span>${esc(e.detail)}</span></button>`).join('');
  return section('Apply the shop’s stocking rule',shop)+cite(desk.sourceNotes[0])+cite(desk.sourceNotes[1])+ruleMaker()+section('Investigate the digital offer',`<p>${esc(desk.question)}</p><p class="store-caption">Select two illustrated records. Each square group represents 100. Dark dots show the signed-card share; the tally groups the outcomes for counting.</p><div class="exhibits">${evidence}</div><button data-action="compare" class="primary" ${chosen.length!==2?'disabled':''}>Check the evidence <span aria-hidden="true">→</span></button>${state.verdict?`<p class="feedback">${esc(state.verdict==='correct'?desk.feedback:desk.otherPairs[state.verdict])}</p>`:''}`)+cite(desk.sourceNotes[2])+valveCase()+forward('return','Return to the shelf');
}
function closingView() {
  const first=shelf.choices.find(c=>c.id===state.first);
  const corrected=state.shop===1;
  const verified=state.verdict==='correct';
  return `<section class="main-result"><p class="kicker">What we learned</p><h2>Transparency is not a label—it is an enforcement relationship.</h2><p>The collector and the player can decide whether a chance is worth its price. The seller decides what they get to know. One wrapper grouped signatures with foils. One purchase screen sent buyers looking for the odds. Even with the full odds in view, five selected wins changed what people were willing to pay in a lottery experiment.</p><p>Buyers gain leverage when a store requires sellers to show comparable odds for the item they want, right where they decide to buy. Those odds become a promise buyers can rely on when someone can inspect the underlying settings and require a correction.</p><p><a href="https://doi.org/10.1556/2006.2026.00197">Lo et al., wrapper audit</a>, <a href="https://doi.org/10.1017/bpp.2021.23">Xiao et al., purchase screens</a>, <a href="https://doi.org/10.1016/j.jebo.2024.106755">Cordes et al., highlights experiment</a></p></section><div class="record"><h2>Your case record</h2><dl><dt>First choice</dt><dd>${first?esc(first.label):'<a href="#shelf">Make your first choice at the shelf</a>'}</dd><dt>Wrapper</dt><dd>${corrected?esc(closing.correctedPackA):'<a href="#desk">Request the item-specific label at the desk</a>'}</dd><dt>Digital offer</dt><dd>${verified?esc(closing.correctedScreen):'<a href="#desk">Check the October exhibits</a>'}</dd></dl></div>`+section('Who could change your decision?',corrected?`<p>Now A gives 2 signed cards per 100 packs. B gives 5. At the same price, which offers the better signed-card chance?</p><div class="options">${['A','B'].map(v=>button('last',v,'Pack '+v,state.lastPick===v)).join('')}</div>${state.lastPick?`<p class="feedback">${state.lastPick==='B'?'Yes. B gives the higher chance. The shop’s demand made that comparison possible.':'A still has the lower signed-card rate. Compare 2 in 100 with 5 in 100.'}</p>`:''}`:`<p>The original wrapper leaves A’s signed-card rate unresolved. The shop can ask the maker to disclose it.</p>`)+buyersAlternative()+beyondTheShelf()+`<div class="options"><button data-action="sources" class="plain">Read the sources ↗</button><button data-action="restart" class="plain">Start a fresh investigation</button></div>`;
}
const views=[shelfView,screenView,deskView,closingView];
function animateChange(action) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (action==='batch') {
    const grid=sceneBox.querySelector('.two-grids .dot-grid');
    grid.classList.add(state.batch===1?'foil-to-signed':'signed-to-foil');
    return;
  }
  if (action==='feed' && !state.full) {
    sceneBox.querySelector('.card-row').classList.add('lay-out-cards');
    return;
  }
  if (action==='compare' && state.verdict==='correct') {
    sceneBox.querySelectorAll('.exhibit[aria-pressed="true"]').forEach(record=>record.classList.add('match-records'));
  }
  const targets={
    pick:'.result', feed:'.tally', path:'.storefront',
    shop:'.feedback', compare:'.exhibits ~ .feedback', last:'.feedback'
  };
  if (targets[action]) sceneBox.querySelector(targets[action])?.classList.add('reveal-result');
}
document.querySelector('.skip').addEventListener('click', event=>{
  event.preventDefault();
  document.querySelector('#main').focus();
});
function render(move=false) {
  const id=route(), i=ids.indexOf(id), home=i<0;
  document.querySelector('#home').hidden=!home;
  sceneBox.hidden=home;
  document.title=home?caseData.title:titles[i]+' in Market of Chance';
  if (home) {
    if(move && id==='chapters') document.querySelector('#chapter-heading').focus();
    else if(move) { document.querySelector('#main').focus(); window.scrollTo(0,0); }
    return;
  }
  sceneBox.innerHTML=`<nav class="steps" aria-label="Investigation chapters">${ids.map((k,n)=>`<a href="#${k}" ${n===i?'aria-current="step"':''}>${['Shelf','Screen','Review desk','Return'][n]}</a>`).join('')}</nav><div class="scene-title"><p class="kicker">${['In this fictional case, you’re the buyer', 'What the player sees', 'You’re reviewing the evidence', 'Your decision'][i]}</p><h1 tabindex="-1">${titles[i]}</h1><p>${hints[i]}</p></div>${views[i]()}`;
  if(move) { sceneBox.querySelector('.scene-title').classList.add('chapter-arrival'); sceneBox.querySelector('h1').focus({preventScroll:true}); window.scrollTo(0,0); }
}
function showSources() { sources.showModal(); }
document.querySelector('#open-sources').onclick=showSources;
document.querySelector('#close-sources').onclick=()=>sources.close();
document.querySelector('#source-list').innerHTML=`<p>Seven studies inform the exhibits. A supplementary survey records how buyers described their own responses.</p><ol>${references.map(r=>`<li>${esc(r.citation).replace(/\*([^*]+)\*/g,'<em>$1</em>')} <a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener noreferrer">Journal article ↗</a></li>`).join('')}</ol>${documentarySources()}`;
sceneBox.addEventListener('click', event=>{
  const el=event.target.closest('button[data-action]');
  if(!el) return;
  const {action,value}=el.dataset;
  switch(action){
    case 'pick': if(!state.first) state.first=value; state.pick=value; break;
    case 'batch': state.batch=Number(value); break;
    case 'path': state.path=value; break;
    case 'feed': state.full=value==='full'; break;
    case 'shop': state.shop=Number(value); state.lastPick=''; break;
    case 'exhibit':
      if(state.exhibits.includes(value)) state.exhibits=state.exhibits.filter(v=>v!==value);
      else if(state.exhibits.length<2) state.exhibits=[...state.exhibits,value].sort();
      else { announce('Two exhibits are selected. Deselect one to change your pair.'); return; }
      state.verdict=''; break;
    case 'compare': {
      const pair=state.exhibits.join('+');
      state.verdict=pair===desk.answer.join('+')?'correct':pair;
      break;
    }
    case 'last': state.lastPick=value; break;
    case 'sources': showSources(); return;
    case 'restart':
      try { for(const variant of ['open','help']) sessionStorage.removeItem('chance-store-v1-'+variant); } catch {}
      state={...initial,exhibits:[]}; save(); location.hash='shelf'; return;
    default: return;
  }
  save(); render();
  animateChange(action);
  const focusTarget=[...sceneBox.querySelectorAll('button')].find(b=>b.dataset.action===action && b.dataset.value===value);
  if(focusTarget) focusTarget.focus({preventScroll:true});
  const messages={pick:()=>shelf.choices.find(c=>c.id===value).feedback,batch:()=>`Batch ${state.batch+1}: ${shelf.batchSheets[state.batch].signed} signed cards per hundred.`,shop:()=>desk.shopChoices[state.shop].feedback,compare:()=>state.verdict==='correct'?desk.feedback:desk.otherPairs[state.verdict],exhibit:()=>`${state.exhibits.length} of two records selected.`,feed:()=>state.full?'Full tally: 8 signed, 32 foil only, 360 ordinary.':'Five selected signed cards.',last:()=>sceneBox.querySelector('.feedback').textContent};
  if(messages[action]) announce(messages[action]());
});
const live=document.createElement('div'); live.className='sr-only'; live.setAttribute('role','status'); document.body.append(live);
function announce(msg){live.textContent=msg;}
window.addEventListener('message',event=>{
  const frame=document.querySelector('#storefront');
  if(!frame || event.source!==frame.contentWindow || event.data?.type!=='chance-store-size')return;
  const height=event.data.height;
  if(Number.isFinite(height))frame.style.height=Math.max(160,Math.min(900,height+4))+'px';
});
document.querySelector('#source-list').insertAdjacentHTML('beforeend',
  '<h3>Opening story</h3><p>The opening paraphrases the museum’s account of illustrated tobacco cards and imagines a collector looking for a boxer. <a href="https://www.metmuseum.org/perspectives/on-the-ropes-vintage-boxing-cards-jefferson-r-burdick-collection">The Metropolitan Museum of Art, “Vintage Boxing Cards”</a>.</p>');
window.addEventListener('hashchange',()=>{
  const opening=!location.hash;
  const changed=document.documentElement.classList.contains('at-opening')!==opening;
  function showPage(){
    document.documentElement.classList.toggle('at-opening',opening);
    render(true);
    if(opening) document.querySelector('.opening-page').focus({preventScroll:true});
  }
  if(changed && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.startViewTransition(showPage);
  } else showPage();
});
render();
