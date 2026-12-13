import {begin,book,places,order,reply,finish} from './orders.js'
import {face} from './faces.js'
import {placeLanes} from './lanes.js'
import {display} from './display.js'
import {sat} from './motion.js'
const $=s=>document.querySelector(s)
const main=$('main'), hand=$('#hand'),board=$('canvas'), targets=$('#targets'),shade=$('#shade')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const icon=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
$('#camera').innerHTML=icon('M3 7H7L9 4H15L17 7H21V20H3ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13')
$('#undo').innerHTML=icon('M3 9H12Q21 9 21 19M9 3L3 9L9 15')
$('#again').innerHTML=icon('M3 10a9 9 0 1 1 2 8M3 3v7h7')
let game=begin(), past=[], selected=null, focus=-1, inspect=-1, busy=null, flight=null, held=null,skipClick=false
let follow=true,scene, audio, muted=false, dialogMotion, last=0,hovered=null
try{muted=localStorage.getItem('felt-sound')==='off';follow=localStorage.getItem('follow-camera')!=='off'}catch{}
function wake(){
  if(!window.AudioContext)return
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
}
document.addEventListener('pointerdown',wake,{passive:true})
function tune(notes,len=.15){
  if(!audio||muted)return
  notes.forEach((hz,i)=>{
    const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.054
    osc.type=hz<200?'triangle':'sine'
    osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(hz*(hz<200?.32:1.04),t+len)
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(hz<200?.22:.062,t+.008)
    gain.gain.exponentialRampToValueAtTime(.0001,t+len)
    osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+len+.01)
  })
}
function volume(){
  $('#sound').setAttribute('aria-label',muted?'Enable sound':'Mute sound')
  $('#sound').innerHTML=icon('M3 9H7L13 4V20L7 15H3Z'+(muted?'M17 9L22 15M22 9L17 15':'M16 8Q20 12 16 16M19 5Q25 12 19 19'))
}
$('#sound').onclick=()=>{
  muted=!muted;volume()
  try{localStorage.setItem('felt-sound',muted?'off':'on')}catch{}
  tune([523,784])
}
function caption(){
  if(game.winner){
    $('#caption').replaceChildren()
    return
  }
  let text
  if(busy){
    if(busy.kind==='play')text=(busy.side?'Rival plays ':'You play ')+book[busy.id].name
    else{
      const i=busy.lane,a=game.strength[0][i],b=game.strength[1][i]
      text=`${places[i]} · <b>${a}</b> vs <span class="red">${b}</span> · ${a===b?'Tie':a>b?'You +1':'Rival +1'}`
    }
  }else if(inspect>=0){
    const i=inspect
    text=`${places[i]} · <b>You ${game.strength[0][i]}</b> vs Rival ${game.strength[1][i]}`
  }else if(selected!==null||hovered!==null){
    const id=game.hand[selected??hovered],d=book[id]
    if(d)text=`<b>${d.name}</b> · ${d.rule}${selected!==null?'<br><em>Choose a lane · Scores show the effect</em>':''}`
  }
  const left=2-past.length
  $('#caption').innerHTML='<span>'+(text||(left===2?'Pick a card · 2 plays':left?'One more card or fight':'Ready? Hit Fight!'))+'</span>'
}
const total=(g,i)=>`<b class="blue">${g.strength[0][i]}</b> : <b class="red">${g.strength[1][i]}</b>`
function refresh(){
  const tracking=!!busy&&!reduced.matches&&follow
  const changed=main.classList.contains('tracking')!==tracking||main.classList.contains('finished')!==!!game.winner
  main.classList.toggle('tracking',tracking)
  main.classList.toggle('busy',!!busy&&!reduced.matches)
  main.classList.toggle('finished',!!game.winner)
  if(changed)scene.resize()
  $('#points').innerHTML=`<span class="blue">You <b>${game.score[0]}</b></span><span class="red">Rival <b>${game.score[1]}</b></span>`
  $('#round').textContent='ROUND '+game.round+' / 5'
  $('#go').disabled=!!busy||!!game.winner
  $('#undo').disabled=!!busy||!past.length
  for(let i=0;i<4;i++){
    const el=hand.children[i],id=game.hand[i]
    el.classList.toggle('spent',!id||!!flight&&flight.slot===i||busy?.kind==='play'&&!busy.side&&busy.id===id)
    el.classList.toggle('chosen',selected===i)
    if(id&&id!==el.dataset.id){
      el.innerHTML=face(book[id]);el.dataset.id=id
      el.setAttribute('aria-label',book[id].name+'. '+book[id].rule)
    }
    el.disabled=!!busy||!!game.winner||!id||past.length>=2
    el.setAttribute('aria-pressed',String(selected===i))
    const lane=targets.children[i]
    lane.classList.toggle("hot",focus===i)
    const forecast=selected!==null?order(game,0,i,game.hand[selected]):game
    lane.innerHTML=selected!==null||inspect===i?`<span><small>${places[i]}</small>${total(forecast,i)}</span>`:''
    lane.setAttribute('aria-label',places[i]+', you '+forecast.strength[0][i]+', rival '+forecast.strength[1][i])
    lane.disabled=!!busy||!!game.winner
  }
  caption();draw()
}
function select(k){
  if(busy||past.length>=2||!game.hand[k])return
  selected=selected===k?null:k;inspect=-1;hovered=null
  tune(selected===null?[360,260]:[495,660]);refresh()
}
function drop(){
  flight?.el.remove();flight=null;held=null
}
function cancel(){
  if(busy)return
  drop();focus=inspect=-1;selected=hovered=null;refresh()
}
function move(x,y,r,k,angle=0){
  const el=flight.el
  el.style.transform=`translate(-50%,-50%) translate(${x}px,${y}px) perspective(640px) rotateX(${angle}deg) rotate(${r}deg) scale(${k})`
  Object.assign(flight,{x,y,k,r})
}
function lift(slot,id){
  const el=document.createElement('div')
  el.className='piece flying';el.innerHTML=face(book[id]);el.setAttribute('aria-hidden','true')
  const src=hand.children[slot]?.getBoundingClientRect(),rect=board.getBoundingClientRect()
  el.style.width=hand.children[0].offsetWidth+'px'
  document.body.append(el);flight={el,slot}
  if(src)move(src.left+src.width/2,src.top+src.height/2,0,1)
  else move(rect.x+.715*rect.width,rect.y+.28*rect.height,6,.56)
}
function aim(i){
  focus=i
  for(let j=0;j<4;j++)targets.children[j].classList.toggle('hot',j===i)
  if(reduced.matches)draw()
}
for(let i=0;i<4;i++){
  const b=document.createElement('button');b.className='piece';b.dataset.slot=i
  b.style.cssText=`--tilt:${(i-1.5)*4}deg;--dy:${Math.abs(i-1.5)*1.6}%`
  b.onclick=()=>{if(!skipClick)select(i)}
  b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!b.disabled&&!busy&&!held&&selected===null){hovered=i;caption()}}
  b.onpointerleave=()=>{hovered=null;caption()}
  hand.append(b)
  const lane=document.createElement('button')
  lane.className='target';lane.dataset.lane=i
  lane.onpointerenter=()=>aim(i);lane.onpointerleave=()=>aim(-1)
  lane.onclick=()=>{if(selected!==null)commit(i);else{inspect=inspect===i?-1:i;refresh()}}
  targets.append(lane)
}
hand.onpointerdown=e=>{
  const el=e.target.closest('.piece')
  if(!el||el.disabled||busy||!e.isPrimary||e.button!==0)return
  el.setPointerCapture(e.pointerId)
  held={id:e.pointerId,slot:+el.dataset.slot,x:e.clientX,y:e.clientY}
}
function laneAt(e){
  const label=document.elementFromPoint(e.clientX,e.clientY)?.closest('.target')
  return label?Number(label.dataset.lane):scene.rig.hit(e.clientX,e.clientY)
}
hand.onpointermove=e=>{
  if(!held||e.pointerId!==held.id||busy)return
  if(!flight&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>8){
    selected=held.slot;inspect=-1;lift(selected,game.hand[selected]);tune([495,660]);refresh()
  }
  if(flight){move(e.clientX,e.clientY-20,-6,1);aim(laneAt(e))}
}
hand.onpointerup=e=>{
  if(!held||e.pointerId!==held.id)return
  held=null
  if(!flight)return
  skipClick=true;setTimeout(()=>skipClick=false,0)
  const lane=laneAt(e)
  if(lane<0)cancel()
  else commit(lane)
}
hand.onpointercancel=()=>{if(held)cancel()}
function commit(i){
  if(selected===null||busy||past.length>=2)return
  const id=game.hand[selected]
  drop()
  past.push(game)
  const after=order(game,0,i,id)
  animate({kind:'play',lane:i,side:0,id,after},()=>{game=after;refresh()})
}
function animate(event,done){
  selected=hovered=null;focus=inspect=-1
  const duration=reduced.matches?155:event.kind==='play'?2250:1620
  const token=busy={...event,time:performance.now(),duration,phase:0}
  refresh()
  token.finish=()=>{
    if(busy!==token)return
    drop();busy=null;done()
  }
  token.timer=setTimeout(token.finish,duration)
}
function draw(now=performance.now()){
  if(!scene)return
  if(busy){
    const a=busy,q=a.phase=sat((now-a.time)/a.duration)
    if(q>.405&&!a.heard){
      a.heard=true
      tune(a.kind==='play'?[275,415,550,830]:[170,94,64],.22)
    }
  }
  const action=reduced.matches?null:busy
  scene.render(game,reduced.matches?1:now/1000,action,selected!==null,focus)
  if(!action)placeLanes(targets,scene.rig.project,board.clientWidth,board.clientHeight)
}
function loop(t){
  if(!board.isConnected)return
  if(shade.hidden&&(busy||scene.rig.moving()||!reduced.matches&&t-last>=32)){draw(t);last=t}
  requestAnimationFrame(loop)
}
$('#undo').onclick=()=>{
  if(!past.length||busy)return
  game=past.pop();cancel();tune([330,220])
}
$('#go').onclick=()=>{
  if(busy||held||game.winner)return
  cancel();past=[]
  const after=reply(game),move=after.plays.at(-1)
  const reverse=!scene.rig.facingRival()
  const terrain=after.plays.filter(m=>['volcano','tower','school','castle'].includes(m.id)).map(m=>m.lane)
  function battle(lane){
    if(lane<4)animate({kind:'battle',lane,reverse,terrain},()=>battle(lane+1))
    else{
      game=finish(game);scene.rig.round(game.round,reduced.matches);refresh()
      if(game.winner){tune([392,494,587,784],.34);dialog('result')}
      else tune([330,494,660])
    }
  }
  animate({...move,kind:'play',after},()=>{game=after;battle(0)})
}
function close(){
  if(shade.hidden||dialogMotion.playbackRate<0)return
  shade.classList.add('closing');main.inert=false;dialogMotion.reverse()
}
function dialog(kind){
  const opening=shade.hidden,help=kind==='help',end=kind==='result'
  if(opening)cancel()
  if(busy&&!busy.paused){
    clearTimeout(busy.timer)
    busy.paused=performance.now()
  }
  $('#title').textContent=help?'How to play':end?game.winner:'Start over?'
  $('#copy').innerHTML=help?`<p>House rules and original illustrations. The deck uses creatures, spells, buildings and terrain. Played cards stay on the felt until the round ends. Score the most points over five rounds. You’re <b class="blue">blue</b>. Your rival is <b class="red">gold</b>.</p>
  <p>Play up to two cards. Tap a card and choose a lane, or drag it onto the board. The numbers show the strength you’ll have after the play. Tap a lane with no card selected to inspect it.</p>
  <p>Press <b>Fight</b>. Your rival counters with one card. The stronger side in each lane earns a point. Ties earn nothing.</p>
  <p>Armies change every round. Towers last two rounds. East and West count as neighbors.</p>
  <label id="follow"><input type="checkbox" ${follow?'checked':''}> Follow cards and battles</label>
  <p>Drag to orbit. Shift-drag or use the arrow keys to pan. On touchscreens, move two fingers to pan or pinch to zoom. A scroll wheel zooms too.</p>
  <p>Tap the camera or press C to cycle through six views. Press Home to reset.</p><p>Use 1–4 to pick a card, A–D to place it, Escape to cancel and Space to fight.</p>`:end?`<div class="tally"><span class="blue">You <b>${game.score[0]}</b></span><span class="red">Rival <b>${game.score[1]}</b></span></div><p>${game.score[0]===game.score[1]?'Five rounds and still tied. One more match?':game.score[0]>game.score[1]?'Your rival would like to blame the shuffle.':'Your rival is already shuffling for a rematch.'}</p>`:'<p>Leave this match and return to round one?</p>'
  $('footer').innerHTML=(help||end?'':'<button id="stay">Keep playing</button>')+`<button class="strong">${help?'Got it':end?'Play again':'Restart'}</button>`
  if(help)$('#follow input').onchange=e=>{
    follow=e.target.checked;scene.rig.setFollow(follow)
    try{localStorage.setItem('follow-camera',follow?'on':'off')}catch{}
  }
  shade.classList.toggle('result',end)
  shade.hidden=false;main.inert=true;shade.classList.remove('closing')
  if(opening){
    dialogMotion=$('section').animate([{transform:'translateY(10px) scale(.96)',opacity:0},{transform:'none',opacity:1}],{duration:reduced.matches?1:155,easing:'ease-out',fill:'both'})
    dialogMotion.onfinish=()=>{
      if(dialogMotion.playbackRate>=0)return
      shade.hidden=true;main.inert=false
      if(busy?.paused){
        busy.time+=performance.now()-busy.paused
        busy.paused=null
        busy.timer=setTimeout(busy.finish,busy.duration-(performance.now()-busy.time))
      }
    }
  }else if(dialogMotion.playbackRate<0)dialogMotion.reverse()
  if($('#stay'))$('#stay').onclick=close
  $('.strong').onclick=()=>{
    if(!help){
      clearTimeout(busy?.timer);busy=null;past=[];game=begin();cancel()
    }
    close()
  }
  $('.strong').focus({preventScroll:true})
}
shade.onclick=e=>{if(e.target===shade&&!game.winner)close()}
$('#help').onclick=()=>dialog('help')
$('#again').onclick=()=>dialog('again')
document.addEventListener('keydown',e=>{
  if(window.startTable||!scene||e.metaKey||e.altKey||e.ctrlKey)return
  if(!window.startTable&&shade.hidden&&!busy&&!held&&e.key.startsWith('Arrow')){
    e.preventDefault()
    const dx=Number(e.key==='ArrowLeft')-Number(e.key==='ArrowRight')
    const dy=Number(e.key==='ArrowUp')-Number(e.key==='ArrowDown')
    scene.rig.pan(dx*24,dy*24);labelView('Pan');draw();return
  }
  if(e.repeat)return
  wake()
  if(e.key==='Escape'){if(!game.winner){if(shade.hidden)cancel();else close()}return}
  if(e.key==='?'&&!game.winner){dialog('help');return}
  if(!shade.hidden||busy||held)return
  if(e.key==='Home')view(true)
  if(e.key.toLowerCase()==='c'&&!e.shiftKey&&selected===null){view();return}
  if(/^[1-4]$/.test(e.key))select(+e.key-1)
  if(/^[a-d]$/i.test(e.key))commit(e.key.toLowerCase().charCodeAt(0)-97)
  if(e.code==='Space'&&(!e.target.closest('button')||e.target.closest('.piece,.target'))){e.preventDefault();$('#go').click()}
})
window.addEventListener('resize',()=>{scene?.resize();draw()})
const pointers=new Map()
function labelView(name){
  $('#viewName').textContent=name+' · Reset'
  $('#viewName').hidden=name==='Table'
}
function view(reset=false){
  if(window.startTable||busy||held)return
  labelView(reset?scene.rig.change(0,reduced.matches):scene.rig.next(reduced.matches))
  draw()
}
$('#camera').onclick=()=>view()
$('#viewName').onclick=()=>view(true)
board.oncontextmenu=e=>e.preventDefault()
board.onpointerdown=e=>{
  if(busy||held||pointers.size>=2)return
  board.setPointerCapture(e.pointerId)
  const pan=e.shiftKey||e.button!==0
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,pan,move:pan})
  if(pointers.size===2)for(const ptr of pointers.values())ptr.move=true
}
board.onpointermove=e=>{
  const ptr=pointers.get(e.pointerId)
  if(busy)return
  if(!ptr){if(selected!==null)aim(laneAt(e));return}
  const x=e.clientX,y=e.clientY,dx=x-ptr.x,dy=y-ptr.y
  if(window.startTable)return
  if(!ptr.move&&Math.hypot(dx,dy)<5)return
  const pair=pointers.size===2
  if(pair){
    const other=Array.from(pointers.values()).find(p=>p!==ptr)
    const span=(a,b)=>Math.max(12,Math.hypot(a-other.x,b-other.y))
    scene.rig.zoom(1000*Math.log(span(ptr.x,ptr.y)/span(x,y)))
    scene.rig.pan(dx/2,dy/2)
  }else if(ptr.pan)scene.rig.pan(dx,dy)
  else scene.rig.orbit(dx,dy)
  Object.assign(ptr,{x,y,move:true})
  labelView(ptr.pan||pair?'Pan':'Orbit');draw()
}
board.onpointerup=e=>{
  const ptr=pointers.get(e.pointerId)
  pointers.delete(e.pointerId)
  if(!ptr||ptr.move||busy)return
  const i=laneAt(e)
  if(i>=0)targets.children[i].click()
  else cancel()
}
board.onlostpointercapture=board.onpointercancel=e=>pointers.delete(e.pointerId)
board.onwheel=e=>{
  e.preventDefault()
  if(busy||window.startTable)return
  scene.rig.zoom(e.deltaY);labelView('Orbit');draw()
}
scene=display(board,()=>{
  main.inert=false;main.classList.add('ready')
  $('#loading').remove()
  $('#camera').disabled=false
  delete window.startTable
  draw()
  requestAnimationFrame(loop)
})
scene.rig.setFollow(follow)
window.startTable=source=>scene.start(source)
$('#camera').disabled=true
volume();refresh()
