const stories = [
  [
    "Culture",
    "bunch",
    "A tight pack of road racers leaning into a turn",
    "Inside the peloton: The quiet language of riding together",
    "A flick of the elbow, a flat palm, a glance over the shoulder. How a hundred riders find a rhythm without saying a word.",
    "Watch the third rider through a bend. Their eyes are already past the exit, their hands still on the drops. The person ahead has barely moved a shoulder and the line is starting to curve. From the roadside the group looks like one animal. Up close it’s a long conversation.",
    "On a Sunday club run, that conversation starts at the café. Ask which calls the group uses and where it regroups. A finger pointing down can pick out a hole. A hand behind the back can signal a parked car. A voice carries the warning to people who missed the gesture.",
    "The most generous signal is often the least visible. At the top of a climb, the front riders hold a steady pace until the last wheel has crested. For a few seconds everyone gets to breathe."
  ],
  [
    "Routes",
    "woods",
    "A bicycle on a green woodland track",
    "The case for taking the forest road home",
    "A small detour can give the working day a much better ending.",
    "Pick a patch of green between work and home. Look for a public cycling path with two exits onto streets you already know. Ride it in daylight on a free afternoon before making it part of the commute.",
    "Our favorite test is to stop halfway and listen. When the tire noise fades, can you still hear traffic? Mark that spot on your map. It makes a fine place to change out of work mode."
  ],
  [
    "Food",
    "coffee",
    "A barista pouring a rosette in a cup",
    "Why the best club rides always stop for coffee",
    "A good halfway stop has room for everyone at the table.",
    "A great ride café needs three things before the first espresso even hits the cup. Space to lock the bikes, a counter that can handle six orders and a corner where the last arrival can pull up a chair.",
    "Try putting the stop a little past halfway. The early chatter about pace gives way to stories about the road, and the short leg home gives a new rider a chance to lead."
  ],
  [
    "Gear",
    "steel",
    "Blue road bicycle against a brick wall",
    "Steel frames are finding a second life on city streets",
    "A patient approach to choosing a used road bike for everyday errands.",
    "Start with the trips you actually take. If the bike will carry groceries in winter, room for fenders and a place to bolt on a rack matter more than the name on the down tube.",
    "Ask a shop to check the frame, fork and brakes before committing. Then price the ordinary pieces together. Tires, cables and a chain can change the math on a bargain."
  ],
  [
    "Travel",
    "travel",
    "Traveler pulling a bag across a station",
    "A train out, a bike back: How to plan a one-way weekend",
    "Give the timetable the first word and the road the last.",
    "Take the train at the beginning of the trip. That way a long lunch or a stubborn headwind costs you daylight instead of a connection. Check the operator’s bicycle rules for the exact departure you want.",
    "Draw the return route through two intermediate stations. Save the map offline and note the last service from each. You can shorten the day without having to invent a new route on the platform."
  ],
  [
    "Field notes",
    "light",
    "Low sunlight behind a bicycle wheel",
    "The first hour of daylight belongs to the slow riders",
    "A notebook from the quiet end of the morning.",
    "At six the bakery door is propped open with a bag of flour. A delivery van is the only thing parked on the square. By the time the lights change, the smell of warm butter has followed us across the street.",
    "We ride the same twelve blocks most mornings. The distance stays fixed. The light moves from one side of the road to the other, and for a week in spring it lands squarely on the clock tower."
  ],
  [
    "Food",
    "plate",
    "A table laid with fresh vegetables and bowls",
    "A bright, crunchy lunch to come home to",
    "Prep the dressing before you leave and let the fridge do some of the work.",
    "Whisk a spoonful of mustard with the juice of half a lemon and three spoonfuls of olive oil. Toss with drained white beans, diced red onion and a pinch of salt. Cover and refrigerate.",
    "When you get home, fold in cucumber, torn parsley and a handful of toasted seeds. Spoon everything onto thick slices of toast while the edges are still hot."
  ],
  [
    "Style",
    "studio",
    "Minimal black bicycle in a white room",
    "Living with a bicycle in a very small apartment",
    "What to measure before you buy a wall rack.",
    "Trace the full shape of your bicycle on the wall with paper tape. Include the pedal closest to the room and the sweep of the handlebar. Carry a laundry basket past it. You’ll quickly find out which dimensions count.",
    "Leave space for a washable mat and a small tray for lights and keys. If you rent, a freestanding stand can keep the hallway clear without drilling into plaster."
  ],
  [
    "Routes",
    "road",
    "Tree-lined road under autumn leaves",
    "How to build a two-hour loop you’ll want to ride again",
    "Start with a favorite stretch and work backward from there.",
    "Choose ten minutes of road you love and make it the last part of the ride. Draw two different approaches to it, one direct and one winding. The fork becomes your decision point on the day.",
    "Time the direct option first, including traffic lights and a water stop. Save the longer approach for a day with a little room in the schedule."
  ],
  [
    "Racing",
    "sprint",
    "A road race passing through a town",
    "Where to stand to see a race unfold",
    "There’s a lot to watch a few corners before the finish.",
    "At the line, all eyes follow the winner. Two bends earlier you can see the work that sets up the sprint. Look for matching jerseys gathering at the front and a rider checking behind for a teammate.",
    "Find a designated spectator area with a long view along the approach. Stay behind the barrier and keep phones inside it. On a circuit, spend one lap following the middle of the bunch."
  ]
];
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const modal = $('#modal');
const dialog = $('dialog');
const topic = new URLSearchParams(location.search).get('topic');
const matches = (story, term) => story.join(' ').toLowerCase().includes(term.trim().toLowerCase());
const saved = new Set();
try {
  JSON.parse(localStorage.getItem('veloStories') || '[]').forEach(id => {
    if (Number.isInteger(id) && stories[id]) saved.add(id);
  });
} catch {}
all('header nav a').forEach(link => {
  const url = new URL(link.href);
  if (url.pathname === location.pathname && url.searchParams.get('topic') === topic) link.setAttribute('aria-current','page');
});

function show(title, content, style = '') {
  modal.className = style;
  modal.innerHTML = `<h2 id="modal-title">${title}</h2>${content}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('.close').focus();
}
function results(ids, empty) {
  $('#results').innerHTML = ids.map(id => `<button class="row" data-story="${id}"><strong>${stories[id][0]}</strong>${stories[id][3]}</button>`).join('') || `<p>${empty}</p>`;
}
function openPanel(type) {
  if (type === 'menu') {
    show('The Velo', $('header nav').outerHTML + '<a href="./#planner" class="row">Plan a ride</a><a href="privacy.html" class="row">Privacy</a>');
  } else if (type === 'saved') {
    show('Saved stories','<div id="results"></div>');
    results([...saved], 'Open a story and choose Save story to keep it here.');
  } else {
    show('Search stories','<input type="search" aria-label="Search stories" id="find" placeholder="Search the journal"><div id="results" aria-live="polite"></div>');
    const input = $('#find');
    input.oninput = () => results(stories.map((_,i)=>i).filter(i=>matches(stories[i],input.value)), 'No stories found. Try “ride”.');
    input.oninput();
    input.focus();
  }
}
function read(id) {
  const [category, image, alt, title, ...paragraphs] = stories[id];
  show(title,`<img src="./_assets/${image}.svg" alt="${alt}"><strong>${category}</strong>${paragraphs.map(p=>'<p>'+p+'</p>').join('')}<button id="save" class="red"></button><p id="message" role="status"></p>`,'reading');
  const button = $('#save');
  const refresh = () => button.textContent = saved.has(id) ? 'Remove from saved' : 'Save story';
  refresh();
  button.onclick = () => {
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    refresh();
    try {
      localStorage.setItem('veloStories',JSON.stringify([...saved]));
      $('#message').textContent = saved.has(id) ? 'Saved on this browser.' : 'Removed from saved.';
    } catch { $('#message').textContent = 'Changes will last only on this page.'; }
  };
}
$('.close').onclick = () => dialog.close();
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (event.target === dialog || event.target.closest('dialog a')) dialog.close();
  if (!button) return;
  if (button.dataset.open) openPanel(button.dataset.open);
  if ('story' in button.dataset) read(Number(button.dataset.story));
});
if ($('#query')) {
  const filters = all('.filters button');
  let active = filters.find(b=>b.textContent===topic) || filters[0];
  function filter() {
    let count = 0;
    filters.forEach(b => b.setAttribute('aria-pressed',String(b===active)));
    all('.archive article').forEach((card,i) => {
      card.hidden = (active!==filters[0] && stories[i][0]!==active.textContent) || !matches(stories[i],$('#query').value);
      if (!card.hidden) count++;
    });
    $('#count').textContent = count ? count + (count===1?' story':' stories') : 'No matches. Clear the search or choose another topic.';
  }
  filters.forEach(b => b.onclick = () => {active=b; filter();});
  $('#query').oninput = filter;
  filter();
}
if ($('#planner')) {
  const covers = [0,9,7];
  let page = 0;
  $('.lead').setAttribute('aria-live','polite');
  all('[data-step]').forEach(button => button.onclick = () => {
    page = (page + Number(button.dataset.step) + covers.length) % covers.length;
    const id = covers[page];
    const [category,image,alt,title,summary] = stories[id];
    $('.lead img').src = './_assets/'+image+'.svg';
    $('.lead img').alt = alt;
    $('.lead strong').innerHTML = '<em>Cover story</em> '+category;
    $('.lead button').textContent = title;
    $('.lead button').dataset.story = id;
    $('.lead p').textContent = summary;
  });
  const distance = $('#distance'), speed = $('#speed');
  function estimate() {
    const mins = Math.round(distance.valueAsNumber / speed.valueAsNumber * 60);
    $('output').value = !Number.isFinite(mins) || !distance.validity.valid || !speed.validity.valid ?
      'Use 1–500 km and 1–60 km/h.' : (mins>=60 ? Math.floor(mins/60)+' hr ' : '') + mins%60+' min';
  }
  distance.oninput = speed.oninput = estimate;
  const profiles = [
    ['city',16,'Flat streets and short blocks. Allow extra time for lights.'],
    ['hills',14,'Gentle climbs with short descents between villages.'],
    ['mountain',10,'A sustained climb followed by a winding descent.']
  ];
  const tabs = all('[role=tab]');
  function select(index) {
    tabs.forEach((tab,i) => {
      tab.setAttribute('aria-selected',String(index===i));
      tab.tabIndex = index===i ? 0 : -1;
    });
    const [name,pace,description] = profiles[index];
    $('#profile').setAttribute('aria-labelledby',tabs[index].id);
    $('#profile img').src = './_assets/'+name+'.svg';
    $('#profile img').alt = tabs[index].textContent+' elevation profile';
    $('#profile p').textContent = description;
    speed.value = pace;
    estimate();
  }
  tabs.forEach((tab,i)=>{
    tab.onclick = () => select(i);
    tab.onkeydown = e => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      const next = e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3;
      select(next);
      tabs[next].focus();
    };
  });
  select(0);
  all('details').forEach(item => item.ontoggle = () => {
    if (item.open) all('details').forEach(other => {if (other!==item) other.open=false;});
  });
}
