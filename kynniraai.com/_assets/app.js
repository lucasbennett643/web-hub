const $ = selector => document.querySelector(selector);
const titles = [
  ["Twin Blades","Series","Fantasy Romance","China","Romantic",24,42,"Two rival sword masters share a curse. Each time one draws a blade, the other loses a memory."],
  ["Emberfall","Anime","Action","China","Thrilling",16,24,"A young smith carries the last spark of a fallen sun through a kingdom built on ice."],
  ["April, Again","Series","Romantic Comedy","Korea","Romantic",12,50,"A wedding photographer finds her first love in the background of every picture she took last spring."],
  ["After Midnight","Series","Crime Mystery","Korea","Thrilling",8,48,"A Seoul detective takes a call from a missing witness every night at twelve. The voice is his own."],
  ["Summer Letters","Movie","Slice of Life","Japan","Feel-good",1,106,"An illustrator returns to a village of sunflowers to deliver the letters her grandfather never sent."],
  ["The White Crane","Series","Costume Romance","China","Romantic",30,40,"A court musician follows a white crane to a hidden palace, where a stranger knows all her songs."],
  ["Two Tickets South","Movie","Comedy","Thailand","Feel-good",1,98,"Two childhood friends spend their last free summer chasing a beach they remember very differently."],
  ["The Crimson Throne","Series","Historical Mystery","China","Thrilling",32,45,"A stolen seal. A silent guard. One night to uncover the traitor before the empress loses her crown."],
  ["Fern Valley","Anime","Adventure","Japan","Feel-good",10,22,"With a fox for a guide, a wandering mapmaker traces a river that changes its course every morning."],
  ["Table for Two","Series","Food & Romance","Japan","Romantic",10,32,"A chef running a tiny night café trades recipes with an anonymous diner who never orders the same dish twice."]
].map(([name,type,genre,country,mood,episodes,duration,story],id)=>({name,type,genre,country,mood,episodes,duration,story,id,year:id===7?2027:2026-id%3}));
let saved = [];
try {
  const ids = JSON.parse(localStorage.getItem('kynnira-list'));
  if(Array.isArray(ids)) saved = ids.filter(id=>Number.isInteger(id) && titles[id]);
} catch {}
const poster = id => 'background-position:'+(id%5*25)+'% '+(id<5?0:100)+'%';
const lengthLabel = t => t.episodes===1 ? t.duration+' min' : t.episodes+' episodes';
function cards(items,rank=false){
  return items.map(t=>`<button class="card" data-id="${t.id}"><span class="poster" style="${poster(t.id)}">${rank?'<i>'+(t.id+1)+'</i>':''}<small>${lengthLabel(t)}</small></span><b>${t.name}</b><span>${t.country} · ${t.genre}</span></button>`).join('') || '<p>No matches. Try another title or mood.</p>';
}
const modal=$('dialog'), panel=$('#panel');
let current=7, previous='';
function show(content){
  panel.innerHTML=content;
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
}
function toggle(id){
  saved=saved.includes(id)?saved.filter(n=>n!==id):[id,...saved];
  try {localStorage.setItem('kynnira-list',JSON.stringify(saved))} catch {}
  updateSave();
}
function updateSave(){
  if($('#save')) {
    const active=saved.includes(current);
    $('#save').textContent=active?'✓  In My List':'＋  My List';
    $('#save').setAttribute('aria-pressed',active);
  }
}
function details(id){
  const t=titles[id];
  show(`<div class="detail"><div class="poster" style="${poster(id)}"></div><div><strong>${t.country} · ${t.year}</strong><h2>${t.name}</h2><p>${t.type} · ${t.genre}<br>${lengthLabel(t)}${t.episodes>1?' · '+t.duration+' min each':''}</p><p>${t.story}</p><button class="primary" id="change"></button> <button id="back">${previous?'Back':'Close'}</button></div></div>`);
  const change=$('#change');
  function label(){change.textContent=saved.includes(id)?'Remove from My List':'+ My List'}
  label();
  change.onclick=()=>{toggle(id);label()};
  $('#back').onclick=()=>previous?previous():modal.close();
  change.focus();
}
function list(){
  show('<h2>My List</h2>'+(saved.length?'<div class="cards">'+cards(saved.map(i=>titles[i]))+'</div>':'<p>Save a title from its details to find it here.</p><a class="primary" href="explore.html">Explore titles</a>'));
  previous=list;
}
function matches(t,q){
  return [t.name,t.genre,t.country,t.type,t.mood].join(' ').toLowerCase().includes(q.trim().toLowerCase());
}
function search(q=''){
  show('<h2>Search Kynnira</h2><input id="term" type="search" aria-label="Search titles" placeholder="Title, genre or country"><div class="cards" id="found"></div>');
  const term=$('#term');
  term.value=q;
  term.oninput=()=>$('#found').innerHTML=cards(titles.filter(t=>matches(t,term.value)));
  term.oninput();
  term.focus();
  previous=()=>search(term.value);
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button) return;
  if(button.matches('[data-list]')) list();
  if(button.matches('[data-search]')) search();
  if(button.matches('[data-id]')){
    if(!modal.open) previous='';
    details(+button.dataset.id);
  }
});
$('.close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal) modal.close()};
function scrollHeader(){$('header').classList.toggle('solid',scrollY>30)}
window.addEventListener('scroll',scrollHeader,{passive:true});
scrollHeader();
if($('.hero')){
  const slides=[7,0,2,3,4], art=$('.art');
  function slide(index){
    current=slides[(index+slides.length)%slides.length];
    const t=titles[current];
    art.style.cssText=current===7?'':poster(current);
    art.classList.toggle('alternate',current!==7);
    $('h1').innerHTML=current===7?'The Crimson<br>Throne':t.name;
    $('#meta').textContent=[t.year,t.type,t.genre].join('   •   ');
    $('#premise').textContent=t.story;
    $('.dots').innerHTML=slides.map((id,i)=>`<button aria-label="${titles[id].name}" aria-pressed="${id===current}" data-slide="${i}"></button>`).join('');
    updateSave();
  }
  $('.dots').onclick=e=>{if(e.target.matches('button')){slide(+e.target.dataset.slide);$('.dots [aria-pressed=true]').focus({preventScroll:true})}};
  $('.prev').onclick=()=>slide(slides.indexOf(current)-1);
  $('.next').onclick=()=>slide(slides.indexOf(current)+1);
  $('#details').onclick=()=>{previous='';details(current)};
  $('#save').onclick=()=>toggle(current);
  slide(0);
  const rail=$('#hot');
  rail.innerHTML=cards(titles,true);
  $('#advance').onclick=()=>rail.scrollTo({left:rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-3?0:rail.scrollLeft+rail.clientWidth,behavior:'smooth'});
  const pick=$('#pick'), time=$('#time');
  pick.innerHTML=titles.map(t=>`<option value="${t.id}">${t.name}</option>`).join('');
  pick.value='7';
  function plan(){
    const t=titles[pick.value], minutes=+time.value, n=Math.min(t.episodes,Math.floor(minutes/t.duration));
    $('#minutes').textContent=minutes+' min';
    $('#estimate').textContent=n?(t.episodes===1?'Full movie':n+' episode'+(n>1?'s':''))+' · '+(minutes-n*t.duration)+' min left':'You need '+(t.duration-minutes)+' more minutes.';
  }
  pick.onchange=time.oninput=plan;
  plan();
}
if($('#results')){
  let mood='All';
  const format=$('#format'), query=$('#query');
  function filter(){
    const items=titles.filter(t=>(mood==='All'||t.mood===mood)&&(!format||!format.value||format.value===t.type)&&(!query||matches(t,query.value)));
    $('#results').innerHTML=cards(query?items:items.slice().reverse().slice(0,6));
    if($('#count')) $('#count').textContent=items.length+' title'+(items.length===1?'':'s');
  }
  if(format){
    format.value=new URLSearchParams(location.search).get('type')||'';
    if(format.selectedIndex<0) format.selectedIndex=0;
    format.onchange=query.oninput=filter;
  }
  document.querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>{
    $('.tabs [aria-pressed=true]').setAttribute('aria-pressed','false');
    b.setAttribute('aria-pressed','true');
    mood=b.dataset.mood;
    filter();
  });
  filter();
}
const active=[...document.querySelectorAll('nav a')].find(a=>a.href===location.href.split('#')[0]) || (location.pathname.endsWith('index.html')?$('nav a'):null);
if(active) active.setAttribute('aria-current','page');
