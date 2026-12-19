import {cities,goal,tick,tap,time,beat,target,arrival,windowMs,stamp,distance,sports,symbols} from './engine.js'
const palette=['#43cbff','#ffbd42','#4df0b6']
export function runGame({root,g,icon,flag,cover,peer,tone,checkpoint,pause,help,onEnd}){
 const j=g.stage,c=cities[g.city],accent=palette[j],n=j===0?2:3
 const labels=j===0?['Левая','Правая']:['Лево','Центр','Право']
 const symbol=symbols[j],leg=c.legs[j]
 const signs=['Гребок в светлой зоне','Лови молнию, объезжай барьеры','Заполни пробел в нижнем ряду']
 root.innerHTML=`<div class="game s${j}"><div class="skyline">${cover(g.city)}</div>
 <div class="cab">
 <div class="hud"><div><strong>${flag(g.city)}${c.name}</strong><small>${sports[j]} · ${j+1} / 3</small></div><b id="watch"></b><button class="pause mini" data-do="pause" aria-label="Пауза">${icon('pause',24)}</button></div>
 <div class="ribbon">${icon(symbol,32)}<div class="metric"><div><b id="metres"></b><span>${distance(leg)}</span></div><div class="meter"><div id="fill"></div></div></div></div>
 ${peer}
 <div class="raceStats"><span id="points"></span><b id="combo"></b><span id="countLabel"></span></div>
 <div class="radar"><canvas aria-label="${help}" id="field"></canvas><div class="callout" id="call"></div></div>
 <div class="hint">${signs[j]}</div>
 <div id="pads">${labels.map((s,i)=>`<button data-lane="${i}"><strong>${s}</strong><kbd>${i+1}</kbd></button>`).join('')}</div>
 </div></div>`
 const $=id=>document.getElementById(id),can=$('field'),ctx=can.getContext('2d'),pads=$('pads'),call=$('call')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let W,H,track,hitY,frame,old=performance.now(),saveAt=old,ended=false,flashes=[],bursts=[],rider=g.lane,now=old
 const size=()=>{
  const b=can.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2.4)
  W=b.width;H=b.height;can.width=Math.round(W*ratio);can.height=Math.round(H*ratio)
  ctx.setTransform(ratio,0,0,ratio,0,0)
  track=W/n;hitY=H*.81
 }
 size()
 const observer=new ResizeObserver(size);observer.observe(can)
 const nice=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s}
 function stats(){
  nice('points',g.score.toLocaleString('ru')+' очк.')
  nice('metres',distance(leg*g.hits/goal(g)));nice('countLabel',g.hits+' / '+goal(g))
  nice('combo',g.combo>=2?'Серия ×'+g.combo:'')
  $('fill').style.width=(g.hits/goal(g)*100)+'%'
  if(j===1)[...pads.children].forEach((el,i)=>el.classList.toggle('picked',i===g.lane))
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
  if(e.steer){stats();tone(260+e.lane*40,.06);return}
  const x=(e.lane+.5)*track
  if(e.ok){
   tone(490+Math.min(g.combo,12)*33,.14)
   message((e.perfect?'Отлично!  ':'')+'+'+e.pts)
   if(!reduced)for(let k=0;k<16;k++)bursts.push({x,y:hitY,dx:Math.random()*180-90,dy:-Math.random()*165-20,t:now})
  }else{message('Промах  +1 с',true);tone(132,.19)}
  flashes.push({lane:e.lane,t:now,ok:e.ok,y:hitY*(1-(arrival(g,g.at-1)-g.clock)/2380)})
  stats();checkpoint(false)
 }
 function input(i){
  if(ended||i<0||i>=n)return
  pads.children[i].animate([{filter:'brightness(1.7)'},{filter:'brightness(1)'}],{duration:160})
  event(tap(g,i))
 }
 function key(e){
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==='Space'||e.code==='Escape'){e.preventDefault();pause();return}
  let l={'1':0,'2':1,'3':2,ArrowLeft:0,ArrowRight:n-1,ArrowDown:1,KeyA:0,KeyS:1,KeyD:n-1}[e.code]??(Number(e.key)-1)
  if(Number.isInteger(l)&&l>=0&&l<n){e.preventDefault();input(l)}
 }
 window.addEventListener('keydown',key)
 can.onpointerdown=e=>{e.preventDefault();input(Math.floor((e.clientX-can.getBoundingClientRect().left)/track))}
 pads.onpointerdown=e=>{const el=e.target.closest('button');if(el){e.preventDefault();input(+el.dataset.lane)}}
 pads.onclick=e=>{const el=e.target.closest('button');if(el&&e.detail===0)input(+el.dataset.lane)}
 function rect(x,y,w,h,r,fill,stroke,line=1){
  ctx.beginPath();ctx.roundRect(x,y,w,h,Math.max(0,Math.min(w/2,h/2,r)))
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}
 }
 function gradient(y,h,...colors){
  const grad=ctx.createLinearGradient(0,y,0,y+h)
  colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));return grad
 }
 function trackArt(){
  ctx.clearRect(0,0,W,H)
  ctx.fillStyle=gradient(0,H,'#03152c30','#041329d9','#041127f2');ctx.fillRect(0,0,W,H)
  const speed=reduced?0:g.clock/beat(g)
  const gap=H/7
  for(let i=0;i<n;i++){
   const x=i*track
   ctx.fillStyle=i%2?'#ffffff04':'#0d4f7f22';ctx.fillRect(x,0,track,H)
   for(let k=-2;k<8;k++){
    const y=gap*(k+speed%1)
    ctx.fillStyle=accent+'13';ctx.fillRect(x,y,track,1)
    if(j===0){
     ctx.strokeStyle='#4bbaff27';ctx.lineWidth=1.5;ctx.beginPath()
     for(let q=0;q<track;q+=3){const a=Math.cos(q*.07+speed*3+k)*4;ctx.lineTo(x+q,y+12+a)}ctx.stroke()
    }
   }
   if(i){ctx.fillStyle=accent+'49';ctx.fillRect(x-1,0,2,H)}
   if(j===1&&i){for(let k=-1;k<11;k++)rect(x-2,(k+speed*2%1)*H/10,4,H/20,2,'#dbeaff90')}
  }
  const span=j===0?windowMs(g)*hitY/2380:12
  ctx.fillStyle=accent+'22';ctx.fillRect(0,hitY-span,W,span*2)
  ctx.shadowBlur=10;ctx.shadowColor=accent;ctx.fillStyle=accent
  ctx.fillRect(0,hitY-span,W,2);ctx.fillRect(0,hitY+span-2,W,2);ctx.shadowBlur=0
  if(j===0)for(let i=0;i<n;i++)rect(i*track+9,hitY-span+6,track-18,span*2-12,9,null,accent+'55',2)
  flashes=flashes.filter(f=>now-f.t<260)
  for(const f of flashes){
   if(j===2&&f.ok){
    let u=(now-f.t)/260
    ctx.globalAlpha=Math.max(0,1-u)
    for(let k=0;k<3;k++)chip(k,f.y+(k===f.lane?(hitY-f.y)*Math.max(0,1-5*u):0),2,true)
    ctx.globalAlpha=1
   }
   ctx.globalAlpha=(1-(now-f.t)/260)*.32;ctx.fillStyle=f.ok?accent:'#ff3046';ctx.fillRect(f.lane*track,0,track,H);ctx.globalAlpha=1}
 }
 function chip(i,y,type,lit){
  const x=(i+.5)*track,w=track*.83,h=Math.min(56,H*.128),top=y-h/2
  const colors=type===0?['#50e0ff','#199df7','#0d5fbf']:type===1?['#ffdc67','#ffb125','#e47911']:type===2?['#73ffde','#1cce9b','#098971']:['#fb766c','#d73e50','#88132d']
  ctx.save();ctx.translate(x,y)
  ctx.shadowBlur=lit?18:6;ctx.shadowColor=colors[1]
  rect(-w/2,-h/2+4,w,h,9,colors[2]);ctx.shadowBlur=0
  rect(-w/2,-h/2,w,h,9,gradient(-h/2,h,...colors),'#ffffff85',1.5)
  rect(-w/2+4,-h/2+4,w-8,h*.26,5,'#ffffff2e')
  ctx.strokeStyle='#f4fdff';ctx.fillStyle='#fffeff';ctx.lineWidth=3.5;ctx.lineCap='round'
  ctx.scale(Math.min(1,h/45),Math.min(1,h/45))
  if(type===0){
   for(const a of [-4,5]){ctx.beginPath();ctx.moveTo(-20,a);ctx.bezierCurveTo(-12,a-9,-6,a+9,1,a);ctx.bezierCurveTo(8,a-9,13,a+9,20,a);ctx.stroke()}
  }else if(type===1){
   ctx.fillStyle='#5e3607';ctx.fill(new Path2D('M4 -16 L-12 2 H-3 L-5 16 L12 -3 H3Z'))
  }else if(type===3){
   ctx.beginPath();ctx.moveTo(-8,-8);ctx.lineTo(8,8);ctx.moveTo(-8,8);ctx.lineTo(8,-8);ctx.stroke()
  }else{
   for(let k=-1;k<=1;k++){rect(k*15-5,-6,10,12,2,'#0b6958aa')}
  }
  ctx.restore()
 }
 function moving(){
  for(let k=6;k>=0;k--){
   if(k>=goal(g)-g.hits)continue
   const idx=g.at+k,dt=arrival(g,idx)-g.clock,lane=target(g,idx)
   const y=hitY*(1-dt/2380)
   if(y< -40)continue
   ctx.globalAlpha=Math.min(1,Math.max(.15,(y+30)/100))*(k===0?1:.73)
   if(j===0)chip(lane,y,0,k===0)
   if(j===1)for(let q=0;q<3;q++)chip(q,y,q===lane?1:3,k===0)
   if(j===2)for(let q=0;q<3;q++){
    if(q!==lane)chip(q,y,2,k===0)
    else{ctx.setLineDash([6,5]);rect(q*track+track*.085,y-Math.min(28,H*.064),track*.83,Math.min(56,H*.128),9,accent+'18',accent,2);ctx.setLineDash([])}
   }
   ctx.globalAlpha=1
  }
  if(j===1){
   rider+=(g.lane-rider)*.32
   ctx.save();ctx.translate((rider+.5)*track,hitY+9);ctx.scale(.95,.95)
   ctx.shadowBlur=17;ctx.shadowColor='#ffc344'
   rect(-5,-33,10,69,5,'#071424','#e4f2ff',2);ctx.shadowBlur=0
   rect(-20,-14,40,6,3,'#fdffff');rect(-17,-12,7,23,4,'#ffb084');rect(10,-12,7,23,4,'#ffb084')
   rect(-12,-7,24,33,10,'#ff9b17','#fff5cd',2);rect(-10,-19,20,24,11,'#172443','#fff',2);rect(-3,-18,6,19,3,'#ffd547');ctx.restore()
  }
  bursts=bursts.filter(b=>now-b.t<510)
  for(const b of bursts){
   const t=(now-b.t)/510
   ctx.globalAlpha=1-t;ctx.fillStyle=t<.18?'white':accent;ctx.fillRect(b.x+b.dx*t,b.y+b.dy*t+t*t*140,5,5)
  }
  ctx.globalAlpha=1
 }
 function render(t){
  if(ended)return
  now=t;const d=Math.min(140,Math.max(0,t-old));old=t
  event(tick(g,d));if(ended)return
  nice('watch',stamp(time(g)));trackArt();moving()
  if(t-saveAt>=700){checkpoint(false);saveAt=t}
  frame=requestAnimationFrame(render)
 }
 function stop(){
  ended=true;cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('keydown',key)
 }
 stats();checkpoint(false);frame=requestAnimationFrame(render)
 return stop
}
