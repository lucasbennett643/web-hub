const $ = selector => document.querySelector(selector);
const stories = [...$('#library').content.children];
const query = new URLSearchParams(location.search);
const menu = $('#menu');
menu.onclick = () => {
  const open = $('#nav').classList.toggle('open');
  menu.setAttribute('aria-expanded', open);
};
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#nav').classList.contains('open')) menu.click();
});
let saved = new Set();
try {
  saved = new Set(JSON.parse(localStorage.getItem('firax.saved') || '[]'));
} catch {}
const countSaved = () => $('.saved small').textContent = saved.size;
countSaved();

function fill(button, id) {
  const story = stories[id];
  button.dataset.id = id;
  button.querySelector('img').src = './_assets/story-' + id + '.svg';
  button.querySelector('b').textContent = story.dataset.topic;
  button.querySelector('strong').textContent = story.firstElementChild.textContent;
}
const groups = [[0,1,2],[3,4,5],[8,7,11]];
const tabs = [...document.querySelectorAll('[data-tab]')];
function select(index) {
  tabs.forEach((tab,i) => tab.setAttribute('aria-pressed', i === index));
  document.querySelectorAll('#picks button').forEach((btn,i) => fill(btn,groups[index][i]));
}
tabs.forEach((tab,i) => {
  tab.onclick = () => {
    if (!$('#picks')) location.href = 'index.html?tab=' + i;
    else {
      select(i);
      window.scrollTo(0,0);
    }
  };
});
if ($('#picks')) select(['1','2'].includes(query.get('tab')) ? Number(query.get('tab')) : 0);

const search = $('#search');
const filters = [...document.querySelectorAll('.filters button')];
let topic = query.has('saved') ? 'Saved' : query.get('topic');
if (!filters.some(button => button.textContent === topic)) topic = 'All';
function filter() {
  if (!search) return;
  const term = search.value.trim().toLowerCase();
  let total = 0;
  filters.forEach(btn => btn.setAttribute('aria-pressed',btn.textContent === topic));
  document.querySelectorAll('#results button').forEach((btn,i) => {
    const item = stories[i];
    const match = topic === 'All' || topic === item.dataset.topic || (topic === 'Saved' && saved.has(i));
    btn.hidden = !match || !(item.dataset.topic+' '+[...item.children].map(node => node.textContent).join(' ')).toLowerCase().includes(term);
    if (!btn.hidden) total++;
  });
  $('#count').textContent = total ? total + (total === 1 ? ' story' : ' stories') :
    topic === 'Saved' && !saved.size ? 'Open any story and choose Save story to add it here.' : 'No matches. Try a shorter search or choose All.';
}
if (search) {
  search.oninput = filter;
  filters.forEach(btn => btn.onclick = () => {
    topic = btn.textContent;
    filter();
  });
  filter();
  if (location.hash === '#search') search.focus();
}
const dialog = $('dialog');
let active;
function updateSave() {
  $('#save').textContent = saved.has(active) ? 'Remove from saved' : 'Save story';
  countSaved();
}
document.querySelectorAll('.story').forEach(btn => btn.onclick = () => {
  active = Number(btn.dataset.id);
  const article = stories[active].cloneNode(true);
  article.firstElementChild.id = 'headline';
  article.prepend(btn.querySelector('img').cloneNode());
  $('dialog article').replaceWith(article);
  updateSave();
  dialog.showModal();
  dialog.scrollTop = 0;
});
$('#close').onclick = () => dialog.close();
$('#save').onclick = () => {
  if (saved.has(active)) saved.delete(active);
  else saved.add(active);
  try { localStorage.setItem('firax.saved',JSON.stringify([...saved])); } catch {}
  updateSave();
  filter();
};
const form = $('.plan form');
if (form) {
  const usd = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
  form.onsubmit = e => e.preventDefault();
  form.oninput = () => {
    const [people,nights,room,food] = [...form.elements].map(input => input.valueAsNumber);
    $('output').textContent = form.checkValidity() ?
      usd.format(room*nights/people + food*(nights+1)) + ' per person' : 'Check the highlighted values';
  };
  form.oninput();
}
document.querySelectorAll('details').forEach(row => row.ontoggle = () => {
  if (row.open) document.querySelectorAll('details[open]').forEach(other => {
    if (other !== row) other.open = false;
  });
});
