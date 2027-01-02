const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const dialog = $('dialog')
const panel = $('#panel')
const cards = all('article')
const params = new URLSearchParams(location.search)
const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const matches = (card,q) => normalize(card.textContent).includes(normalize(q))
let favorites = new Set()
try { favorites = new Set(JSON.parse(localStorage.getItem('myaimil') || '[]')) } catch {}
function sync(){
  all('[data-save]').forEach(b=>{
    const active=favorites.has(b.dataset.save)
    b.setAttribute('aria-pressed',active)
    if(b.closest('dialog'))b.firstChild.textContent=active?'Retirer des favoris ':'Ajouter aux favoris '
  })
  $('#saved').classList.toggle('active',favorites.size>0)
}
sync()
function show(html){
  panel.innerHTML = html
  if(!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  $('#close').focus()
}
$('#close').onclick = ()=>dialog.close()
dialog.onclick = e=>{if(e.target===dialog)dialog.close()}
$('#menu').onclick = ()=>show('<h2>Rubriques</h2><a href="./">Accueil</a>'+$('nav').innerHTML+all('.columns div:last-child a').slice(1).map(a=>a.outerHTML).join(''))
function list(mode){
  if(!cards.length){
    location.href='explore.html?vue='+mode
    return
  }
  const searching = mode==='search'
  show((searching?'<h2>Rechercher</h2><input type="search" aria-label="Votre recherche" placeholder="Sujet, lieu ou ingrédient…">':'<h2>Mes favoris</h2>')+'<div id="results" aria-live="polite"></div>')
  function render(q){
    const results = cards.filter(c=>searching?matches(c,q):favorites.has(c.dataset.index))
    $('#results').innerHTML = results.map(c=>'<button class="result" data-open="'+c.dataset.index+'">'+c.querySelector('strong').textContent+'</button>').join('') || (searching?'Aucun résultat pour cette recherche.':'Ajoutez un article avec le signet sur son illustration.')
  }
  render('')
  if(searching){
    const field = $('#panel input')
    field.oninput = ()=>render(field.value)
    field.focus()
  }
}
$('#search').onclick = ()=>list('search')
$('#saved').onclick = ()=>list('saved')
document.addEventListener('click',e=>{
  const button = e.target.closest('button')
  if(!button)return
  const {open,save} = button.dataset
  if(save!==undefined){
    if(favorites.has(save))favorites.delete(save)
    else favorites.add(save)
    try { localStorage.setItem('myaimil',JSON.stringify([...favorites])) } catch {}
    sync()
  }
  if(open!==undefined){
    const card = cards.find(c=>c.dataset.index===open)
    show('<span class="tag">'+card.dataset.theme+'</span><h2>'+card.querySelector('strong').textContent+'</h2>'+card.querySelector('img').outerHTML+card.querySelector('div').innerHTML+'<button class="cta" data-save="'+open+'" aria-pressed="false">Dans mes favoris '+$('#saved').innerHTML+'</button>')
    sync()
  }
})
const slides = all('.slide')
if(slides.length){
  let current=0
  function move(delta){
    current=(current+delta+slides.length)%slides.length
    slides.forEach((s,i)=>s.hidden=i!==current)
    $('#counter').textContent='0'+(current+1)
    $('.controls').style.setProperty('--progress',100*(current+1)/slides.length+'%')
  }
  $('#prev').onclick=()=>move(-1)
  $('#next').onclick=()=>move(1)
}
if(cards.length){
  const tabs=all('.filters button')
  const query=$('#query')
  let selected=tabs.find(t=>t.textContent===params.get('theme')) || tabs[0]
  function filter(){
    tabs.forEach(t=>t.setAttribute('aria-pressed',t===selected))
    const visible=cards.filter(c=>(selected===tabs[0]||c.dataset.theme===selected.textContent)&&matches(c,query?.value||''))
    cards.forEach(c=>c.hidden=!visible.includes(c)||(!query && visible.indexOf(c)>=6))
    $('#empty').hidden=visible.length>0
  }
  tabs.forEach(t=>t.onclick=()=>{selected=t;filter()})
  if(query)query.oninput=filter
  filter()
  if(['saved','search'].includes(params.get('vue')))list(params.get('vue'))
  const range=$('#people')
  range.oninput=()=>{
    const n=Number(range.value)
    all('#recette output').forEach((el,i)=>el.value=n*[1,1,.5,5,3][i])
    $('#recette li span').textContent=n===2?'pamplemousse':'pamplemousses'
  }
  all('details').forEach(d=>d.ontoggle=()=>{
    if(d.open)all('details').forEach(other=>{if(d!==other)other.open=false})
  })
}
