const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const menu = $('#menu')
function setMenu(open) {
  menu.classList.toggle('open', open)
  $('#toggle').setAttribute('aria-expanded', open)
}
$('#toggle').onclick = () => setMenu(!menu.classList.contains('open'))
menu.onclick = () => setMenu(false)
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') setMenu(false)
})

async function copy(button, value) {
  const label = button.textContent
  if (button.dataset.copying) return
  button.dataset.copying = "yes"
  try {
    await navigator.clipboard.writeText(value)
    button.textContent = 'Copied!'
  } catch {
    window.prompt('Select and copy the result', value)
  } finally {
    setTimeout(() => {
      button.textContent = label
      delete button.dataset.copying
    }, 1400)
  }
}

const rgb = hex => hex.slice(1).match(/../g).map(v => parseInt(v, 16))
function luminance(hex) {
  const [r,g,b] = rgb(hex).map(v => v/255).map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4)
  return .2126*r + .7152*g + .0722*b
}
function contrast(a,b) {
  const [low, high] = [luminance(a),luminance(b)].sort((x,y) => x-y)
  const score = (high+.05)/(low+.05)
  return score.toFixed(2) + ':1 — ' + (score >= 4.5 ? 'AA for normal and large text' : score >= 3 ? 'AA for large text only' : 'Below AA for text')
}
const round = value => Number(value.toFixed(4))
const tools = {
  palette:['color','✳','Color palette generator','Generate five coordinated colors and copy their HEX codes.'],
  contrast:['color','Aa','Contrast checker','Compare text and background colors against WCAG AA thresholds.',
    [['Text','#243567'],['Background','#edf3ff']],contrast],
  rgb:['color','#','HEX to RGB','Convert a color swatch to a CSS RGB value.',
    [['Color','#ff602e']], c => 'rgb('+rgb(c).join(', ')+')'],
  rem:['type','R','Pixels to rem','Convert a font size using your page’s root size.',
    [['Font size (px)',24],['Root size (px)',16]], (px,root) => round(px/root)+'rem'],
  count:['type','¶','Word counter','Measure words and characters, including spaces, in a draft.',
    [['Your text','']], s => (s.trim() ? s.trim().split(/\s+/).length : 0)+' words · '+[...s].length+' characters'],
  line:['type','↕','Line height','Find the unitless CSS line height for a text style.',
    [['Font size (px)',18],['Line spacing (px)',27]], (size,space) => 'line-height: '+round(space/size)+';'],
  ratio:['layout','◩','Aspect ratio calculator','Resize a canvas to a new width. Height rounds to the nearest pixel.',
    [['Original width',1920],['Original height',1080],['New width',1280]], (w,h,n) => n+' × '+Math.max(1,Math.round(h*n/w))+' px'],
  shadow:['layout','◈','Box shadow builder','Tune a soft black shadow and copy its CSS declaration.',
    [['Vertical offset (px)',8,0,30],['Blur (px)',22,0,60],['Opacity (%)',18,0,100]], (y,b,o) => 'box-shadow: 0 '+y+'px '+b+'px rgb(0 0 0 / '+o+'%);'],
  grid:['layout','▥','Grid calculator','Calculate equal column widths inside a container after subtracting gutters.',
    [['Container width (px)',1200],['Columns',12,1,100],['Gap (px)',24,0]], (w,c,g) => w > (c-1)*g ? round((w-(c-1)*g)/c)+'px per column' : 'Reduce the gap or column count.']
}
const art = {color:'contrast',type:'shadow',layout:'ratio'}
if ($('#fan')) {
  const colors = all('[data-swatch]')
  const codes = () => colors.map(el => el.getAttribute('fill')).join(', ')
  let hue = 0
  $('#generate').onclick = () => {
    hue = (hue + 55 + Math.random()*250)%360
    colors.forEach((rect,i) => {
      const h = hue + i*23
      const l = [.30,.43,.78,.85,.66][i]
      const channel = n => {
        const k = (n+h/30)%12
        const v = l-.82*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1))
        return Math.round(255*v).toString(16).padStart(2,'0')
      }
      const code = '#'+[0,8,4].map(channel).join('').toUpperCase()
      rect.setAttribute('fill',code)
      const label = rect.parentNode.querySelector('text')
      label.textContent = code
      label.setAttribute('fill',luminance(code) > .17 ? '#111' : 'white')
    })
    $('#announce').textContent = codes()
  }
  $('#hex').onclick = () => copy($('#hex'),codes())
  let slide = 0
  const heading = $('h1').innerHTML
  const lead = $('#lead').textContent
  function select(index) {
    slide = (index+3)%3
    const key = ['palette','contrast','ratio'][slide]
    $('h1').innerHTML = slide ? tools[key][2] : heading
    $('#lead').textContent = slide ? tools[key][3] : lead
    $('.actions').hidden = !!slide
    $('#fan').toggleAttribute('hidden',!!slide)
    $('#launch').hidden = $('#feature').hidden = !slide
    $('#launch').href = 'explore.html#'+key
    $('#launch').textContent = slide === 1 ? 'Check contrast' : 'Calculate size'
    if (slide) $('#feature').src = './_assets/'+key+'.svg'
    all('.dots button').forEach((el,i) => el.setAttribute('aria-pressed',i===slide))
    $('#announce').textContent = tools[key][2]
  }
  $('.prev').onclick = () => select(slide-1)
  $('.next').onclick = () => select(slide+1)
  all('.dots button').forEach((el,i) => el.onclick = () => select(i))
  const panel = $('.split')
  const tasks = [
    ['contrast','contrast',$('.split h3').textContent,$('.split p').textContent,'Check contrast'],
    ['line','leading','Give each line room','Translate a fixed baseline distance into a unitless line height. A 16 px font with 24 px spacing yields 1.5, keeping the proportion as readers change their text size.','Calculate line height'],
    ['ratio','ratio','Plan a responsive crop','Set the source width and height, then try the width of your smallest screen. Use the resulting height to reserve space for the image before it loads.','Calculate dimensions']
  ]
  all('.tabs button').forEach((button,i) => button.onclick = () => {
    all('.tabs button').forEach(b => b.setAttribute('aria-pressed',b===button))
    const [key,image,title,body,label] = tasks[i]
    panel.querySelector('img').src = './_assets/'+image+'.svg'
    panel.querySelector('.art').className = 'art '+(image==='leading'?'shadow':image)
    panel.querySelector('h3').textContent = title
    panel.querySelector('p').textContent = body
    panel.querySelector('a').href = 'explore.html#'+key
    panel.querySelector('a').textContent = label
  })
}

if ($('#tools')) {
  const search = $('input[type=search]')
  const dialog = $('dialog')
  const fields = $('#fields')
  const result = $('#result')
  let category = ''
  function filter() {
    const term = search.value.toLowerCase().trim()
    const matches = Object.entries(tools).filter(([,item]) =>
      (!category || category===item[0]) && item.slice(0,4).join(' ').toLowerCase().includes(term))
    $('#tools').innerHTML = matches.map(([id,[group,icon,title,desc]]) =>
      '<a href="'+(id==='palette'?'index.html':'#'+id)+'"><span aria-hidden="true" class="'+art[group]+'">'+icon+'</span><h3>'+title+'</h3><p>'+desc+'</p></a>').join('')
    $('#count').textContent = matches.length ? matches.length+' tool'+(matches.length===1?'':'s') : 'No matches. Try a shorter search or select All.'
    all('[data-cat]').forEach(b => b.setAttribute('aria-pressed',b.dataset.cat===category))
  }
  function openTool(key) {
    const [,,name,hint,inputs,calculate] = tools[key]
    $('#name').textContent = name
    $('#hint').textContent = hint
    fields.replaceChildren()
    const controls = inputs.map(([label,value,min=.01,max=1000000]) => {
      const parent = document.createElement('label')
      parent.textContent = label
      const el = document.createElement(value===''?'textarea':'input')
      if (typeof value === 'number') {
        el.type = 'number'
        el.min = min
        el.max = max
        el.step = key==='grid' && label==='Columns' ? 1 : 'any'
        el.required = true
      } else if (value) el.type = 'color'
      el.value = value
      parent.append(el)
      fields.append(parent)
      return el
    })
    function update() {
      const invalid = controls.find(el => !el.validity.valid)
      $('#copy').disabled = !!invalid
      if (invalid) {
        result.textContent = invalid.validationMessage
        return
      }
      const values = controls.map(el => el.type==='number' ? el.valueAsNumber : el.value)
      const answer = calculate(...values)
      result.textContent = answer
      $('#copy').disabled = answer.startsWith('Reduce')
      $('#copy').onclick = () => copy($('#copy'),answer)
      if (['contrast','shadow'].includes(key)) {
        const sample = document.createElement('span')
        sample.className = 'sample'
        sample.textContent = 'Try Nova R'
        if (key==='shadow') sample.style.cssText += answer
        else {
          sample.style.color = values[0]
          sample.style.background = values[1]
        }
        result.prepend(sample)
      }
    }
    fields.oninput = update
    update()
    dialog.showModal()
  }
  function route() {
    const key = location.hash.slice(1)
    if (dialog.open) dialog.close()
    if (Object.hasOwn(tools,key) && key!=='palette') {
      if (!$('#tools').children.length) filter()
      openTool(key)
    } else {
      category = Object.hasOwn(art,key) ? key : ''
      filter()
    }
  }
  $('#close').onclick = () => dialog.close()
  dialog.onclose = () => {
    if (!dialog.open && Object.hasOwn(tools,location.hash.slice(1)))
      history.replaceState(null,'',location.pathname+(category?'#'+category:''))
  }
  search.oninput = filter
  all('[data-cat]').forEach(b => b.onclick = () => {
    category = b.dataset.cat
    history.replaceState(null,'',location.pathname+(category?'#'+category:''))
    filter()
  })
  window.addEventListener('hashchange',route)
  route()
  if (location.search==='?search') search.focus()
}
