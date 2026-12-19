import {workouts,active} from './workouts.js'
import {runnerArt} from './run.js'
import {coachName,coachPic,sprite} from './hub.js'
import {sportsArt} from './sport.js'
import {cities,goal,tick,tap,time,beat,target,arrival,windowMs,cueForRun,accelerate,zone,stamp,distance,sports,symbols} from './engine.js'
const palette=['#43cbff','#ffbd42','#4df0b6']
export function runGame({root,g,icon,flag,cover,peer,tone,kit,checkpoint,pause,help,onEnd}){
 const j=g.stage,c=cities[g.city],accent=palette[j],n=j===0?2:3
 const labels=j===0?['Левая','Правая']:j===1?['Педаль']:['Слева','Центр','Справа']
 const symbol=symbols[j],leg=g.drill?([150,5000,1000][j]*(g.effort?2:1)):c.legs[j]
 const signs=['Жми на зелёный круг','Зажми для разгона, отпусти для наката','Ищи свободную дорожку']
 root.innerHTML=`<div class="game s${j}"><div class="skyline">${cover(g.city)}</div>
 <div class="cab">
 <div class="hud"><div><strong>${g.drill?(workouts[j][g.plan]?.name??'Тренировка'):flag(g.city)+c.name}</strong><small>${sports[j]} · ${g.drill?(g.effort?'Интервалы':'Легко'):(j+1)+' / 3'}</small></div><b id="watch"></b><button class="pause mini" data-do="pause" aria-label="Пауза">${icon('pause',24)}</button></div>
 <div class="ribbon">${icon(symbol,32)}<div class="metric"><div><b id="metres"></b><span>${distance(leg)}</span></div><div class="meter"><div id="fill"></div></div></div></div>
 ${peer}
 <div class="raceStats"><span id="points"></span><b id="combo"></b><span id="countLabel"></span></div>
 <div class="radar"><canvas aria-label="${help}" id="field"></canvas><div class="callout" id="call"></div></div>
 <div class="actionsLive"><div class="liveCoach">${coachPic()}<div><b>${coachName}</b><div id="coachWord">${signs[j]}</div></div></div>
 <button id="sprint" aria-label="Банан · Ускорение" title="Банан · два удачных действия с двойной дистанцией (B)">${sprite(3)}<span><b id="boostTitle">Ускорение</b><small id="boostInfo">Дважды ×2</small></span></button></div>
 <div id="pads">${labels.map((s,i)=>`<button data-lane="${i}"><strong>${s}</strong><kbd>${j===1?'Пробел':i+1}</kbd></button>`).join('')}</div>
 </div></div>`
 const $=id=>document.getElementById(id),can=$('field'),ctx=can.getContext('2d',{alpha:false}),pads=$('pads'),call=$('call')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let W,H,track,frame,old=performance.now(),saveAt=old,ended=false,pressed=false
 let demo=!!(j===2&&g.drill&&g.at===0&&g.clock<1150)
 if(demo)g.clock=1000
 const runner=j===2?runnerArt(ctx,g,kit,reduced):null
 const boost=$('sprint')
 function power(){
  if(ended)return
  if(j===1)rideTo(performance.now())
  if(ended||!accelerate(g))return
  checkpoint(false);tone(950);message('Банан! Дистанция ×2');stats()
 }
 boost.onclick=power
 const art=sportsArt(ctx,g,kit,reduced)
 const size=()=>{
  const b=can.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2)
  W=b.width;H=b.height;can.width=Math.round(W*ratio);can.height=Math.round(H*ratio)
  ctx.setTransform(ratio,0,0,ratio,0,0)
  track=W/n
 }
 size()
 const observer=new ResizeObserver(size);observer.observe(can)
 const nice=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s}
 function stats(){
  boost.disabled=g.boost!==0
  root.firstElementChild.classList.toggle('power',g.boost>0)
  nice('boostTitle',g.boost>0?'Разгон ×2':g.boost===0?'Ускорение':'Банан съеден')
  nice('boostInfo',g.boost===0?'Дважды ×2':g.boost===1?'Ещё одно действие':g.boost===2?'Ещё два действия':'На этом этапе')
  nice('points',g.score.toLocaleString('ru')+' очк.')
  nice('metres',distance(leg*g.hits/goal(g)));nice('countLabel',g.hits+' / '+goal(g))
  nice('combo',g.combo>=2?'Серия ×'+g.combo:'')
  $('fill').style.width=(g.hits/goal(g)*100)+'%'

 }
 function message(s,bad=false){
  call.textContent=s;call.style.color=bad?'#ff8b89':accent
  call.getAnimations().forEach(x=>x.cancel())
  call.animate([{opacity:1,transform:'translate(-50%,0)'},{opacity:0,transform:'translate(-50%,-26px)'}],{duration:760,easing:'ease-in',fill:'forwards'})
 }
 function event(e){
  if(!e||ended)return
  if(e.end){stop();onEnd();return}
  if(e.early){message('Чуть позже',true);return}

  runner?.event(e)
  if(e.ok){
   tone(490+Math.min(g.combo,12)*33,.14)
   message(e.step===2?'Дистанция ×2!':g.combo===5?['Как торпеда!','Держи колесо!','Ноги вспомнили!'][j]:g.combo===10?['Утки в шоке!','Ветер сдался!','Шнурки в огне!'][j]:(e.perfect?'Отлично!  ':'')+'+'+e.pts)
  }else{message(j===1?'Перекрут  +1 с':'Промах  +1 с',true);tone(132,.19)}
  stats();checkpoint(false)
 }
 function input(i){
  if(ended||i<0||i>=n)return
  pads.children[i].animate([{filter:'brightness(1.7)'},{filter:'brightness(1)'}],{duration:160})
  if(demo&&i!==target(g)){message('Ищи галочку',true);return}
  demo=false
  event(tap(g,i))
 }
 // Integrate the pedal up to its actual press/release, even on slow displays.
 let lastRide=old
 function rideTo(t){
  if(ended||t<=lastRide)return
  let ms=Math.min(1800,Math.round(t)-Math.round(lastRide));lastRide=t
  while(!ended&&ms>0){
   const step=Math.min(ms,20);ms-=step
   event(tick(g,step,pressed))
  }
 }
 function pedal(down){
  rideTo(performance.now())
  pressed=down
 }
 function key(e){
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==='KeyB'){e.preventDefault();power();return}
  if(j===1&&['Space','Digit1','ArrowUp'].includes(e.code)){e.preventDefault();pedal(true);return}
  if(e.code==='Space'||e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause();return}
  if(j===1)return
  let l={'1':0,'2':1,'3':2,ArrowLeft:0,ArrowRight:n-1,ArrowDown:1,KeyA:0,KeyS:1,KeyD:n-1}[e.code]??(Number(e.key)-1)
  if(Number.isInteger(l)&&l>=0&&l<n){e.preventDefault();input(l)}
 }
 window.addEventListener('keydown',key)
 const release=e=>{if(!e.code||['Space','Digit1','ArrowUp'].includes(e.code))pedal(false)}
 if(j===1){
  for(const el of [pads,can]){
   el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);pedal(true)}
   el.onlostpointercapture=el.onpointercancel=el.onpointerup=release
  }
  window.addEventListener('keyup',release)
  window.addEventListener('blur',release)
 }else{
 can.onpointerdown=e=>{
  e.preventDefault()
  const b=can.getBoundingClientRect(),x=e.clientX-b.left
  input(j===2?runner.laneAt(x/b.width,(e.clientY-b.top)/b.height):Math.floor(x/track))
 }
 pads.onpointerdown=e=>{const el=e.target.closest('button');if(el){e.preventDefault();input(+el.dataset.lane)}}
 pads.onclick=e=>{const el=e.target.closest('button');if(el&&e.detail===0)input(+el.dataset.lane)}
 }
 function coach(){
  let line
  if(j===0){
   const on=Math.abs(arrival(g,g.at)-g.clock)<=windowMs(g)
   line=(on?'Жми ':active(g)&&g.plan===1&&g.at%2?'Ещё раз · ':'Приготовься · ')+(target(g)?'справа':'слева')
  }else if(j===1){
   const [lo,hi]=zone(g)
   line=g.speed<lo*100?'Зажми педаль':g.speed>hi*100?'Отпусти педаль':pressed?'Отпусти у края зоны':'Поддай у нижнего края'
  }else{
   const q=cueForRun(g)
   line=q.canTap?['Жми «Слева»','Жми «Центр»','Жми «Справа»'][q.lane]:'Жди новую галочку'
  }
  nice('coachWord',line+(demo?' · без таймера':''))
 }
 function render(t){
  if(ended)return
  const d=Math.min(140,Math.max(0,t-old));old=t
  if(j===1)rideTo(t)
  else if(!demo)event(tick(g,d,pressed))
  if(ended)return
  coach()
  nice('watch',demo?'Проба':stamp(time(g)))
  if(j===0)art.swim(W,H,pads)
  else if(j===1){
   art.bike(W,H,pressed,pads,d)
   const f=Math.min(1,(g.hits+Math.min(g.boost>0?2:1,goal(g)-g.hits)*g.roll/beat(g))/goal(g))
   $('fill').style.width=f*100+'%';nice('metres',distance(leg*f))
  }else runner.draw(W,H,pads,d,demo)
  if(!demo&&t-saveAt>=700){checkpoint(false);saveAt=t}
  frame=requestAnimationFrame(render)
 }
 function stop(){
  ended=true;cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('keydown',key);window.removeEventListener('keyup',release);window.removeEventListener('blur',release)
 }
 stats();checkpoint(false);frame=requestAnimationFrame(render)
 return stop
}
