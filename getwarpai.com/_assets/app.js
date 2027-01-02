const $ = selector => document.querySelector(selector);
const menu = $('#menu');
const closeLists = except => document.querySelectorAll('nav details').forEach(item => {
  if (item !== except) item.open = false;
});
function closeNav() {
  menu.setAttribute('aria-expanded', 'false');
  closeLists();
}
menu.onclick = () => menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => {
  if (!event.target.closest('header') || event.target.closest('a')) closeNav();
  else closeLists(event.target.closest('details'));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    const open = $('nav details[open] summary');
    if (open) open.focus();
    else if (menu.getAttribute('aria-expanded') === 'true') menu.focus();
    closeNav();
  }
});
$('.notice button').onclick = () => $('.notice').remove();

if ($('#grid')) {
  const tiles = Array.from({length:224}, () => {
    const holder = document.createElement('div');
    $('#grid').append(holder);
    return holder.appendChild(document.createElement('i'));
  });
  const narrow = matchMedia('(max-width:760px)');
  let tick = 0;
  let timer;
  function paint() {
    const cols = narrow.matches ? 14 : 28;
    let active = 0, shipped = 0;
    tiles.forEach((tile, index) => {
      const x = index % cols, y = Math.floor(index / cols);
      const wave = 0.47 + 0.23 * Math.sin(x * 8 / cols - tick * 0.22) + 0.09 * Math.cos(x * 16 / cols + tick * 0.13);
      const distance = Math.abs((y + 0.5) * cols / tiles.length - wave);
      const phase = (index * 37 + tick * 3) % 29;
      const state = distance < 0.11 && phase < 24 ? 'working'
        : distance < 0.23 && phase < 20 ? 'waiting'
        : phase < 5 ? 'shipped' : '';
      tile.className = state;
      active += Number(state === 'working');
      shipped += Number(state === 'shipped');
    });
    $('#count').textContent = '224 tasks · ' + active + ' active · ' + shipped + ' shipped';
    $('#state').textContent = 224 / cols + ' × ' + cols + (timer ? ' · live demo' : ' · paused');
  }
  function play(run) {
    clearInterval(timer);
    timer = run ? setInterval(() => { tick++; paint(); }, 1200) : null;
    $('#pause').textContent = run ? 'Ⅱ' : '▶';
    $('#pause').setAttribute('aria-label', run ? 'Pause simulation' : 'Start simulation');
    paint();
  }
  play(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  narrow.addEventListener('change', paint);
  $('#pause').onclick = () => play(!timer);
  document.querySelectorAll('a[href="./#factory"],a[href="#factory"]').forEach(a => a.onclick = () => play(true));

  const copy = [
    'Reproduce the issue on a clean branch. Record the failing input and agree on the smallest change that would resolve it.',
    'Apply the patch on an isolated branch. Run the original failing case and the related test suite before requesting review.',
    'Give the reviewer a focused diff and test results. Merge only after approval, or return the patch with a specific change request.'
  ];
  const tabs = [...document.querySelectorAll('[role=tab]')];
  function select(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', index === i);
      tab.tabIndex = index === i ? 0 : -1;
    });
    $('#stage').setAttribute('aria-labelledby', tabs[index].id);
    $('#stage img').src = './_assets/flow' + index + '.svg';
    $('#stage p').textContent = copy[index];
  }
  tabs.forEach((tab,i) => {
    tab.onclick = () => select(i);
    tab.onkeydown = event => {
      const next = {ArrowRight:(i+1)%3, ArrowLeft:(i+2)%3, Home:0, End:2}[event.key];
      if (typeof next === 'number') {
        event.preventDefault();
        tabs[next].focus();
        select(next);
      }
    };
  });
  select(0);
  function estimate() {
    const [people,hours,minutes] = [...document.querySelectorAll('.calc input')].map(input => {
      input.previousElementSibling.value = input.value;
      return Number(input.value);
    });
    $('#total').textContent = Math.floor(people * hours * 60 / minutes).toLocaleString('en-US');
  }
  $('.calc').oninput = estimate;
  estimate();
}

if ($('#search')) {
  const plans = [
    ['Regression test','Testing · pytest','Capture the failing input as a fixture','Confirm the test fails on the previous revision','Run the fixed case and attach the suite results'],
    ['Dependency update','Maintenance · npm','Read the release notes for breaking changes','Update one package and regenerate the lockfile','Run a clean install and compare build output'],
    ['Broken link repair','Documentation · Markdown','Collect failing links and their source pages','Check each destination for a permanent replacement','Run the link checker and verify anchors'],
    ['Keyboard navigation audit','Accessibility · UI','List controls in expected tab order','Check focus visibility and dialog dismissal','Record a keyboard-only pass through the updated flow'],
    ['Slow query review','Performance · PostgreSQL','Select a representative query and record its baseline','Compare query plans with a candidate index in staging','Report latency and storage changes for review'],
    ['Release notes','Release · GitHub','Collect merged changes since the last tag','Group user-facing fixes and migration steps','Check every issue reference against the final release branch'],
    ['Container smoke test','Delivery · Docker','Build the release image from a clean checkout','Start it with sample settings and check readiness','Record startup time and verify graceful shutdown'],
    ['Flaky test isolation','Testing · GitLab','Identify the first intermittent failure in pipeline history','Run the case alone and in shuffled suite order','Document the failing seed and verify the fix across repeated runs'],
    ['Issue triage','Planning · Linear','Check for duplicate reports and link related tickets','Write a minimal reproduction with expected behavior','Assign an owner and document acceptance criteria'],
    ['Preview comparison','Release · Vercel','List routes affected by the change','Compare the candidate and baseline at two screen widths','Attach differences and request design sign-off']
  ];
  function filter() {
    const query = $('#search').value.toLowerCase().trim();
    const matches = plans.filter(plan => plan.join(' ').toLowerCase().includes(query));
    $('#results').textContent = matches.length ? matches.length + ' of 10 blueprints' : 'No matches. Try a tool name or clear the search.';
    $('#library').replaceChildren();
    matches.forEach(([title,category,...steps]) => {
      const card = document.createElement('details');
      card.innerHTML = '<summary><small>' + category + '</small>' + title + '</summary><ol>' +
        steps.map(step => '<li>' + step + '</li>').join('') + '</ol><button class="btn">Copy checklist</button>';
      const button = card.querySelector('button');
      button.onclick = async () => {
        try {
          await navigator.clipboard.writeText([title,...steps.map(step => '- [ ] ' + step)].join('\n'));
          button.textContent = 'Copied ✓';
          setTimeout(() => button.textContent = 'Copy checklist', 1800);
        } catch {
          const range = document.createRange();
          range.selectNodeContents(card.querySelector('ol'));
          window.getSelection().removeAllRanges();
          window.getSelection().addRange(range);
          button.textContent = 'Use system copy';
        }
      };
      $('#library').append(card);
    });
  }
  $('#search').oninput = filter;
  filter();
}
