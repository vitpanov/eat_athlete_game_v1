import {active,slopeAt} from './workouts.js'
import {cueForRun,windowMs,runLead} from './engine.js'

// A three-lane course. The canvas and taps share one perspective projection.
export function runnerArt(ctx,g,kit,reduced){
 const backdrop=new Image();backdrop.src='/destinations.webp'
 const clamp=(v,l=0,r=1)=>Math.min(r,Math.max(l,v))
 const stripe=kit==='violet'?'#dca2ff':kit==='sunset'?'#ff7754':'#ffd044'
 const tau=2*Math.PI
 let tilt=0
 let lane=g.lane,move=0,phase=0,shake=0,gate=null
 const horizon=()=>.18-tilt*.007
 const widthAt=y=>.52+.58*clamp((y-horizon())/(.96-horizon()))
 const xAt=(x,y)=>.5+(x-1)*widthAt(y)/3
 function laneAt(x,y){return clamp(Math.floor(1.5+(x-.5)*3/widthAt(y)),0,2)}
 function stroke(c,n,...p){
  ctx.strokeStyle=c;ctx.lineWidth=n;ctx.beginPath()
  p.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke()
 }
 function polygon(c,...p){
  ctx.fillStyle=c;ctx.beginPath()
  p.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.fill()
 }
 function disk(c,x,y,rx,ry=rx){
  ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,tau);ctx.fill()
 }
 function box(c,x,y,w,h,r=0){
  ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
 }
 function gradient(h,...colors){
  const grad=ctx.createLinearGradient(0,0,0,h)
  colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));return grad
 }
 function barrier(x,y,w){
  ctx.save();ctx.translate(x,y);ctx.scale(w/100,w/100)
  disk('#04132466',0,1,50,5)
  for(const s of [-1,1]){
   box('#e4e9f2',s*32-3,-32,6,32,1)
   box('#071933',s*32-11,-4,22,6,2)
  }
  box('#a3292a',-48,-32,96,23,4);box('#fff7e2',-48,-35,96,21,3)
  for(let i=0;i<4;i++){
   const k=-48+23*i
   polygon('#ff5033',[k,-14],[k+10,-35],[k+21,-35],[k+11,-14])
  }
  for(const x of [-32,32]){
   disk('#ff6433',x,-40,6);disk('#ffdc78',x,-41,3.8)
  }
  ctx.restore()
 }
 function runner(x,y,scale,fast){
  const step=Math.sin(phase),lift=Math.abs(Math.cos(phase))
  const navy='#0a1a34',edge='#85a3c7',skin='#ee955e'
  ctx.save()
  ctx.translate(x,y);ctx.scale(scale,scale)
  disk('#050f2999',0,1,27-3*lift,6)
  ctx.translate(0,-lift*4)
  // Articulated rear view. Opposite arms and legs, bent knees and lifted heels.
  for(const side of [-1,1]){
   const k=step*side,leg=side*7,dx=side*2*Math.cos(phase)
   const hip=[leg,-49],knee=[leg+dx,-28-k*4],ankle=[leg-dx,-7-20*Math.max(0,-k)-6*Math.max(0,k)]
   stroke('#1b2b47',13,hip,knee);stroke('#35516e',2,[leg+side*5,-47],[leg+dx+side*5,knee[1]])
   stroke(skin,8,knee,ankle);stroke('#fff5cf',8,[ankle[0],ankle[1]-5],ankle)
   disk('#061c36',ankle[0],ankle[1]+3,6,7)
   disk(fast?'#fff574':stripe,ankle[0],ankle[1]+4,5,5)
   stroke('#60471b',1.5,[ankle[0]-3,ankle[1]+4],[ankle[0]+3,ankle[1]+4])
   const elbow=[side*(22+4*Math.max(k,0)),-57-8*k]
   stroke(skin,8,[side*15,-68],elbow,[side*20,-63-10*k])
   stroke(navy,11,[side*12,-76],[side*18,-68-3*k])
   stroke(stripe,3,[side*20-4,-67-3*k],[side*20,-70-3*k])
  }
  const shift=Math.sin(phase)*2
  ctx.translate(shift,0)
  polygon(navy,[-12,-41],[-17,-76],[-7,-81],[7,-81],[17,-76],[12,-41])
  polygon('#1e415b',[-12,-43],[-17,-76],[-11,-74],[-6,-45])
  polygon('#29dfcc',[-16,-72],[15,-63],[15,-57],[-15,-67])
  polygon(stripe,[-16,-76],[-11,-78],[15,-68],[15,-64])
  box('#fdffff',-10,-61,20,13,2)
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=navy
  ctx.font='900 10px Tour,Arial';ctx.fillText('73',0,-54)
  stroke('#ce7652',9,[0,-85],[0,-80])
  disk(skin,0,-88,10,9);disk('#341e23',0,-92,10,9)
  stroke('#0c1a34',4,[-10,-91],[10,-91])
  stroke(stripe,3,[-9,-92],[9,-92])
  stroke(edge,1,[-7,-97],[0,-99],[6,-97])
  ctx.restore()
 }
 function event(e){
  if(e.early)return
  if(e.ok)gate={age:0,lane:e.lane,doubled:e.step===2}
  else shake=230
 }
 function draw(w,h,pads,delta,waiting){
  const {lane:free,dt,canTap}=cueForRun(g)
  const fast=g.boost>0,t=reduced?0:delta
  const slope=active(g)?slopeAt(g):0,lead=runLead(g)
  tilt+=(slope-tilt)*(reduced?1:1-Math.exp(-delta/160))
  const top=horizon()
  const p=clamp((lead-dt)/(lead+windowMs(g)))
  const y=top+.14+(.56-top)*p
  lane+=reduced?g.lane-lane:(g.lane-lane)*(1-Math.exp(-delta/60))
  const speed=(fast?1.65:1)*(1-tilt*.043)
  move=(move+t*speed*.002)%1;phase+=t*speed*.010
  shake=Math.max(0,shake-delta)
  ctx.save()
  ctx.lineJoin=ctx.lineCap='round'
  box(gradient(h,'#6eace3','#ffba7d','#255184'),0,0,w,h)
  if(backdrop.naturalWidth){
   const cw=backdrop.width/3,ch=backdrop.height/2
   ctx.drawImage(backdrop,cw*(g.city%3),g.city>2?ch:0,cw,ch,0,0,w,h*.30)
  }
  box(gradient(h*.24,'#05204177','#05204116','#092746'),0,0,w,h*.32)
  box(gradient(h,'#345377','#142d4b','#061a36'),0,h*top,w,h*(1-top))
  const point=(i,y)=>[xAt(i,y)*w,h*y]
  for(let i=0;i<3;i++){
   const valid=canTap&&i===free
   pads.children[i].classList.toggle('picked',valid)
   polygon(valid?'#26ffb52e':i%2?'#ffffff08':'#13244536',point(i-.5,top),point(i+.5,top),point(i+.5,1),point(i-.5,1))
   if(valid)stroke('#61ffd699',2,point(i-.43,y),point(i-.43,.99),point(i+.43,.99),point(i+.43,y))
  }
  for(let i=-.5;i<3;i++){
   const side=i<0||i>2
   if(side)stroke('#e3f4fd',4,point(i,top),point(i,1))
   for(let j=-1;j<10;j++){
    const u=(move+j)/9
    if(u<0)continue
    const a=top+(.99-top)*u**1.25,b=top+(.99-top)*(u+.059)**1.25
    stroke(side?stripe:'#dfffff80',side?6:2+u,point(i,a),point(i,b))
   }
  }
  if(active(g)){
   const green=slope>0?'#ffd36a':slope<0?'#71fdd2':'#eff8ff'
   const label=slope>0?'Подъём  +'+slope+'%':slope<0?'Спуск  '+slope+'%':'Ровно  0%'
   const font=clamp(h*.043,12,17)
   ctx.font='bold '+font+'px Tour,Arial';ctx.textAlign='center';ctx.textBaseline='middle'
   const ww=ctx.measureText(label).width+22
   box('#041a35ed',10,9,ww,font+14,9)
   ctx.fillStyle=green;ctx.fillText(label,10+ww/2,16+font/2)
  }
  if(fast&&!reduced)for(let k=0;k<16;k++){
   const side=k%2?-1:1,yy=((k*.126+move*.2)%1)*h
   const x=(.5+side*(.35+.14*Math.abs(Math.sin(k*4))))*w
   stroke('#ffdb5790',2,[x,yy],[x+side*8,yy+h*.09])
  }
  const scale=Math.min(w/375,h/440)
  stroke('#f2fdff82',2,[0,h*.708],[w,h*.708])
  if(canTap){
   for(let i=0;i<3;i++){
    const [x,pos]=point(i,y)
    if(i===free){
     const r=clamp(21*scale,13,27)
     disk('#4dffc342',x,pos-r,r*(1.34+.09*Math.sin(phase)))
     disk('#40ffb0',x,pos-r,r)
     stroke('#03352d',r*.21,[x-r*.45,pos-r],[x-r*.1,pos-r*.65],[x+r*.45,pos-r*1.35])
    }else barrier(x,pos,Math.min(w*widthAt(y)*.29,h*.31))
   }
  }
  if(gate){
   gate.age+=delta
   const u=clamp(gate.age/370)
   if(!reduced){
    ctx.globalAlpha=1-u
    for(let i=0;i<3;i++)if(i!==gate.lane)barrier(...point(i,.69+.38*u),Math.min(w*.27,h*.31))
    ctx.globalAlpha=1
   }
   if(u===1)gate=null
  }
  const [x,pos]=point(lane,.963)
  runner(x,pos,scale,fast)
  if(shake)box('rgba(240,60,30,'+(shake*.001)+')',0,0,w,h)
  ctx.restore()
 }
 return {draw,event,laneAt}
}
