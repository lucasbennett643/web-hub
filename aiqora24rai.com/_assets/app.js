const recipes = [
  [
    "kom",
    "Kikkererwten met avocado en radijs",
    15,
    "Lunch vegetarisch nieuw",
    "1 avocado, 240 g kikkererwten, 6 radijsjes, 1 gele paprika, 80 g sla, 1 citroen",
    "Spoel de kikkererwten en laat uitlekken. Snijd de radijs in plakjes en de paprika in reepjes. Verdeel met de sla over twee kommen. Leg er een halve avocado op en knijp de citroen erboven uit."
  ],
  [
    "pasta",
    "Farfalle met pesto en tomaat",
    20,
    "Avondeten vegetarisch nieuw",
    "180 g farfalle, 200 g cherrytomaten, 3 el groene pesto, 30 g rucola",
    "Kook de farfalle beetgaar volgens de verpakking. Halveer de tomaten en bak ze vier minuten in olijfolie. Bewaar een kopje kookwater. Meng de uitgelekte pasta van het vuur met pesto en een scheut kookwater. Schep de tomaten en rucola erdoor."
  ],
  [
    "zalm",
    "Gebakken zalm met groene asperges",
    25,
    "Avondeten nieuw",
    "2 zalmfilets, 250 g groene asperges, 300 g voorgekookte krieltjes, 1 citroen",
    "Halveer de krieltjes en bak ze tien minuten in olie. Snijd de houtige uiteinden van de asperges en bak de stengels zes minuten mee. Bak intussen de zalm in een tweede pan vijf minuten op de huid. Keer en bak tot de vis gaar is. Serveer met citroen."
  ],
  [
    "pancakes",
    "Luchtige pancakes met ahornsiroop",
    20,
    "Ontbijt bakken vegetarisch",
    "150 g zelfrijzend bakmeel, 1 ei, 180 ml melk, 2 el ahornsiroop",
    "Klop het ei los met de melk. Spatel het bakmeel er kort door. Smelt wat boter in een koekenpan en maak kleine rondjes beslag. Draai om zodra er belletjes verschijnen en bak de andere kant goudbruin. Stapel op en schenk de siroop erover."
  ],
  [
    "pizza",
    "Pizza met rozemarijn en mozzarella",
    30,
    "Avondeten bakken vegetarisch",
    "1 rol pizzadeeg, 100 ml passata, 125 g mozzarella, 2 takjes rozemarijn",
    "Verwarm de oven voor op 220 °C. Rol het deeg uit op bakpapier en strijk de passata er dun over. Scheur de uitgelekte mozzarella in stukjes. Verdeel met de fijngehakte rozemarijn over de pizza. Bak in 15 tot 20 minuten goudbruin."
  ],
  [
    "brownie",
    "Warme brownie met karamel",
    35,
    "Bakken zoet vegetarisch",
    "60 g pure chocolade, 40 g boter, 1 ei, 35 g suiker, 20 g bloem, 2 bolletjes vanille-ijs, 2 el karamelsaus",
    "Verwarm de oven voor op 180 °C. Smelt boter en chocolade samen en laat iets afkoelen. Klop ei en suiker schuimig. Spatel de chocolade en daarna de bloem erdoor. Verdeel over twee ingevette ovenschaaltjes. Bak 20 minuten en serveer warm met ijs en karamel."
  ],
  [
    "quinoa",
    "Quinoa met geroosterde tomaatjes",
    30,
    "Lunch avondeten vegetarisch",
    "140 g quinoa, 200 g tomaatjes, 200 g groene asperges, 2 el pompoenpitten",
    "Rooster de tomaatjes en asperges met olijfolie 18 minuten op 200 °C. Spoel de quinoa en kook volgens de verpakking. Laat afgedekt vijf minuten rusten. Maak los met een vork en schep de groenten en pitten erover."
  ],
  [
    "toast",
    "Toast met spinazie en ei",
    10,
    "Ontbijt lunch vegetarisch",
    "2 dikke sneden brood, 2 eieren, 100 g spinazie",
    "Rooster het brood. Laat de spinazie in een hete pan met wat olie slinken en verdeel over de toast. Bak twee spiegeleieren in dezelfde pan en leg ze op de spinazie. Maal er zwarte peper over."
  ],
  [
    "kip",
    "Citroenkip met knapperige sla",
    25,
    "Avondeten",
    "300 g kipfilet, 1 citroen, 1 teen knoflook, 120 g gemengde sla, 2 el yoghurt",
    "Roer geraspte knoflook en een lepel citroensap door de yoghurt. Snijd de kip in dunne repen, kruid met peper en zout en bak in olie tot ze helemaal gaar zijn. Blus af met de rest van het citroensap. Serveer met sla en yoghurtsaus."
  ],
  [
    "brood",
    "Kleine volkorenbroden met pitten",
    140,
    "Ontbijt bakken vegetarisch",
    "250 g volkorenmeel, 4 g droge gist, 170 ml lauw water, 4 g zout, 30 g zonnebloempitten",
    "Kneed meel, gist, water en zout tien minuten. Laat afgedekt een uur rijzen. Vorm twee bolletjes, maak de bovenkant vochtig en druk in de pitten. Laat nog een halfuur rijzen. Bak in circa 25 minuten op 210 °C."
  ]
];
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const menu = $('#menu'), links = $('#links'), dialog = $('dialog'), inside = $('#inside');
function toggleMenu(show) {
  links.classList.toggle('open', show);
  menu.setAttribute('aria-expanded', show);
}
menu.onclick = () => toggleMenu(!links.classList.contains('open'));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') toggleMenu(false);
});
const saved = new Set();
try {
  JSON.parse(localStorage.getItem('aiqora') || '[]').forEach(id => saved.add(id));
} catch {}
const heart = $('#saved').innerHTML;
const photo = id => '<img alt="" src="./_assets/'+id+'.svg">';
const favorite = (id,name) => '<button class="heart" data-save="'+id+'" aria-label="Bewaar '+name+'" aria-pressed="'+saved.has(id)+'">'+heart+'</button>';
function card([id,name,time]) {
  return '<article><button data-open="'+id+'">'+photo(id)+'<span>'+time+' min</span><strong>'+name+'</strong></button>'+favorite(id,name)+'</article>';
}
const findRecipe = id => recipes.find(r => r[0] === id);
function modal(html) {
  inside.innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('.close').focus();
}
function showRecipe([id,name,time,,ingredients,steps]) {
  modal(photo(id)+'<div class="line"><small>'+time+' min · 2 personen</small>'+favorite(id,name)+'</div><h2>'+name+'</h2><h3>Ingrediënten</h3><ul><li>'+ingredients.split(', ').join('</li><li>')+'</li></ul><h3>Bereiding</h3><p>'+steps+'</p>');
}
function showSaved() {
  const items = recipes.filter(r => saved.has(r[0]));
  modal('<h2>Bewaarde recepten</h2><div id="book">'+(items.map(card).join('') || '<p>Tik op het hartje bij een recept om het hier te bewaren.</p><a class="pill" href="explore.html">Alle recepten</a>')+'</div>');
}
$('#saved').onclick = showSaved;
$('#random').onclick = () => showRecipe(recipes[Math.floor(Math.random()*recipes.length)]);
$('.close').onclick = () => dialog.close();
dialog.onclick = e => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  }
};
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleMenu(false);
  const b = e.target.closest('button');
  if (!b) return;
  const {open, save} = b.dataset;
  if (open) showRecipe(findRecipe(open));
  if (save) {
    if (saved.has(save)) saved.delete(save);
    else saved.add(save);
    try { localStorage.setItem('aiqora',JSON.stringify([...saved])); } catch {}
    all('[data-save]').filter(el => el.dataset.save === save).forEach(el => el.setAttribute('aria-pressed',saved.has(save)));
    if ($('#book')) showSaved();
  }
});
if ($('#zoek')) {
  const input = $('input'), results = $('#results'), choices = $('#choices');
  const explore = !!$('.explore');
  function pantry(show) {
    choices.hidden = !show;
    $('#pantry').setAttribute('aria-expanded',show);
  }
  function filter(scroll=false) {
    const query = input.value.trim().toLowerCase();
    const words = query.split(/[ ,]+/);
    const matches = recipes.filter(([,name,time,tags,ingredients]) => {
      const text = (name+' '+tags+' '+ingredients+(time<=20?' snel klaar':'')).toLowerCase();
      return words.every(w => w==='ei' ? /\bei(eren)?\b/.test(text) : text.includes(w));
    });
    pantry(false);
    all('[data-q]').forEach(b => b.setAttribute('aria-pressed',b.dataset.q.toLowerCase()===query));
    results.hidden = !query && !explore && !scroll;
    $('#results h2').textContent = matches.length ? matches.length+(matches.length===1?' recept':' recepten') : 'Geen recepten gevonden';
    $('#results .grid').innerHTML = matches.map(card).join('') || '<p>Probeer een ander ingrediënt of bekijk alle recepten.</p>';
    if(scroll) results.scrollIntoView();
  }
  input.oninput = () => filter();
  $('#zoek').onsubmit = e => { e.preventDefault(); filter(true); };
  $('#pantry').onclick = () => pantry(choices.hidden);
  document.addEventListener('click',e => { if (!$('#zoek').contains(e.target)) pantry(false); });
  $('#zoek').onkeydown = e => { if(e.key==='Escape') pantry(false); };
  all('[data-q],#reset').forEach(b => b.onclick = () => {
    input.value = b.dataset.q || '';
    filter(true);
  });
  input.value = new URLSearchParams(location.search).get('q') || '';
  filter();
  if (location.hash === '#zoek') input.focus();
}
  // Keep the search shortcut usable when already on the recipe page.
if ($('.explore')) {
  $('.tools a[href$="#zoek"]').onclick = () => $('input').focus();
}
if ($('#weekmenu')) {
  const tabs = all('[role=tab]');
  function select(tab) {
    tabs.forEach(b => {
      b.setAttribute('aria-selected',b===tab);
      b.tabIndex = b===tab ? 0 : -1;
    });
    $('#panel').setAttribute('aria-label',tab.textContent);
    $('#panel').innerHTML = tab.dataset.list.split(' ').map(findRecipe).map(card).join('');
  }
  tabs.forEach((b,i) => {
    b.onclick = () => select(b);
    b.onkeydown = e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const next = tabs[(i+(e.key==='ArrowLeft'?2:1))%3];
      next.focus();
      select(next);
    };
  });
  select(tabs[0]);
  const [less,more] = all('.counter button');
  let n = 2;
  function count(step) {
    n += step;
    less.disabled = n===1;
    more.disabled = n===20;
    $('.counter b').textContent = n+(n===1?' persoon':' personen');
    $('output').textContent = (90*n)+' g farfalle · '+(100*n)+' g tomaten · '+(1.5*n).toLocaleString('nl-NL')+' el pesto · '+(15*n)+' g rucola';
  }
  less.onclick = () => count(-1);
  more.onclick = () => count(1);
  count(0);
  all('details').forEach(d => d.ontoggle = () => {
    if(d.open) all('details').forEach(other => { if(other!==d) other.open=false; });
  });
}
