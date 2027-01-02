const books = [
  ['Pride and Prejudice','Jane Austen',122,'Romance Winter','A sharp-eyed daughter meets a famously difficult guest. Watch how every change of address shifts the balance between Elizabeth and Darcy.'],
  ['Dracula','Bram Stoker',161,'Gothic Mystery','A solicitor arrives at a remote castle. Letters, diaries and newspaper cuttings let you piece together the danger ahead of the people facing it.'],
  ['Anne of Green Gables','L. M. Montgomery',98,'Family Adventure','An orphan with a gift for renaming things arrives on Prince Edward Island. Settle in for a generous story about making a place your own.'],
  ['The Great Gatsby','F. Scott Fitzgerald',47,'Romance','Nick moves next door to the most extravagant parties on Long Island. Look past the glitter for the small gestures that give Gatsby away.'],
  ['The Hound of the Baskervilles','Arthur Conan Doyle',59,'Mystery Gothic Adventure','An old family legend follows a young heir across the moor. Watson’s reports make a fine puzzle for anyone willing to question a witness.'],
  ['The Secret Garden','Frances Hodgson Burnett',81,'Family Mystery','In a house full of locked rooms, Mary finds a key. Follow the first signs of spring across the Yorkshire moors and over a garden wall.'],
  ['Frankenstein','Mary Shelley',75,'Gothic Winter Adventure','A ship in the Arctic picks up an exhausted stranger. His account of an experiment grows stranger still when his creation gets a turn to speak.'],
  ['Persuasion','Jane Austen',84,'Romance Winter','Eight years after a broken engagement, Anne hears a familiar voice again. Read slowly for all the conversations taking place in silence.'],
  ['The Call of the Wild','Jack London',32,'Short Winter Adventure','Buck trades a California garden for the brutal cold of the Yukon. A compact, hard-edged journey told from a sled dog’s point of view.'],
  ['The Picture of Dorian Gray','Oscar Wilde',79,'Gothic Mystery','A portrait begins to change in a locked room. Follow the gap between what London sees and what one young man knows about himself.'],
  ['The Age of Innocence','Edith Wharton',104,'Romance','An unexpected arrival disrupts a perfectly planned engagement. In old New York, even the choice of flowers can be a public declaration.'],
  ['A Christmas Carol','Charles Dickens',29,'Family Winter Short Gothic','On Christmas Eve, a door knocker turns into a familiar face. This ghost story in five parts is just the length for a long evening.']
].map(([title,author,words,tags,note],id)=>({title,author,words,tags,note,id}))
const paths = ["jane-austen/pride-and-prejudice", "bram-stoker/dracula", "l-m-montgomery/anne-of-green-gables", "f-scott-fitzgerald/the-great-gatsby", "arthur-conan-doyle/the-hound-of-the-baskervilles", "frances-hodgson-burnett/the-secret-garden", "mary-shelley/frankenstein", "jane-austen/persuasion", "jack-london/the-call-of-the-wild", "oscar-wilde/the-picture-of-dorian-gray", "edith-wharton/the-age-of-innocence", "charles-dickens/a-christmas-carol"]
const $ = selector => document.querySelector(selector)
const params = new URLSearchParams(location.search)
const library = !!$('.library')
const input = $('input[type=search]')
const genres = ['All','Romance','Adventure','Mystery','Gothic','Family','Short','Winter','Saved']
let genre = library && genres.includes(params.get('genre')) ? params.get('genre') : 'All'
let saved = new Set()
try { saved = new Set(JSON.parse(localStorage.getItem('halawave-books') || '[]')) } catch {}
const heart = $('.tools a:last-child').firstElementChild.outerHTML
const clock = $('.tools a:nth-child(2)').firstElementChild.outerHTML
const image = b => `<img src="./_assets/book${b.id}.svg" alt="">`
const duration = b => {
  const m = b.words * 4
  return Math.floor(m/60)+'h '+m%60+'m'
}
const saveButton = b => `<button class="save" aria-label="Save ${b.title}" aria-pressed="${saved.has(b.id)}" data-save="${b.id}">${heart}</button>`
const labels=['Classic','Gothic','Family','Fiction','Mystery','Family','Gothic','Romance','Adventure','Gothic','Romance','Short read']
function card(b) {
  return `<div class="card"><button class="open" data-book="${b.id}"><span class="cover">${image(b)}</span>
    <strong>${b.title}</strong><span class="author">${b.author}</span>
    <span class="meta"><span>${labels[b.id]}</span>${clock}${duration(b)}</span></button>${saveButton(b)}</div>`
}
const dialog = $('dialog')
function details(b) {
  const url = 'https://standardebooks.org/ebooks/'+paths[b.id]
  $('#detail').innerHTML = `<div class="cover">${image(b)}${saveButton(b)}</div><div><h2 id="bookname">${b.title}</h2><p>${b.author} · ${duration(b)}</p><p>${b.note}</p><a class="btn" href="${url}/text/single-page" rel="noreferrer" target="_blank">Read online ↗</a><a class="download" href="${url}" rel="noreferrer" target="_blank">Download options ↗</a></div>`
  dialog.showModal()
}
$('.close').onclick = () => dialog.close()
dialog.onclick = e => { if (e.target === dialog) dialog.close() }
document.addEventListener('click', e => {
  const button = e.target.closest('button')
  if (!e.target.closest('form') || button?.hasAttribute('data-book')) $('#matches').hidden = true
  if (!button) return
  const {book,save} = button.dataset
  if (book !== undefined) details(books[book])
  if (save !== undefined) {
    const id = Number(save)
    if (saved.has(id)) saved.delete(id)
    else saved.add(id)
    try { localStorage.setItem('halawave-books',JSON.stringify([...saved])) } catch {}
    document.querySelectorAll(`[data-save="${id}"]`).forEach(el=>el.setAttribute('aria-pressed',saved.has(id)))
    if (genre==='Saved') render()
  }
})
function matching(){
  const q = input.value.toLowerCase().trim()
  return books.filter(b=>[b.title,b.author,b.tags].join(' ').toLowerCase().includes(q))
}
function search(){
  if (library) return render()
  const box = $('#matches')
  box.hidden = !input.value.trim()
  box.innerHTML = matching().map(b=>`<button type="button" data-book="${b.id}">${image(b)}<span>${b.title}<small>${b.author}</small></span></button>`).join('') || '<p>No matches. Try an author or genre.</p>'
}
input.oninput = search
input.onfocus = search
$('form').onkeydown = e=>{ if(e.key==='Escape') $('#matches').hidden=true }
$('form').onfocusout = e=>{ if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) $('#matches').hidden=true }
if(library){
  input.value=params.get('q')||''
  $('#clear').onclick=()=>{genre='All'; input.value=''; render()}
  $('form').onsubmit=e=>{e.preventDefault();genre='All';render()}
}
const picks = [8,7,9,11,10,6,5]
function render(){
  const list = (library ? matching() : picks.concat([0,1,2,3,4]).map(i=>books[i]))
    .filter(b=> genre==='All'||(genre==='Saved'?saved.has(b.id):b.tags.includes(genre)))
  if(library){
    $('#count').textContent = list.length+' book'+(list.length===1?'':'s')
    const query=new URLSearchParams()
    if(genre!=='All') query.set('genre',genre)
    if(input.value) query.set('q',input.value)
    if(location.protocol.startsWith('http')) history.replaceState(null,'',location.pathname+(query.size?'?'+query:''))
  }
  document.querySelectorAll('.tabs button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.genre===genre))
  $('#results').innerHTML=(library?list:list.slice(0,7)).map(card).join('') ||
    (genre==='Saved'&&!saved.size?'Your shelf is empty. Choose All and tap a heart to save a book.':'No matches. Try another category or reset the filters.')
}
if($('.tabs')){
  $('.tabs').innerHTML=genres.slice(0,library?9:8).map(g=>`<button data-genre="${g}">${g==='Saved'?heart:g==='Short'?clock:g==='All'?$('.tools svg').outerHTML:''}${g==='Saved'?'My books':g==='Short'?'Short reads':g}</button>`).join('')
  $('.tabs').onclick=e=>{
    const tab=e.target.closest('button')
    if(tab){ genre=tab.dataset.genre;render() }
  }
  render()
}
if($('#rail')){
  let offset=0
  function move(step){
    offset=(offset+step+books.length)%books.length
    $('#rail').innerHTML=Array.from({length:7},(_,i)=>card(books[(offset+i)%books.length])).join('')
  }
  move(0)
  $('#prev').onclick=()=>move(-1)
  $('#next').onclick=()=>move(1)
  const slides=[
    ['Winter reads','Cozy up with timeless stories for<br> long nights and snowy mornings.','Winter','winter'],
    ['After dark','Follow strange footsteps through<br> a collection of Gothic tales.','Gothic','moon'],
    ['One quiet evening','Settle in with a short classic<br> you can finish before bed.','Short','clock']
  ]
  let active=0
  function slide(i){
    active=i
    const [title,copy,tag,art]=slides[i]
    $('#banner').className=art
    $('#copy h1').textContent=title
    $('#copy p').innerHTML=copy
    $('#copy a').href='explore.html?genre='+tag
    document.querySelectorAll('#dots button').forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
  }
  slides.forEach(([title],i)=>{
    const dot=document.createElement('button')
    dot.setAttribute('aria-label',title)
    dot.onclick=()=>slide(i)
    $('#dots').append(dot)
  })
  $('#forward').onclick=()=>slide((active+1)%slides.length)
  slide(0)
}
if($('#planner')){
  $('#title').innerHTML=books.map(b=>`<option value="${b.id}">${b.title}</option>`).join('')
  function estimate(){
    const m=Number($('#minutes').value)
    const days=Math.ceil(books[$('#title').value].words*4/m)
    $('#daily').textContent=m+' minutes'
    $('#days').textContent=days+(days===1?' day':' days')
  }
  $('#planner').oninput=estimate
  estimate()
}
