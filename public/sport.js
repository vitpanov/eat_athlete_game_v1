import {active,swimMotion,coursePosition,interval} from './workouts.js'
import {arrival,target,windowMs,beat,grade,zone} from './engine.js'
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const tau=Math.PI*2
export function sportsArt(ctx,g,kit,reduced){
 const jersey=kit==='violet'?'#dca2ff':kit==='sunset'?'#ff7754':'#ffc533'
 const dark='#071528',skin='#fdad77',light='#ddfbff'
 function stroke(c,n,...pts){
  ctx.strokeStyle=c;ctx.lineWidth=n;ctx.beginPath()
  pts.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke()
 }
 function circ(x,y,r,fill,line,width=2,ry=r){
  ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,tau)
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(line){ctx.strokeStyle=line;ctx.lineWidth=width;ctx.stroke()}
 }
 function caption(x,y,s,c,sz){
  ctx.fillStyle=c;ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='700 '+sz+'px Tour,Arial,sans-serif';ctx.fillText(s,x,y)
 }
 function fill(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function grad(y,h,colors){const f=ctx.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));return f}
 function swim(w,h,pads){
  const t=reduced?0:g.clock/1000*(g.boost>0?1.55:1),b=beat(g),dt=arrival(g,g.at)-g.clock,win=windowMs(g),on=Math.abs(dt)<=win
  const wave=active(g)?swimMotion(g,reduced):null
  const side=target(g),phase=wave?(side+1-dt/interval(g)*(g.plan===1&&g.at%2?2:1))*Math.PI:(g.clock-arrival(g,0))/b*Math.PI
  const m=Math.min(w/375,h/388)
  ctx.lineCap=ctx.lineJoin='round'
  fill(0,0,w,h,grad(0,h,['#0877a6','#075988','#012855','#031c42']))
  for(let i=0;i<36;i++){
   const y=((i/36+t*.115)%1)*h,amp=i%3*3+2
   ctx.beginPath()
   for(let x=-10;x<=w+10;x+=8)ctx.lineTo(x,y+amp*Math.sin(i+x*.037+t)+4*Math.sin(i*7+x*.07+t*2))
   ctx.lineWidth=i%4+1;ctx.strokeStyle=i%4?'#4edffa22':'#02172d24';ctx.stroke()
  }
  for(const x of [w*.045,w*.955]){
   stroke('#032345',2,[x,0],[x,h])
   for(let i=0;i<27;i++)circ(x,((i+t*3)%27)*h/27,m*4,i%3?'#fb983a':'#ffe6c1',null,0,m*5.5)
  }
  if(wave){
   // The surface runs through both hand cues, with a foam edge and a translucent wake.
   for(let band=0;band<3;band++){
    ctx.beginPath()
    for(let x=0;x<=w+7;x+=6){
     const u=(x/w-.21)/.58,dy=wave.bob(u)
     ctx.lineTo(x,h*(.416+dy+.018*band)+Math.sin(u*19+wave.t)*band*1.6)
    }
    ctx.lineWidth=band===0?2:1;ctx.strokeStyle=band===0?'#abf9ffb3':'#94e7ff70';ctx.stroke()
    ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath()
    ctx.fillStyle=grad(h*.27,h*.42,['#62e5ff29','#038bf300']);ctx.fill()
   }
  }
  ctx.save()
  ctx.translate(w*.5,h*(.47+(wave?.bob(.5)??0)*.35))
  ctx.scale(m,m)
  for(let i=0;i<120;i++){
   const side=i%2?1:-1,z=((i/120+t*.7)%1)
   const x=(10+Math.sin(7*i)*16+z*28+14*Math.cos(i))*side,y=z*164-21
   ctx.globalAlpha=(1-z)*.58
   circ(x,y,i%3+1,null,'#83ecff',1)
  }
  ctx.globalAlpha=1
  ctx.rotate(reduced?0:.055*Math.sin(phase))
  // Alternating flutter kick, flexible shoulders, catch, pull and recovery.
  for(const s of [-1,1]){
   const k=reduced?0:s*Math.sin(phase*3)
   const a=[s*9,21],b=[s*10+k*4,58],c=[s*11-k*5,91+k*4]
   stroke(skin,10,b,c,[c[0]+s*4,c[1]+13]);stroke(dark,15,a,b);stroke(jersey,4,[s*4,38],[s*14,38])
   const sn=reduced?s:Math.sin(phase)*s,cs=reduced?0:Math.cos(phase)*s
   const elbow=[s*(32+14*sn),-19-27*cs],hand=[s*(23+18*sn),-24-64*cs]
   stroke('#0123468c',17,[s*21,-16],[elbow[0]+4,elbow[1]+6],[hand[0]+3,hand[1]+8])
   stroke(s<0?'#e98e59':skin,13,[s*20,-18],elbow);stroke(skin,10,elbow,hand)
   circ(hand[0],hand[1],5,'#ffcf99',null,0,9)
   stroke(dark,15,[s*17,-16],[s*25,-20-5*cs])
   if(!reduced)for(let k=0;k<14;k++)circ(hand[0]+18*Math.cos(4*k+t),hand[1]+(k*5+t*105)%32,k%3+1,'#e7fcff88')
  }
  ctx.fillStyle=dark;ctx.fill(new Path2D('M-16 30Q-15 0-25-15Q-22-34 0-28Q22-34 25-15Q15 0 16 30Z'))
  ctx.fillStyle=jersey;ctx.fill(new Path2D('M-22-17Q0-35 22-17L15 10 10-7 0 0-10-7-15 10Z'))
  stroke('#457298',2,[0,-12],[0,20])
  circ(0,-32,14,jersey,'#fff3b3',1.8,16);stroke(dark,4,[-14,-36],[14,-36]);stroke('#ffffcb',2,[-5,-45],[-8,-42])
  ctx.restore()
  const r=Math.min(w*.137,h*.145)
  for(let j=0;j<2;j++){
   const y=wave?h*(.416+wave.bob(j)):h*.36
   const x=w*(j?.79:.21),focus=j===side,ready=focus&&on
   const col=ready?'#56ffbf':focus?'#dcf8ff':'#8dbfdd'
   pads.children[j].classList.toggle('picked',ready)
   pads.children[j].classList.toggle('nextHand',focus)
   ctx.save()
   if(focus){ctx.shadowBlur=21;ctx.shadowColor=ready?'#39ffb5':'#28caff'}
   circ(x,y,r*.79,ready?'#47f7b7':focus?'#02254edb':'#001a384f',col,focus?3:1.5)
   ctx.shadowBlur=0
   if(focus){
    const R=wave?r*(.79+.7*clamp(wave.ring,-.36,1)):r*(.79+.90*clamp(dt/(b*.91),-.4,1.3))
    circ(x,y,R,null,ready?'#f8ffb4':'#78e6ff',3.5)
   }
   caption(x,y,ready?'ЖМИ':j?'П':'Л',ready?dark:col,Math.min(21,r*.49))
   ctx.restore()
  }
  const msg=on?'Гребок!':wave?(g.plan===1?(g.at%2?'Второй':'Первый')+' гребок':wave.label)+' · '+(side?'правая':'левая'):side?'Правая рука':'Левая рука'
  caption(w*.5,h*.85,msg,on?'#54ffbf':'#ecfeff',Math.min(20,h*.079))
  const width=Math.min(w*.56,220)
  fill(w*.5-width/2,h*.925,width,4,'#649bb9')
  fill(w*.5-width/2,h*.925,width*clamp(1-(wave?.ring??dt/b),0,1),4,on?'#4ce6aa':'#d7f7ff')
  return on
 }
 const photo=new Image()
 if(g.stage===1)photo.src='/destinations.webp'
 let offset=0,crank=0
 function bike(w,h,pressed,pads,delta){
  const k=g.speed/100,[lo,hi]=zone(g),valid=k>=lo&&k<=hi
  const steep=grade(g),hill=steep/100,base=h*.455,scale=Math.min(w/350,h/371)
  const hue=valid?'#54f8bd':k>=hi?'#ff897a':'#ffce5a'
  ctx.lineJoin=ctx.lineCap='round'
  fill(0,0,w,h,grad(0,h,['#306ba0','#e98156','#081934','#001027']))
  if(photo.naturalWidth){
   const cw=photo.naturalWidth/3,ch=photo.naturalHeight/2,sz=Math.max(w/cw,h*.56/ch)
   ctx.drawImage(photo,cw*(g.city%3),g.city>2?ch:0,cw,ch,w/2-cw*sz/2,h*.23-ch*sz/2,cw*sz,ch*sz)
   fill(0,0,w,h*.63,grad(0,h*.63,['#021635a8','#081c3222','#001128fa']))
  }
  if(!reduced){offset+=k*delta*(g.boost>0?.010:.006);crank+=pressed?delta*(g.boost>0?.014:.009):0}
  ctx.save();ctx.translate(w*.43,base);ctx.rotate(-Math.atan(hill*2.15))
  fill(-w,-18,w*2,h,'#122845')
  fill(-w,-23,w*2,4,'#eaf3ff');fill(-w,-29,w*2,3,'#6994bf')
  for(let n=-6;n<7;n++){
   const x=n*102-offset%102
   fill(x,-30,5,12,'#cee5fc');fill(x,8,66,3,'#d9efff');fill(x,22,32,1,'#829dc8')
  }
  ctx.scale(scale,scale);ctx.translate(0,-31)
  circ(0,31,104,'#030e25ad',null,0,6)
  // Rotate spoke wheels and solve knee positions from the two pedal endpoints.
  for(const x of [-55,57]){
   circ(x,0,31,'#03162f4d','#020918',7);circ(x,0,33,null,'#c7e4f9',1.5)
   for(let i=0;i<10;i++){let a=tau*i/10+offset/31;stroke('#9fd1ff80',1,[x,0],[x+Math.cos(a)*28,Math.sin(a)*28])}
   circ(x,0,4,'#bad0ec')
  }
  const hip=[-19,-50]
  function leg(side){
   const toe=[-1+side*Math.cos(crank)*15,5+side*Math.sin(crank)*15]
   const dx=toe[0]-hip[0],dy=toe[1]-hip[1],l=Math.hypot(dx,dy),f=Math.sqrt(Math.max(0,36*36-l*l/4))/l
   const knee=[hip[0]+dx/2+dy*f,hip[1]+dy/2-dx*f]
   stroke(side===1?skin:'#c87551',9,knee,toe);stroke(dark,17,hip,knee)
   stroke(jersey,4,[knee[0]-5,knee[1]-3],[knee[0]+3,knee[1]-4])
   stroke(side===1?'white':'#87b1c9',8,[toe[0]-5,toe[1]-2],[toe[0]+9,toe[1]+1])
   stroke('#94abb8',3,[0,5],[toe[0]+6,toe[1]+4])
  }
  leg(-1)
  stroke('#f6b223',5,[-55,0],[-14,-37],[0,5],[-55,0])
  stroke('#ecfaff',6,[-15,-37],[37,-37],[0,5]);stroke('#fff7ee',4,[57,0],[37,-37],[34,-48],[54,-48])
  stroke(dark,5,[-19,-48],[-12,-36]);stroke(dark,7,[-30,-45],[-7,-45]);stroke(dark,7,[48,-47],[62,-47],[59,-37])
  circ(0,5,10,dark,'#9baccd')
  stroke(dark,25,hip,[0,-64],[25,-67])
  stroke(jersey,18,[-12,-58],[4,-68],[26,-70])
  stroke(skin,10,[24,-65],[35,-43],[60,-51])
  stroke(dark,14,[24,-67],[28,-57]);stroke(jersey,6,[25,-65],[29,-59])
  leg(1)
  circ(39,-78,12,skin);circ(38,-84,16,jersey,'#ffebaf',1,11)
  stroke(dark,4,[37,-78],[53,-81]);stroke('#85e9ff',3,[44,-76],[51,-77]);stroke(dark,3,[29,-88],[42,-89])
  ctx.restore()
  fill(0,h*.55,w,h*.45,grad(h*.55,h*.45,['#0f2239','#03112c']))
  const size=Math.max(11,Math.min(17,h*.045))
  if(active(g)){
   const route=g.course.route,at=coursePosition(g)
   let v=0
   const elevations=route.map(a=>(v+=a)),low=Math.min(...elevations),span=Math.max(...elevations)-low||1
   const pts=elevations.map((a,i)=>[w*(.708+i*.028),h*(.135-.096*(a-low)/span)])
   stroke('#081426ad',5,...pts);stroke('#f3faff',2,...pts)
   const left=Math.min(8,Math.floor(at)),u=at-left
   const dot=pts[left].map((x,i)=>x+u*(pts[left+1][i]-x))
   circ(...dot,5,'#ffcb41',dark)
  }
  caption(w*.5,h*.085,(steep>1?'Подъём  +':steep< -1?'Спуск  ':'Ровно  ')+Math.round(steep)+'%','#ffffff',size)
  caption(w*.5,h*.647,k.toFixed(1).replace('.',',')+' км/ч',hue,size*1.72)
  const start=w*.085,len=w*.83,y=h*.788
  const x=v=>start+v/56*len
  const green='#4bf2b2'
  stroke('#345370',12,[start,y],[x(56),y]);stroke('#e55552',12,[x(50),y],[x(56),y])
  fill(x(lo),y-6,len*(hi-lo)/56,12,green)
  for(const v of [0,lo,hi,50])caption(x(v),y-size*1.26,String(v),v===50?'#ff887d':v?green:'#93bbdb',size*.84)
  circ(x(k),y,9,'white',dark,2)
  caption(w/2,h*.913,!valid||k<lo+2||k>hi-2?(k>(lo+hi)/2?'Отпусти педаль':'Зажми педаль'):'Отлично! Держи темп',hue,size*1.06)
  pads.children[0].classList.toggle('picked',pressed)
  return valid
 }
 return {swim,bike}
}
