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
 return {city,seed,stage:0,at:0,hits:0,combo:0,max:0,score:0,miss:0,clock:0,penalty:0,splits:[],lane:1,rev:1,mode:'brief'}
}
export function pattern(seed,i,stage){
 // Keep the first few swimming strokes easy to anticipate.
 if(stage===0 && i<5)return i%2
 let x=(seed+Math.imul(i+1,17431)+stage*9876543) | 0
 x=Math.imul(x^(x>>>16),0x45d9f3b)
 x=Math.imul(x^(x>>>16),0x45d9f3b)
 return ((x^(x>>>16))>>>0)%(stage===0?2:3)
}
export const goal=g=>[12,14,12][Math.min(2,g.stage)]+3*g.city
export const beat=g=>[1100,1120,1190][Math.min(2,g.stage)]-g.city*93
export const arrival=(g,i)=>2100+i*beat(g)
export const windowMs=g=>Math.round(beat(g)*.40)
export const target=(g,i=g.at)=>pattern(g.seed,i,g.stage)
export const time=g=>g.splits.reduce((a,b)=>a+b,0)+g.clock+g.penalty
export const percent=g=>g.stage===3?100:Math.floor(100*(g.stage+g.hits/goal(g))/3)
export function hit(g,quality){
 const lane=target(g)
 g.at++;g.hits++;g.combo++;g.max=Math.max(g.combo,g.max)
 const pts=(quality?120:90)+Math.min(10,g.combo-1)*10
 g.score+=pts
 const ev={ok:true,perfect:quality,pts,lane}
 if(g.hits>=goal(g)){
  g.splits.push(Math.round(g.clock+g.penalty))
  g.stage++;g.at=g.hits=g.clock=g.penalty=g.combo=0;g.lane=1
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
export function tick(g,delta){
 if(g.mode!=='play')return
 g.clock+=delta
 const lag=g.clock-arrival(g,g.at)
 if(g.stage===1&&lag>=0)return g.lane===target(g)?hit(g,true):miss(g,true)
 if(g.stage!==1&&lag>windowMs(g))return miss(g,true)
}
export function tap(g,lane){
 if(g.mode!=='play'||lane<0||lane>=(g.stage?3:2))return
 g.lane=lane
 if(g.stage===1)return {steer:true,lane}
 const lag=g.clock-arrival(g,g.at)
 if(g.stage===2&&lag< -1800)return {early:true}
 if(g.stage===0&&lag< -windowMs(g))return {early:true}
 if(lane!==target(g)||lag>windowMs(g))return miss(g,true)
 return hit(g,g.stage===2?lag< -290:Math.abs(lag)<windowMs(g)*.47)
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
