import {active,scheduled,interval,slopeAt,coursePosition,interpolate} from './workouts.js'
// The race simulation is independent of animation frames and wall time.
// Every opponent gets the same chart. A pause only freezes the local clock.
export const cities=[
 ["Москва","Россия","Спринт","RU",55.7558,37.6173,[750,20000,5000],"Спринт за круассаном"],
 ["Барселона","Испания","Спринт","ES",41.385,2.173,[750,20000,5000],"За чуррос на побережье"],
 ["Стамбул","Турция","Олимпийская","TR",41.008,28.978,[1500,40000,10000],"Олимпийский аппетит"],
 ["Манама","Бахрейн","Половинка","BH",26.223,50.587,[1900,90000,21100],"Половинка с начинкой"],
 ["Пхукет","Таиланд","Половинка","TH",7.88,98.39,[1900,90000,21100],"Манго на финише"],
 ["Токио","Япония","Полная","JP",35.676,139.65,[3800,180000,42200],"Полный фарш"]
].map(([name,country,kind,flag,lat,lon,legs,theme],i)=>({name,country,kind,flag,lat,lon,legs,theme,i}))
export const sports=['Плавание','Велоэтап','Бег']
export const symbols=['swim','bike','run']
export function distance(m){return m>=1000?String(+(m/1000).toFixed(2)).replace('.',',')+' км':Math.floor(m)+' м'}
export function stamp(ms){
 let n=Math.floor(ms/100)
 return String(Math.floor(n/600)).padStart(2,'0')+':'+String(Math.floor(n/10)%60).padStart(2,'0')+','+n%10
}
export function fresh(city,seed){
 return {city,seed,stage:0,at:0,hits:0,combo:0,max:0,score:0,miss:0,clock:0,penalty:0,splits:[],lane:1,speed:0,roll:0,boost:0,rhythm:2,rev:1,mode:'brief'}
}
export function pattern(seed,i,stage){
 // Alternate freestyle arms. The wave timing changes with the course.
 if(stage===0)return i%2
 let x=(seed+Math.imul(i+1,17431)+stage*9876543) | 0
 x=Math.imul(x^(x>>>16),0x45d9f3b)
 x=Math.imul(x^(x>>>16),0x45d9f3b)
 return ((x^(x>>>16))>>>0)%(stage===0?2:3)
}
export const goal=g=>g.drill||[12,14,12][Math.min(2,g.stage)]+3*g.city
export const beat=g=>[1390,970,1190][Math.min(2,g.stage)]-level(g)*[82,42,90][Math.min(2,g.stage)]
// Long strokes on the coast. Every fourth catch has a short breathing pause.
export const arrival=(g,i)=>active(g)&&g.stage!==1?scheduled(g,i):(g.stage===0?1450:2100)+i*beat(g)+(g.stage===0&&level(g)>0&&i>0&&i%4===0?130:0)
export const windowMs=g=>active(g)&&g.stage!==1?Math.round(Math.min(beat(g),interval(g))*(g.stage===0?.285:.34)):Math.round(beat(g)*(g.stage===0?.285:.40))
export function target(g,i=g.at){
 if(active(g)){
  if(g.stage===0&&g.plan===1)return Math.floor(i/2)%2
  if(g.stage===2&&g.plan===1)return [0,1,2,1][(i+(g.seed%2)*2)%4]
  if(g.stage===2&&g.plan===2)return (g.seed%3+i+Math.floor(i/3))%3
 }
 return pattern(g.seed,i,g.stage)
}
export const runLead=g=>active(g)&&g.at?Math.max(800,Math.round(interval(g)*.94)):1800
export const time=g=>g.splits.reduce((a,b)=>a+b,0)+g.clock+g.penalty
export const percent=g=>g.stage===3?100:Math.floor(100*(g.stage+g.hits/goal(g))/3)
// 0 ready, 2/1 remaining double-distance actions, -1 spent. Each leg starts fresh.
export function accelerate(g){
 if(g.mode!=='play'||g.stage>2||g.boost!==0)return false
 g.boost=2
 return true
}
export function hit(g,quality){
 const lane=target(g)
 const step=Math.min(goal(g)-g.hits,g.boost>0?2:1)
 if(g.boost>0)g.boost=g.boost===2?1:-1
 g.at++;g.hits+=step;g.combo++;g.max=Math.max(g.combo,g.max)
 const pts=(quality?120:90)+Math.min(10,g.combo-1)*10
 g.score+=pts
 const ev={ok:true,perfect:quality,pts,lane,step}
 if(g.hits>=goal(g)){
  g.splits.push(Math.round(g.clock+g.penalty))
  g.stage++;g.boost=0;g.at=g.hits=g.clock=g.penalty=g.combo=g.speed=g.roll=0;g.lane=1
  g.mode=g.stage===3?'done':'brief'
  ev.end=true
 }
 return ev
}
function miss(g,consume){
 const lane=target(g)
 if(consume)g.at++
 g.combo=0;g.miss++;g.penalty+=1000
 return {ok:false,lane}
}
export function cueForRun(g){
 const dt=arrival(g,g.at)-g.clock
 const lane=target(g)
 return {lane,label:['Слева','По центру','Справа'][lane],canTap:dt<=runLead(g)&&dt>=-windowMs(g),dt}
}
// The bicycle stores hundredths of km/h and milliseconds of work in the green zone.
// No physical input is serialized, so returning from a pause never holds a pedal down.
const level=g=>g.drill?g.effort:g.city
export function grade(g,t=g.clock){
 if(active(g)&&g.stage===1)return slopeAt(g)
 const i=level(g)
 const height=[2.5,3.8,4.7,1.8,7.3,5.9][i]
 const wind=i===3?2.45*Math.sin(t/890):0
 return Math.sin((g.seed%19)+t/(2050-170*i))*height+Math.sin(t/540)*(.25+.16*i)+wind
}
export function zone(g){
 if(active(g)&&g.stage===1&&g.plan===2){
  const center=Math.round(interpolate([26,33,38,31,23,30,38,32,23,32],coursePosition(g)))
  const radius=g.effort?6:8
  return [center-radius,center+radius]
 }
 return [19+level(g),41-level(g)]}
export function cycling(g,delta,pressed){
 const [lo,hi]=zone(g)
 const before=g.speed
 const slope=grade(g)
 const acc=(pressed?17.5:-10.5)-slope*1.14
 g.speed=Math.max(0,Math.min(5600,Math.round(before+acc*delta/10)))
 if(g.speed>=lo*100&&g.speed<=hi*100){
  g.roll+=Math.round(delta)
  if(g.roll>=beat(g)){
   g.roll-=beat(g)
   return hit(g,Math.abs(g.speed/100-(lo+hi)/2)<5)
  }
 }
 if(g.speed>=5000&&before<5000)return miss(g,true)
}
export function tick(g,delta,pressed=false){
 if(g.mode!=='play')return
 g.clock+=delta
 const lag=g.clock-arrival(g,g.at)
 if(g.stage===1)return cycling(g,delta,pressed)
 if(g.stage!==1&&lag>windowMs(g))return miss(g,true)
}
export function tap(g,lane){
 if(g.mode!=='play'||g.stage===1||lane<0||lane>=(g.stage?3:2))return
 g.lane=lane
 const lag=g.clock-arrival(g,g.at)
 if(g.stage===2&&lag< -runLead(g))return {early:true}
 if(g.stage===0&&lag< -windowMs(g))return {early:true}
 if(lane!==target(g)||lag>windowMs(g))return miss(g,true)
 return hit(g,g.stage===2?lag< -290:Math.abs(lag)<windowMs(g)*.47)
}
// A finish remains valid even when resuming an old season.
export const norms=[[23,28,25],[30,35,32],[38,45,42],[51,57,51],[63,66,64],[77,82,79]]
export const ticket=(s,p)=>({skills:symbols.map(k=>s.skills[k]),medals:cities.map(c=>!!p.best[c.i])})
export function qualified(city,t){
 if(!norms[city]||!Array.isArray(t?.medals))return false
 if(t.medals[city]===true)return true
 return norms[city].every((n,j)=>Number.isFinite(t.skills?.[j])&&t.skills[j]>=n&&t.skills[j]<=100)
  &&cities.slice(0,city).every(c=>t.medals[c.i]===true)
}
export function migrateRace(g){
 g.speed??=0;g.roll??=0;g.boost??=0
 // Saved swim checkpoints before the rhythm update used a shorter interval.
 if(!g.rhythm&&g.stage===0&&g.clock>0){
   const old=1100-93*g.city
   g.clock=Math.max(0,Math.round(arrival(g,g.at)+Math.min(0,(g.clock-2100-g.at*old)/old)*beat(g)))
 }
 g.rhythm=2
 return g
}
export function unlocked(bests){
 let i=0
 while(i<5&&bests[i])i++
 return i
}
export function finish(log,g,id,room,now){
 if(g.stage!==3||log.history.some(r=>r.id===id))return false
 const r={id,city:g.city,splits:g.splits.slice(),ms:time(g),max:g.max,score:g.score,miss:g.miss,room,date:now}
 log.history.unshift(r);log.history.length=Math.min(60,log.history.length)
 const pb=log.best[g.city]
 if(!pb||pb.ms>r.ms)log.best[g.city]=r
 return true
}
