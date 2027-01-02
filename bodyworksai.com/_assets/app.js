const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const menu = one('#menu');
const drawer = one('#drawer');
function toggleMenu(open) {
  drawer.hidden = !open;
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => toggleMenu(drawer.hidden);
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !drawer.hidden) {
    toggleMenu(false);
    menu.focus();
  }
});

const slides = all('.slide');
if (slides.length) {
  const dots = all('.dots button');
  let active = 0;
  function show(index) {
    active = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== active;
      dots[i].setAttribute('aria-pressed', String(i === active));
    });
  }
  one('.prev').onclick = () => show(active - 1);
  one('.next').onclick = () => show(active + 1);
  dots.forEach((dot, i) => dot.onclick = () => show(i));
}

if (one('#library')) {
  const params = new URLSearchParams(location.search);
  const articles = all('article[data-topic]');
  const query = one('#query');
  const savedOnly = params.get('view') === 'saved';
  const key = 'bodyworks-guides';
  let saved = new Set();
  try {
    saved = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
  } catch {
    // Browsers may disable persistent storage.
  }
  if (savedOnly) one('#listTitle').textContent = 'Saved guides';
  query.value = params.get('q') || params.get('topic') || '';
  const entries = articles.map(article => ({
    article,
    text: [...article.querySelectorAll('summary, .story b, .story p')]
      .map(node => node.textContent).join(' ').toLowerCase()
  }));
  function filter() {
    const terms = query.value.toLowerCase().trim().split(/\s+/);
    let count = 0;
    for (const {article, text} of entries) {
      const match = query.value && query.value === params.get('topic')
        ? article.dataset.topic === query.value
        : terms.every(term => text.includes(term));
      article.hidden = !match || (savedOnly && !saved.has(article.id));
      if (!article.hidden) count++;
    }
    one('#count').textContent = count
      ? count + (count === 1 ? ' guide' : ' guides') + ' · Select a title to read the steps'
      : savedOnly && !saved.size ? 'No saved guides yet. Choose All guides above to get started.'
      : 'No matches. Try a shorter search or clear the filter.';
  }
  query.oninput = filter;
  one('#clear').onclick = () => {
    query.value = '';
    filter();
    query.focus();
  };
  articles.forEach(article => {
    const button = article.querySelector('.save');
    function update() {
      const on = saved.has(article.id);
      button.setAttribute('aria-pressed', String(on));
      button.querySelector('span').textContent = on ? 'Remove from saved' : 'Save guide';
    }
    update();
    button.onclick = () => {
      if (saved.has(article.id)) saved.delete(article.id);
      else saved.add(article.id);
      try {
        localStorage.setItem(key, JSON.stringify([...saved]));
      } catch {
        button.textContent = 'Storage unavailable on this device';
        return;
      }
      update();
      if (savedOnly) filter();
    };
  });
  filter();
  function openGuide() {
    const target = articles.find(item => '#' + item.id === location.hash);
    if (!target || target.hidden) return;
    target.querySelector('details').open = true;
    target.scrollIntoView();
  }
  openGuide();
  window.addEventListener('hashchange', openGuide);

  const tabs = all('[role=tab]');
  function select(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = i !== index;
    });
  }
  select(Math.max(0, tabs.findIndex(tab => tab.textContent === params.get('topic'))));
  tabs.forEach((tab, i) => {
    tab.onclick = () => select(i);
    tab.onkeydown = event => {
      const next = {ArrowLeft:(i + tabs.length - 1) % tabs.length, ArrowRight:(i + 1) % tabs.length, Home:0, End:tabs.length - 1}[event.key];
      if (!Number.isInteger(next)) return;
      event.preventDefault();
      select(next);
      tabs[next].focus();
    };
  });

  const sliders = all('#plan input');
  function calculate() {
    sliders.forEach(input => input.previousElementSibling.value = input.value);
    const minutes = sliders[0].valueAsNumber * sliders[1].valueAsNumber;
    one('#total').textContent = minutes + ' minutes per week';
  }
  sliders.forEach(input => input.oninput = calculate);
  calculate();

  const questions = all('#faq details');
  questions.forEach(item => item.ontoggle = () => {
    if (item.open) questions.forEach(other => {
      if (other !== item) other.open = false;
    });
  });
}
