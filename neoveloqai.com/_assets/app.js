const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = one('dialog');
one('#menu').onclick = () => menu.showModal();
menu.onclick = event => {
  if (event.target.closest('a,button') || event.clientX > menu.getBoundingClientRect().right) menu.close();
};

const slides = all('.slide');
if (slides.length) {
  let index = 0;
  all('.controls button').forEach((button, i) => {
    button.onclick = () => {
      index = (index + (i ? 1 : -1) + slides.length) % slides.length;
      slides.forEach((slide, n) => slide.hidden = n !== index);
      one('.controls span').textContent = '0' + (index + 1) + ' / 03';
    };
  });

  const tabs = all('[role=tab]');
  const plans = [
    ['Clear a favorite corner', 'Rearrange a chair and try two lamp positions', 'Read in the new light'],
    ['Pick a quiet route and pack water', 'Walk a loop with a stop for a sketch', 'Cool down and mark a spot to revisit'],
    ['Gather bread, tomatoes and herbs', 'Toast the bread and assemble a salad', 'Eat together and clear the table']
  ];
  function plan(active) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', i === active);
      tab.tabIndex = i === active ? 0 : -1;
    });
    one('#plan').setAttribute('aria-labelledby', tabs[active].id);
    const minutes = Number(one('select').value);
    one('#steps').innerHTML = plans[active].map((step, i) =>
      '<div><b>' + minutes * [1,3,2][i] / 6 + ' min</b>' + step + '</div>').join('');
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => plan(i);
    tab.onkeydown = event => {
      const next = {ArrowLeft:(i+2)%3, ArrowRight:(i+1)%3, Home:0, End:2}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      plan(next);
      tabs[next].focus();
    };
  });
  one('select').onchange = () => plan(tabs.indexOf(one('[aria-selected=true]')));
  plan(0);
  all('details').forEach(item => item.ontoggle = () => {
    if (item.open) all('details[open]').forEach(other => {
      if (other !== item) other.open = false;
    });
  });
}

const library = one('#library');
if (library) {
  const input = one('input');
  const stories = all('.results article');
  const titles = stories.map(item => item.querySelector('h2'));
  const texts = stories.map(item => item.textContent.toLowerCase());
  let saved = new Set();
  try { saved = new Set(JSON.parse(localStorage.getItem('reading') || '[]')); } catch {}
  const label = item => {
    item.querySelector('button').textContent = saved.has(item.id) ? 'Remove from list' : 'Save to reading list';
  };
  stories.forEach(item => {
    item.querySelector('button').onclick = () => {
      if (saved.has(item.id)) saved.delete(item.id);
      else saved.add(item.id);
      label(item);
      try { localStorage.setItem('reading', JSON.stringify([...saved])); }
      catch { item.querySelector('button').textContent += ' (this session only)'; }
    };
  });
  function render() {
    const key = location.hash.slice(1) || 'all';
    const current = stories.find(item => item.id === key);
    library.hidden = Boolean(current);
    const filter = ['all','search'].includes(key) ? 'all' : key;
    all('.filters a').forEach(link => {
      if (link.hash === '#' + filter) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    });
    let count = 0;
    stories.forEach((item, i) => {
      const detail = item === current;
      const match = filter === 'all' || filter === item.dataset.topic || (filter === 'saved' && saved.has(item.id));
      item.hidden = current ? !detail : !(match && texts[i].includes(input.value.trim().toLowerCase()));
      item.classList.toggle('detail', detail);
      item.querySelector('div').hidden = !detail;
      if (detail) {
        const heading = document.createElement('h1');
        heading.innerHTML = titles[i].firstChild.innerHTML;
        titles[i].replaceWith(heading);
        label(item);
      } else item.querySelector('h1')?.replaceWith(titles[i]);
      if (!item.hidden) count++;
    });
    one('[role=status]').textContent = count ? count + (count === 1 ? ' story' : ' stories') :
      filter === 'saved' && !saved.size ? 'Your list is empty. Open a story under All to save it.' : 'No matches. Try another word or section.';
  }
  function navigate() {
    input.value = '';
    render();
    window.scrollTo(0,0);
    if (location.hash === '#search') input.focus();
  }
  input.oninput = render;
  window.addEventListener('hashchange', navigate);
  navigate();
}
