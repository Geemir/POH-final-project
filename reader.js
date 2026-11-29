'use strict';
const {caseData, references} = READER_DATA;
const [shelf, screenCase, desk, closing] = caseData.scenes;
const sceneBox = document.querySelector('#scene');
const sources = document.querySelector('#sources');
const ids = ['shelf', 'screen', 'desk', 'return'];
const titles = ['At the shelf', 'At the screen', 'At the review desk', 'Back at the shelf'];
const hints = ['Both packs cost the same. You want a signed card. Read the wrappers before deciding.', 'On the digital offer, the seller decides where to put the odds and which outcomes to show.', 'You can now require a seller to explain the offer. Decide what the documents establish.', 'Revisit your first choice with the information a shop and an investigator could obtain.'];
const storageKey = 'chance-classroom-v1';
const initial = {first:'', pick:'', batch:0, path:'open', step:0, full:false, shop:-1, exhibits:[], verdict:'', lastPick:''};
let state = {...initial};
try { Object.assign(state, JSON.parse(sessionStorage.getItem(storageKey)) || {}); } catch {}
const save = () => { try { sessionStorage.setItem(storageKey, JSON.stringify(state)); } catch {} };
const esc = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const route = () => location.hash.slice(1) || 'home';
const button = (action, value, label, selected, cls='option') => `<button type="button" class="${cls}" data-action="${action}" data-value="${esc(value)}" ${typeof selected==='boolean'?`aria-pressed="${selected}"`:''}>${esc(label)}</button>`;
const forward = (id, label) => `<a class="primary next" href="#${id}">${label} <span aria-hidden="true">→</span></a>`;
const cite = n => `<aside class="research"><span class="kicker">From the research</span><p>${esc(n.text)}</p><a href="https://doi.org/${esc(n.doi)}" target="_blank" rel="noopener noreferrer">${esc(n.locator)} ↗</a></aside>`;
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
  if (picked) comparison = `<div class="result"><p class="feedback">${esc(picked.feedback)}</p><h3>Two ways to fill Pack A</h3><p>Each mark represents one pack from a possible batch of 100. Switch sheets and compare the signed cards with B.</p><div class="options">${[0,1].map(i=>button('batch',i,`Batch ${i+1}`,state.batch===i)).join('')}</div><div class="two-grids">${[[batch,'A'],[b,'B']].map(([v,id])=>`<div><h4>Pack ${id}</h4>${dots(v.signed,v.foilOnly,v.ordinary)}${legend(v.signed,v.foilOnly,v.ordinary)}</div>`).join('')}</div><p class="finding">With this batch, <strong>Pack ${batch.signed>b.signed?'A':'B'}</strong> gives the better signed-card chance. Both possible A batches meet its wrapper’s promise.</p></div>`;
  return `<div class="shelf-specimen"><img src="assets/signed-card.webp" width="76" height="108" alt="Indigo comet card with a handwritten signature on its cream lower edge."><p><strong>The card you’re looking for</strong>Look for the signature beneath the comet. A foil finish alone won’t count.</p></div><div class="wrapper-pair">${packExhibit('a',shelf.labels.a)}${packExhibit('b',shelf.labels.b)}</div>${section('Which would you choose?',`<div class="options">${shelf.choices.map(c=>button('pick',c.id,c.label,c.id===state.pick)).join('')}</div>${comparison}`)}${cite(shelf.sourceNotes[0])}${forward('screen','Inspect the digital offer')}`;
}
function screenView() {
  const steps=screenCase.paths[1].steps;
  const hidden=state.path==='help';
  const found=!hidden || state.step===steps.length-1;
  const f=screenCase.feed;
  const nextStep=()=>button('step',state.step+1,steps[state.step+1]+' →',undefined,'plain');
  const phone=`<div class="mock-screen"><div class="screen-bar">Digital card catalog <span>October offer</span></div><div class="screen-body"><span class="kicker">${hidden && state.step>0 ? 'Inside '+esc(steps[state.step-1]) : 'Offer details'}</span><h3>${hidden&&state.step>0?esc(steps[state.step]):'Signed edition'}</h3>${found?`<p class="published">${screenCase.label}</p>`:`<p>${state.step===0?'Odds are filed in the support menu.':'Follow the listing for this item.'}</p>${nextStep()}`}</div><div class="screen-count">${hidden?state.step:0} extra ${hidden&&state.step===1?'action':'actions'} from the offer</div></div>`;
  return section('Find the published chance',`<div class="options">${button('path','open','On the offer',!hidden)}${button('path','help','Behind Help',hidden)}</div>${phone}`)+cite(screenCase.sourceNotes[0])+section('Five highlights from 400 outcomes',`<p>${esc(f.captionBeforeHighlights)}</p><div class="options">${button('feed','selected','Selected highlights',!state.full)}${button('feed','full','Full tally',state.full)}</div>${state.full?`<div class="tally">${dots(f.signed,f.foilOnly,f.ordinary,true)}${legend(f.signed,f.foilOnly,f.ordinary)}</div><p class="finding">${esc(f.debrief)}</p>`:`<figure class="highlight-set"><div class="card-row" aria-hidden="true">${Array.from({length:f.shown.signed},()=>'<img src="assets/signed-card.webp" alt="">').join('')}</div><figcaption>Five copies of the signed card, picked out of the same run.</figcaption></figure><p>Could there have been other signed cards in the run? Open the full tally to check.</p>`}`)+cite(screenCase.sourceNotes[1])+cite(screenCase.sourceNotes[2])+forward('desk','Take the review desk');
}
function deskView() {
  const choice=desk.shopChoices[state.shop];
  const chosen=state.exhibits;
  const shop=`<blockquote>${esc(desk.shopRule)}</blockquote><div class="mini-labels"><b>Pack A</b> ${esc(shelf.labels.a)}<br><b>Pack B</b> ${esc(shelf.labels.b)}</div><div class="options">${desk.shopChoices.map((c,i)=>button('shop',i,c.label,state.shop===i)).join('')}</div>${choice?`<p class="feedback">${esc(choice.feedback)}</p>`:''}`;
  const evidence=desk.digitalExhibits.map(e=>`<button class="exhibit" data-action="exhibit" data-value="${e.id}" aria-pressed="${chosen.includes(e.id)}"><span class="exhibit-label">Exhibit ${e.id}<b aria-hidden="true">${chosen.includes(e.id)?'✓':'+'}</b></span><strong>${esc(e.item)}</strong><span>${esc(e.detail)}</span></button>`).join('');
  return section('Apply the shop’s stocking rule',shop)+cite(desk.sourceNotes[0])+cite(desk.sourceNotes[1])+section('Investigate the digital offer',`<figure class="desk-photo"><img src="assets/evidence-desk.webp" alt="Three documents laid side by side: a seller’s label, a notebook of tally marks, and a printed configuration sheet."><figcaption>From left to right, the offer readers saw, the outcomes they counted, and the setting the seller used.</figcaption></figure><p>${esc(desk.question)} Select two records for October 2026.</p><div class="exhibits">${evidence}</div><button data-action="compare" class="primary" ${chosen.length!==2?'disabled':''}>Check the evidence <span aria-hidden="true">→</span></button>${state.verdict?`<p class="feedback">${esc(state.verdict==='correct'?desk.feedback:desk.otherPairs[state.verdict])}</p>`:''}`)+cite(desk.sourceNotes[2])+forward('return','Return to the shelf');
}
function closingView() {
  const first=shelf.choices.find(c=>c.id===state.first);
  const corrected=state.shop===1;
  const verified=state.verdict==='correct';
  return `<div class="record"><h2>Your case record</h2><dl><dt>First choice</dt><dd>${first?esc(first.label):'<a href="#shelf">Make your first choice at the shelf</a>'}</dd><dt>Wrapper</dt><dd>${corrected?esc(closing.correctedPackA):'<a href="#desk">Request the item-specific label at the desk</a>'}</dd><dt>Digital offer</dt><dd>${verified?esc(closing.correctedScreen):'<a href="#desk">Check the October exhibits</a>'}</dd></dl></div>`+section('Who could change your decision?',corrected?`<p>Now A gives 2 signed cards per 100 packs. B gives 5. At the same price, which offers the better signed-card chance?</p><div class="options">${['A','B'].map(v=>button('last',v,'Pack '+v,state.lastPick===v)).join('')}</div>${state.lastPick?`<p class="feedback">${state.lastPick==='B'?'Yes. B gives the higher chance. The shop’s demand made that comparison possible.':'A still has the lower signed-card rate. Compare 2 in 100 with 5 in 100.'}</p>`:''}`:`<p>The original wrapper leaves A’s signed-card rate unresolved. The shop can ask the maker to disclose it.</p>`)+`<p class="conclusion">Sellers set the terms of chance. Buyers can compare clear offers. Shops and platforms can demand better labels, and investigators can check a claim against the records behind it.</p><div class="options"><button data-action="sources" class="plain">Read the sources ↗</button><button data-action="restart" class="plain">Start a fresh investigation</button></div>`;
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
    pick:'.result', feed:'.tally', path:'.screen-body', step:'.screen-body',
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
document.querySelector('#source-list').innerHTML=`<p>Seven studies inform the exhibits. A supplementary survey records how buyers described their own responses.</p><ol>${references.map(r=>`<li>${esc(r.citation).replace(/\*([^*]+)\*/g,'<em>$1</em>')} <a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener noreferrer">Journal article ↗</a></li>`).join('')}</ol>`;
sceneBox.addEventListener('click', event=>{
  const el=event.target.closest('button[data-action]');
  if(!el) return;
  const {action,value}=el.dataset;
  switch(action){
    case 'pick': if(!state.first) state.first=value; state.pick=value; break;
    case 'batch': state.batch=Number(value); break;
    case 'path': state.path=value; state.step=0; break;
    case 'step': state.step=Number(value); break;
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
    case 'restart': state={...initial,exhibits:[]}; save(); location.hash='shelf'; return;
    default: return;
  }
  save(); render();
  animateChange(action);
  const focusTarget=[...sceneBox.querySelectorAll('button')].find(b=>b.dataset.action===action && (b.dataset.value===value || action==='step'));
  if(focusTarget) focusTarget.focus({preventScroll:true});
  else if(action==='step') { const result=sceneBox.querySelector('.published'); result.tabIndex=-1; result.focus({preventScroll:true}); }
  const messages={pick:()=>shelf.choices.find(c=>c.id===value).feedback,batch:()=>`Batch ${state.batch+1}: ${shelf.batchSheets[state.batch].signed} signed cards per hundred.`,shop:()=>desk.shopChoices[state.shop].feedback,compare:()=>state.verdict==='correct'?desk.feedback:desk.otherPairs[state.verdict],exhibit:()=>`${state.exhibits.length} of two records selected.`,feed:()=>state.full?'Full tally: 8 signed, 32 foil only, 360 ordinary.':'Five selected signed cards.',last:()=>sceneBox.querySelector('.feedback').textContent};
  if(messages[action]) announce(messages[action]());
});
const live=document.createElement('div'); live.className='sr-only'; live.setAttribute('role','status'); document.body.append(live);
function announce(msg){live.textContent=msg;}
window.addEventListener('hashchange',()=>render(true));
render();
