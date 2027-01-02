const $ = s => document.querySelector(s)
const menu = $('#menu')
function toggleMenu(open) {
  $('#nav').classList.toggle('open', open)
  menu.setAttribute('aria-expanded', open)
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true')
$('#nav').onclick = () => toggleMenu(false)
document.addEventListener('keydown', e => { if(e.key==='Escape') toggleMenu(false) })

// Each route starts at the emitter and ends at the receiver.
const levels = [
  ['Primer reflejo',3,[[0,4],[2,4],[2,1],[6,1],[6,4],[9,4]]],
  ['Bahía azul',4,[[0,1],[3,1],[3,4],[7,4],[7,2],[9,2]]],
  ['Cumbre violeta',2,[[0,4],[1,4],[1,1],[4,1],[4,3],[7,3],[7,0],[9,0]]],
  ['Bosque profundo',5,[[0,2],[2,2],[2,5],[5,5],[5,1],[8,1],[8,4],[9,4]]],
  ['Costa nocturna',1,[[0,4],[3,4],[3,1],[7,1],[7,3],[5,3],[5,5],[8,5],[8,2],[9,2]]],
  ['Sol de invierno',0,[[0,1],[2,1],[2,4],[6,4],[6,2],[4,2],[4,0],[8,0],[8,5],[9,5]]]
]
const modes = ['Fácil','Medio','Difícil']
function setup(path,mask){
  return path.slice(1,-1).map(([x,y],i)=>{
    const slope = Math.sign((path[i+2][0]-path[i][0])*(path[i+2][1]-path[i][1]))
    return {x,y,s:slope*(mask & (1<<i) ? -1 : 1)}
  })
}
function trace(path,mirrors){
  let [x,y]=path[0], dx=1, dy=0
  const points=[[x,y]], target=path[path.length-1]
  for(let n=0;n<240;n++){
    x+=dx
    y+=dy
    points.push([x,y])
    if(x===target[0] && y===target[1]) return {points,won:true}
    if(x<0||x>9||y<0||y>5) break
    const m=mirrors.find(m=>m.x===x && m.y===y)
    if(m) [dx,dy]=[dy*m.s,dx*m.s]
  }
  return {points,won:false}
}
function start(){
  const canvas=$('canvas'), ctx=canvas.getContext('2d'), studio=$('#studio')
  const params=new URLSearchParams(location.search)
  const day=new Date()
  const dailySeed=Math.floor(Date.UTC(day.getFullYear(),day.getMonth(),day.getDate())/86400000)
  let current, path, mirrors, moves, daily, won
  const cards=levels.slice(0,document.body.classList.contains('index')?4:6).map(([title,img],i)=>{
    const button=document.createElement('button')
    button.innerHTML='<div><img src="./_assets/scene'+img+'.svg" alt=""><em>'+modes[i>>1]+'</em></div><strong>0'+(i+1)+' · '+title+'</strong>'
    button.onclick=()=>{load(i);$('#juego').scrollIntoView()}
    $('#gallery').append(button)
    return button
  })
  function load(i,isDaily=false){
    current=i
    daily=isDaily
    path=levels[i][2]
    mirrors=setup(path,daily ? dailySeed%63+1 : [8,6,42,19,182,109][i])
    moves=0
    $('#level').textContent=daily?'Reto diario · La ruta del sol':'Nivel 0'+(i+1)+' · '+levels[i][0]
    document.querySelectorAll('[data-mode]').forEach((b,j)=>{
      b.setAttribute('aria-pressed',j===(i>>1))
      b.onclick=()=>load(j*2)
    })
    cards.forEach((b,j)=>b.setAttribute('aria-pressed',!daily&&j===i))
    $('#mirrors').replaceChildren()
    mirrors.forEach((m,j)=>{
      const b=document.createElement('button')
      b.style.left=(m.x+.5)*10+'%'
      b.style.top=(m.y+.5)*100/6+'%'
      b.onclick=()=>{if(!won){m.s*=-1;moves++;draw()}}
      $('#mirrors').append(b)
    })
    draw()
  }
  function draw(){
    const result=trace(path,mirrors)
    won=result.won
    $('#moves').textContent=moves
    $('#win').hidden=!won
    $('#status').textContent=(won?'¡Objetivo alcanzado! ':'')+moves+' movimientos'
    if(won){
      $('#win p').textContent=moves+' movimientos'
      $('#win button').focus({preventScroll:true})
    }
    ctx.setTransform(1.4,0,0,1.4,70,70)
    ctx.clearRect(-50,-50,1000,600)
    ctx.lineCap='round'
    function stroke(points,color,w,blur=0){
      ctx.beginPath()
      points.forEach(([x,y])=>ctx.lineTo(x,y))
      ctx.strokeStyle=color
      ctx.lineWidth=w
      ctx.shadowColor=color
      ctx.shadowBlur=blur
      ctx.stroke()
      ctx.shadowBlur=0
    }
    function ring(x,y,r,color,w,blur=0){
      ctx.beginPath()
      ctx.arc(x,y,r,0,Math.PI*2)
      ctx.lineWidth=w
      ctx.strokeStyle=color
      ctx.shadowColor=color
      ctx.shadowBlur=blur
      ctx.stroke()
      ctx.shadowBlur=0
    }
    for(let x=0;x<=900;x+=100) for(let y=0;y<=500;y+=100){
      ctx.fillStyle='#61718b'
      ctx.fillRect(x-2,y-2,4,4)
    }
    const beam=result.points.map(([x,y])=>[x*100,y*100])
    stroke(beam,'#ff003a',12,38)
    stroke(beam,'#ff2646',7,14)
    stroke(beam,'#fff2e8',3)
    const sy=path[0][1]*100
    ctx.fillStyle='#291729'
    ctx.beginPath()
    ctx.arc(0,sy,30,0,Math.PI*2)
    ctx.fill()
    ring(0,sy,29,'#ff3153',5,20)
    ring(0,sy,19,'#ff3153',2)
    stroke([[-4,sy-8],[5,sy],[-4,sy+8]],'white',5)
    const ty=path[path.length-1][1]*100
    ring(900,ty,33,'#ffbf00',3,14)
    ring(900,ty,22,'#ffcd21',6,18)
    ring(900,ty,6,'#ffe997',11,14)
    mirrors.forEach(({x,y,s},j)=>{
      const b=$('#mirrors').children[j]
      b.setAttribute('aria-label','Espejo '+(j+1)+', columna '+(x+1)+', fila '+(y+1)+(s===1?', descendente':', ascendente'))
      x*=100;y*=100
      ring(x,y,42,'#405470',2)
      const line=[[x-28,y-28*s],[x+28,y+28*s]]
      stroke(line,'#041522',22)
      stroke(line,'#1ad1ff',15,22)
      stroke(line,'#bdfbff',9)
      stroke(line,'white',3)
    })
  }
  $('#reset').onclick=()=>load(current,daily)
  $('#win button').onclick=()=>{load((current+1)%levels.length);$('#mirrors button').focus({preventScroll:true})}
  function expand(value){
    studio.classList.toggle('full',value)
    document.body.classList.toggle('locked',value)
    $('#expand').title=value?'Reducir tablero':'Ampliar tablero'
    $('#expand').setAttribute('aria-label',$('#expand').title)
    document.querySelectorAll('header,.ticker,footer,main > :not(.hero),aside').forEach(el=>el.inert=value)
  }
  $('#expand').onclick=()=>expand(!studio.classList.contains('full'))
  document.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false)})
  const n=Number(params.get('n'))
  load(params.has('daily')?2:Number.isInteger(n)&&levels[n]?n:0,params.has('daily'))
}
if($('#studio')) start()
