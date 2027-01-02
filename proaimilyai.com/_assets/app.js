const stories = [
  [
    "Travel",
    "A slow weekend on the Amalfi Coast",
    "riviera",
    "Leave the car behind. Two nights in Minori give you a lemon-scented walk, a stretch of beach and a very good reason to linger over breakfast.",
    "Choose a room within walking distance of the waterfront. On Friday, follow the promenade from end to end before deciding where to eat. Look back at the buildings as the lights come on along the hill.",
    "On Saturday, take the Sentiero dei Limoni toward Maiori while the steps are still cool. Leave room for the climb and carry water. Walk back or check the local ferry schedule before setting off. Save Sunday for a pastry, a swim and a final look at the coast."
  ],
  [
    "Food",
    "Oranges, mint and the first coffee of the day",
    "breakfast",
    "The best part of a winter breakfast is sometimes the five minutes spent cutting an orange. A pinch of salt makes the juice taste even sweeter.",
    "For two plates, trim the ends off three oranges. Stand each one on a flat end and slice the peel away in strips. Cut across the fruit into thin wheels over a board with a lip.",
    "Overlap the wheels on a platter. Spoon the collected juice over them with a teaspoon of olive oil, six torn mint leaves and a little flaky salt. Let the fruit stand while the coffee brews."
  ],
  [
    "Outdoors",
    "The pleasure of taking the long way home",
    "hills",
    "An extra turn through a garden or a lane behind the station can change the pace of an ordinary evening. Here’s how to find a better route.",
    "Draw a line between two familiar points on a paper map. Pick one public path just outside that line, ideally beside water or under trees. Start with a ten-minute detour in daylight.",
    "On your second walk, leave the map in your pocket. Notice the point where traffic fades and the first place you want to stop. Those two landmarks make a useful beginning and end for a short loop."
  ],
  [
    "Home",
    "A table for two on a very small balcony",
    "lunch",
    "A folding table, two mismatched chairs and a cloth cut to fit can turn a narrow ledge of outdoor space into a place for dinner.",
    "Mark the open door’s swing with a strip of paper. Set both chairs outside that arc. Use a tray on your lap to work out how much surface you actually need for two plates.",
    "Choose a table that folds flat against an inside wall. Keep the serving dishes inside, clip down the cloth and bring out one course at a time."
  ],
  [
    "Travel",
    "After the last boat leaves the harbor",
    "evening",
    "There is a quiet interval between the afternoon ferries and the dinner crowd. Spend it on a bench facing the water.",
    "Choose an evening when you are already staying in town. Find a seat away from the ticket queue with a clear view of the opposite shore. Pack a small notebook.",
    "Draw the outline of the headland in one continuous line. Return twenty minutes later and add the lights. A few dots can tell you more about the shape of the village than a photograph at noon."
  ],
  [
    "Culture",
    "A pocket sketchbook for people who rarely draw",
    "walk",
    "Start with a roofline, a shadow and the space between two trees. Three small studies are enough to fill a page.",
    "Fold a sheet of paper into quarters. In the first rectangle draw only the skyline. In the next, shade the largest shadow you can see using the side of your pencil.",
    "In the third space, draw the patch of sky between two branches. Use the last square for the date, the place and a sentence about what you heard."
  ],
  [
    "Food",
    "A tomato lunch made for the end of the loaf",
    "lunch",
    "Yesterday’s bread has just the right texture for soaking up tomato juice, vinegar and a generous spoonful of olive oil.",
    "Cut two large tomatoes into wedges and salt them in a bowl. Tear the end of a loaf into thumb-sized pieces. Toast in a dry pan until the edges color.",
    "After ten minutes lift out the tomatoes. Whisk a splash of wine vinegar and two spoonfuls of oil into their juice. Toss with the bread first, then return the tomatoes and add basil."
  ],
  [
    "Living",
    "An hour without a schedule",
    "evening",
    "An empty square on the calendar is surprisingly easy to fill. Give one hour a loose beginning and a definite end.",
    "Choose a break between two existing commitments. Set one alarm for the end and leave your phone out of reach. Make a drink you can carry to the window.",
    "If you reach for a task, write it on a piece of paper for later. When the alarm rings, keep just one detail from the hour in mind. Mine was the sound of cutlery in the apartment below."
  ],
  [
    "Home",
    "Move your reading chair with the light",
    "breakfast",
    "A chair that worked in July can feel stranded by January. Follow the daylight across the floor before moving a single shelf.",
    "At your usual reading time, open a book in three different seats. Look for a spot where your hand casts a soft shadow off the edge of the page.",
    "Try that position for a week. Bring a small stool for a mug and turn a lamp toward the page at dusk. Leave the shelves where they are until you know you like the view."
  ],
  [
    "Outdoors",
    "A picnic at the edge of town",
    "hills",
    "Pick a patch of open sky close enough to walk to with one bag. The shorter the list, the easier it is to go again next week.",
    "Find a public green with a bench and a route back before dark. Pack a cloth, a flask, apples, bread and something sharp to eat with it, like pickled onions.",
    "Spread the cloth on the bench and use the bag as a backrest. On the way home, note the nearest drinking fountain and take every scrap of packaging with you."
  ]
];
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const params = new URLSearchParams(location.search);
const menu = $('#menu');
menu.onclick = () => menu.setAttribute('aria-expanded', $('#links').classList.toggle('open'));
function closeMenu() {
  $('#links').classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}
$('#links').onclick = closeMenu;
const input = $('form input');
const results = $('#results');
const matches = (i, q) => q.toLowerCase().trim().split(/\s+/).every(word =>
  stories[i].join(' ').toLowerCase().includes(word));
function suggest() {
  closeMenu();
  results.replaceChildren();
  results.hidden = !input.value.trim();
  if (results.hidden) return;
  stories.forEach((item, i) => {
    if (!matches(i,input.value)) return;
    const a = document.createElement('a');
    a.textContent = item[1];
    a.href = 'explore.html#story-' + i;
    results.append(a);
  });
  if (!results.childElementCount) results.append(Object.assign(document.createElement('p'),{textContent:'No matches. Try “coast” or “coffee”.'}));
}
input.oninput = input.onfocus = suggest;
document.addEventListener('click', event => {
  if (!event.target.closest('form')) results.hidden = true;
  if (!event.target.closest('header')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeMenu();
    results.hidden = true;
  }
});
$('form').onfocusout = e => { if (!e.currentTarget.contains(e.relatedTarget)) results.hidden = true; };
let saved = new Set();
try {saved = new Set(JSON.parse(localStorage.getItem('aimily.saved') || '[]'));} catch {}
const query = params.get('q') || '';
const topic = params.get('topic');
const onlySaved = params.has('saved');
function update() {
  $('.saved b').textContent = saved.size;
  all('.save').forEach(button => button.setAttribute('aria-pressed', saved.has(+button.dataset.save)));
  if (!$('#collection')) return;
  $('#collection').textContent = onlySaved ? 'Saved stories' : topic || (query ? 'Results for “'+query+'”' : 'Explore the journal');
  all('article').forEach((article,i) => {
    article.hidden = (onlySaved && !saved.has(i)) || (topic && topic !== article.dataset.category) || !matches(i,query);
  });
  $('#empty').hidden = !!$('article:not([hidden])');
}
all('.save').forEach(button => button.onclick = () => {
  const id = +button.dataset.save;
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  try {localStorage.setItem('aimily.saved',JSON.stringify([...saved]));} catch {}
  update();
});
input.value = query;
all('.filters a').forEach(a => {if (a.search === location.search) a.setAttribute('aria-current','page');});
update();
if ($('.hero')) {
  const slides = all('.slide'), dots = all('.dots button');
  let current = 0;
  function show(n) {
    current = (n + slides.length) % slides.length;
    slides.forEach((slide,i) => {
      slide.hidden = i !== current;
      dots[i].setAttribute('aria-pressed', i === current);
    });
  }
  $('.prev').onclick = () => show(current-1);
  $('.next').onclick = () => show(current+1);
  dots.forEach((dot,i) => dot.onclick = () => show(i));
  const people = $('#people'), cost = $('#cost');
  function estimate() {
    $('output').textContent = people.value && cost.value && people.validity.valid && cost.validity.valid
      ? 'Estimated total · ' + (people.valueAsNumber * cost.valueAsNumber).toLocaleString('en-US',{style:'currency',currency:'USD'})
      : 'Enter 1–30 people and $0–10,000 per person.';
  }
  cost.step = '0.01';
  people.oninput = cost.oninput = estimate;
  const plans = [
    ['walk','A walk before sunset','Allow an hour for a neighborhood loop and a stop for coffee.',6],
    ['lunch','Lunch under the trees','Pack bread, ripe tomatoes and fruit. Budget for groceries and a cold drink.',14],
    ['riviera','A day by the water','Include the return fare, a waterfront lunch and a little extra for gelato.',48]
  ];
  const tabs = all('[role=tab]');
  function select(index) {
    const [image,title,body,amount] = plans[index];
    tabs.forEach((tab,i) => {
      tab.setAttribute('aria-selected',i === index);
      tab.tabIndex = i === index ? 0 : -1;
    });
    $('#plan').setAttribute('aria-labelledby',tabs[index].id);
    $('.tool img').src = './_assets/'+image+'.svg';
    $('#plan h3').textContent = title;
    $('#plan p').textContent = body;
    cost.value = amount;
    estimate();
  }
  tabs.forEach((tab,i) => {
    tab.onclick = () => select(i);
    tab.onkeydown = e => {
      const n = {ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];
      if (n === undefined) return;
      e.preventDefault();
      select(n);
      tabs[n].focus();
    };
  });
  select(0);
}
