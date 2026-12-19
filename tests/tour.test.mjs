import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {cities,goal,tick,tap,fresh,unlocked,percent,time,arrival,target,finish,windowMs} from '../public/engine.js'
import {exchange} from '../lib/rooms.js'
import {norms,ticket,qualified,migrateRace,zone} from '../public/engine.js'
import {createGame,restoreGame,act,sleep} from '../public/camp/game.js'
import {claim,startDrill,settleDrill,remedy,suggest,eligible,eat,trainingCity,challenge} from '../public/career.js'
import {project} from '../public/globe.js'
const season=()=>({history:[],best:{}})
function stagePlay(g){
 const before=g.stage
 g.mode='play'
 if(before===1){
  let hold=true,steps=0
  while(g.stage===before&&steps++<5000){
   if(g.speed>=3300)hold=false
   if(g.speed<2600)hold=true
   tick(g,20,hold)
  }
  assert.ok(steps<5000)
 }else{
  const n=goal(g)-g.hits
  for(let i=0;i<n;i++){
   const prev=percent(g)
   const delay=arrival(g,g.at)-g.clock-(before===2?800:0)
   tick(g,delay)
   const evt=tap(g,target(g))
   assert.ok(evt.ok)
   assert.ok(percent(g)>prev)
   if(i===n-1)assert.ok(evt.end)
  }
 }
 assert.equal(g.stage,before+1)
}
function race(g){
 for(let stage=0;stage<3;stage++){
  assert.equal(g.stage,stage)
  stagePlay(g)
  assert.equal(g.splits.length,stage+1)
 }
 assert.equal(g.mode,'done');assert.equal(g.miss,0);assert.equal(percent(g),100)
 return g
}

test('Six starts, eighteen stages, progression and no duplicate medals',()=>{
 const log={best:{},history:[]}
 for(const c of cities){
  assert.equal(c.i,unlocked(log.best))
  const g=race(fresh(c.i,8544358))
  assert.ok(finish(log,g,c.name,null,0))
  assert.equal(finish(log,g,c.name,null,1),false)
  assert.ok(time(g)>0)
  assert.equal(log.best[c.i].score,g.score)
 }
 assert.equal(log.history.length,6)
})
test('Pausing and saving freeze the chart, timer, and next input',()=>{
 let a=fresh(0,104)
 a.mode='play';tick(a,1400);tap(a,0);a.mode='pause'
 let b=JSON.parse(JSON.stringify(a))
 tick(b,100000);tap(b,1)
 assert.deepEqual(b,a)
 b.mode='play';a.mode='play'
 tick(a,1180);tick(b,1180)
 assert.deepEqual(tap(a,1),tap(b,1));assert.equal(b.hits,2)
})
test('Early, wrong, and missed strokes, bike cadence and run gaps',()=>{
 let a=fresh(2,155);a.mode='play'
 assert.ok(tap(a,0).early);assert.equal(a.miss,0)
 tick(a,arrival(a,0));assert.equal(tap(a,1).ok,false)
 tick(a,arrival(a,1)-a.clock+windowMs(a)+1)
 assert.equal(a.penalty,2000);assert.equal(a.hits,0)
 a=fresh(1,1111);a.stage=1;a.mode='play';for(let i=0;i<180;i++)tick(a,25,true)
 assert.equal(a.miss,1);a=fresh(1,1111);a.mode='play';a.stage=2;a.clock=320
 assert.ok(tap(a,target(a)).ok);assert.equal(a.hits,1)
})
function memoryDB(){
 const sql=new DatabaseSync(':memory:')
 sql.exec(readFileSync(new URL('../drizzle/0000_medical_ego.sql',import.meta.url),'utf8'))
 return {sql,prepare(q){return {bind(...params){
  const stmt=sql.prepare(q)
  return {run:()=>stmt.run(...params),first:()=>stmt.get(...params)}
 }}},batch:arr=>arr.map(x=>x.run())}
}
test('Two private seats, matching seed, common countdown, independent results, resume and expiration',async()=>{
 const db=memoryDB(),ids=[crypto.randomUUID(),crypto.randomUUID(),crypto.randomUUID()]
 let code
 async function rpc(i,op,g,status=200){
  const req=new Request('https://test.invalid/api/race',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Test'+i,id:ids[i],city:3,op,code,g,ticket:{medals:[true,true,true],skills:[60,60,60]}})})
  const res=await exchange(req,db)
  assert.equal(res.status,status)
  const data=await res.json()
  for(const id of ids)assert.ok(!JSON.stringify(data).includes(id))
  return data
 }
 let a=await rpc(0,'create')
 code=a.code
 assert.match(code,/^[A-Z2-9]{8}$/)
 await rpc(2,'poll',null,403)
 await rpc(0,'ready',null,400)
 const b=await rpc(1,'join')
 assert.equal(b.me.g.seed,a.me.g.seed)
 assert.equal((await rpc(1,'join')).host,false)
 await rpc(2,'join',null,403)
 assert.equal((await rpc(1,'ready')).start,null)
 a=await rpc(0,'ready')
 assert.equal((await rpc(1,'poll')).start,a.start)
 assert.ok(a.start>a.now)
 await rpc(1,'sync',b.me.g,400)
 db.sql.exec('UPDATE races SET start=1')
 let g=a.me.g
 g.mode='pause';g.hits=2;g.at=2;g.rev=8
 await rpc(0,'sync',g)
 await rpc(0,'sync',{...g,hits:0,rev:4})
 assert.equal((await rpc(1,'poll')).peer.g.hits,2)
 assert.equal((await rpc(1,'poll')).me.g.hits,0)
 assert.equal((await rpc(0,'join')).me.g.mode,'pause')
 await rpc(1,'sync',{...b.me.g,seed:-1},400)
 const q=race(b.me.g)
 q.rev=36;await rpc(1,'sync',q)
 let r=race(fresh(3,q.seed));r.rev=44;r.splits[2]+=400;await rpc(0,'sync',r)
 const end=await rpc(0,'poll')
 assert.equal(time(end.me.g)-time(end.peer.g),400)
 db.sql.exec('UPDATE races SET updated=0')
 await rpc(0,'poll',null,404)
 db.sql.close()
})
test('A new athlete needs one actual workout per sport, not time or a purchase',()=>{
 const s=createGame(),p=season()
 assert.ok(!eligible(0,s,p))
 assert.ok(!qualified(0,{medals:[],skills:[100,100,24]}))
 assert.ok(!qualified(1,{medals:[],skills:[100,100,100]}))
 assert.ok(!qualified(5,null))
 for(let i=0;i<3;i++){
  const j=suggest(s,0)
  assert.equal(i,j)
  const d=startDrill(s,j,false,0,1203)
  assert.equal(settleDrill(s,d),null)
  stagePlay(d.g)
  d.g.miss=1
  const result=settleDrill(s,d)
  assert.ok(result.ok)
  assert.equal(settleDrill(s,d),null)
  assert.equal(s.ap,3-i)
  assert.equal(eligible(0,s,p),i===2)
 }
 assert.deepEqual(ticket(s,p).skills,norms[0])
 assert.ok(!eligible(1,s,p))
 assert.equal(s.coins,116)
})
test('Paused drill and legacy mid-race checkpoints migrate exactly once',()=>{
 const s=createGame()
 const d=startDrill(s,0,false,0,123)
 const g=d.g
 g.mode='play';tick(g,1450);tap(g,0);g.mode='pause'
 const saved=JSON.parse(JSON.stringify(d))
 assert.deepEqual(saved,d);tick(saved.g,400);assert.deepEqual(saved,d)
 stagePlay(saved.g)
 assert.equal(settleDrill(s,saved).to,24)
 const old={...fresh(0,77),at:4,hits:3,stage:0,clock:6300}
 delete old.speed;delete old.roll;delete old.rhythm
 migrateRace(old);const copy=structuredClone(old)
 migrateRace(old);assert.deepEqual(old,copy)
 stagePlay(old);stagePlay(old);stagePlay(old)
 assert.equal(old.splits.length,3)
 assert.ok(eligible(4,createGame(),{best:{4:{ms:22}}}))
})
test('Holding forever and never pedalling both fail, coasting and reapplying works',()=>{
 const g=fresh(0,11)
 g.mode='play';g.stage=1
 for(let i=0;i<600;i++)tick(g,20)
 assert.equal(g.hits,0)
 for(let i=0;i<1200;i++)tick(g,20,true)
 assert.equal(g.miss,1);assert.equal(g.stage,1)
 assert.equal(g.speed,5600)
 g.mode='pause';const q=structuredClone(g);tick(g,2000,true);assert.deepEqual(q,g)
 stagePlay(g)
 assert.deepEqual(zone(g),[19,41])
 assert.equal(g.speed,0)
 assert.equal(g.roll,0)
})
test('Training days, six cities, eighteen playable legs and the full menu are reachable',()=>{
 let s=createGame()
 const p=season()
 let count=0
 for(const c of cities){
  const i=c.i
  assert.ok(!eat(s,p,i))
  assert.equal(trainingCity(p,5),i)
  while(!eligible(i,s,p)){
   assert.ok(count++<165)
   const j=suggest(s,i),hard=i>0
   const fix=remedy(s,j,hard)
   if(fix){
    assert.equal(startDrill(s,j,hard,i,33),null)
    if(fix[0]==='sleep')sleep(s)
    else assert.ok(act(s,fix[0]).ok)
   }else{
    const d=startDrill(s,j,hard,i,43764+i)
    stagePlay(d.g)
    const result=settleDrill(s,d)
    assert.ok(result.ok&&result.to>result.from)
   }
   s=restoreGame(JSON.stringify(s))
  }
  const g=race(fresh(i,89+i))
  const r=claim(s,p,g,'run'+i,undefined,1234)
  assert.equal(r.first,true);assert.equal(r.reward,80+i*15)
  const coins=s.coins
  assert.equal(claim(s,p,g,'run'+i,null,1235).reward,0)
  assert.equal(coins,s.coins)
  if(s.today.special)sleep(s)
  assert.ok(eat(s,p,i))
  assert.ok(!eat(s,p,0))
 }
 assert.ok(s.day<35)
 assert.equal(Object.keys(p.best).length,6)
 console.log('Campaign simulation',s.day,'days',s.trainingCounts,'skills',s.skills)
})
test('Club choice changes earnings but not time or ranking',()=>{
 const p=season(),s=createGame()
 const g=race(fresh(1,1111))
 g.miss=7
 assert.equal(challenge(p,g,'a').ok,false)
 p.pacts={a:'streak'}
 const r=claim(s,p,g,'a',null,132)
 assert.equal(r.reward,75+35)
 assert.equal(p.best[1].ms,time(g))
})
test('Gate failures do not consume a guest slot, existing members can always return',async()=>{
 const db=memoryDB(),host=crypto.randomUUID(),guest=crypto.randomUUID()
 let code
 const ok={skills:[23,28,25],medals:[]}
 const send=async(id,op,ticket,city=0)=>exchange(new Request('https://test.invalid/api/race',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Test',id,op,city,code,ticket})}),db)
 assert.equal((await send(host,'create',null)).status,409)
 assert.equal((await send(host,'create',{...ok,skills:[100,100,100]},1)).status,409)
 code=(await (await send(host,'create',ok)).json()).code
 assert.equal((await send(guest,'join',{...ok,skills:[100,25,100]})).status,409)
 assert.equal((await (await send(host,'poll')).json()).peer,null)
 assert.equal((await send(guest,'join',ok)).status,200)
 assert.equal((await send(guest,'join')).status,200)
 assert.equal((await send(host,'poll')).status,200)
 db.sql.close()
})
test('Globe turns relative to the pins, hides the far side and wraps at 360 degrees',()=>{
 for(const c of cities){
  let [x,y,z]=project(c.lat,c.lon,c.lat,c.lon)
  assert.ok(Math.abs(x-500)+Math.abs(y-500)<1e-6&&z>.999)
  assert.ok(project(c.lat,c.lon,-c.lat,c.lon+180)[2]<-.999)
  assert.ok(Math.abs(project(c.lat,c.lon,c.lat,c.lon+360)[0]-x)<1e-6)
 }
})

import {accelerate,cueForRun,beat} from '../public/engine.js'
import {advice,specialty} from '../public/career.js'
function one(g){
 if(g.stage===1){
  g.speed=3000;g.roll=beat(g)-10
  return tick(g,10,true)
 }
 tick(g,arrival(g,g.at)-g.clock)
 return tap(g,target(g))
}
test('A banana doubles exactly two successes per leg, every city and every workout',()=>{
 for(const c of cities){
  for(const practice of [false,true]){
   for(let j=0;j<3;j++){
    const g=practice?startDrill(createGame(),j,false,c.i,212).g:fresh(c.i,212)
    g.stage=j
    assert.ok(!accelerate(g))
    g.mode='play';assert.ok(accelerate(g));assert.ok(!accelerate(g))
    assert.equal(one(g).step,2)
    assert.equal(g.boost,1);assert.equal(g.hits,2);assert.equal(g.at,1)
    g.mode='pause';assert.ok(!accelerate(g))
    const b=migrateRace(JSON.parse(JSON.stringify(g)))
    b.mode='play'
    assert.equal(one(b).step,2);assert.equal(b.boost,-1);assert.equal(b.hits,4)
    assert.ok(!accelerate(b))
    assert.equal(one(b).step,1)
    assert.equal(b.hits,5);assert.equal(b.combo,3)
    while(b.stage===j)one(b)
    assert.equal(b.boost,0)
    if(j!==2){b.mode='play';assert.ok(accelerate(b))}
   }
  }
 }
})
test('Legacy save still gets a banana, a miss leaves the charge intact and a last metre never spills into the next leg',()=>{
 const g=fresh(0,8);delete g.boost;migrateRace(g)
 g.mode='play';assert.ok(accelerate(g));tick(g,1450)
 assert.equal(tap(g,1).ok,false)
 assert.equal(g.boost,2);assert.equal(g.hits,0)
 g.hits=goal(g)-1
 const e=one(g)
 assert.equal(e.step,1);assert.equal(e.end,true)
 assert.equal(g.stage,1);assert.equal(g.hits,0);assert.equal(g.boost,0)
})
test('The green lane always matches the actual open lane and tap window',()=>{
 for(const c of cities){
  const g=fresh(c.i,609);g.stage=2;g.mode='play'
  assert.equal(cueForRun(g).canTap,false)
  for(let i=0;i<goal(g);i++){
   g.clock=arrival(g,g.at)-1800
   const q=cueForRun(g)
   assert.ok(q.canTap);assert.equal(q.lane,target(g))
   assert.ok(tap(g,q.lane).ok)
   if(g.stage===3)break
  }
  assert.equal(g.stage,3)
 }
})
test('Coach recommends the next available care action and respects remaining turns and bottles',()=>{
 const s=createGame(),p=season(),tip=()=>advice(s,p,0)
 assert.equal(tip().pose,0);assert.equal(tip().action,'camp');assert.equal(specialty(s),'Универсал')
 s.fuel=17;s.energy=20;s.water=8
 assert.equal(tip().action,'water');assert.ok(act(s,'water').ok)
 assert.equal(tip().action,'menu');assert.ok(act(s,'meal').ok)
 assert.equal(tip().action,'rest');assert.ok(act(s,'rest').ok)
 assert.equal(tip().pose,1)
 s.ap=0;assert.equal(tip().action,'sleep')
 s.fuel=10;p.best[0]={ms:11};assert.equal(tip().action,'menu')
 assert.ok(eat(s,p,0));assert.equal(tip().action,'sleep')
 sleep(s);assert.equal(tip().action,'menu');assert.ok(act(s,'meal').ok)
 s.water=9;s.today.drinks=3
 assert.equal(tip().action,'sleep')
 s.water=70;s.energy=80;s.skills.swim=40
 assert.equal(specialty(s),'Пловец');assert.equal(tip().action,'goalmap')
})
test('An accelerated race really finishes sooner, charges recovery only once, and a recipe works without AP',()=>{
 const p=season(),s=createGame()
 const a=race(fresh(1,111)),b=fresh(1,111)
 for(let j=0;j<3;j++){
  b.mode='play';assert.ok(accelerate(b));stagePlayBoost(b)
  assert.ok(b.splits[j]<a.splits[j])
 }
 function stagePlayBoost(g){
  const stage=g.stage
  if(stage===1)return stagePlay(g)
  while(g.stage===stage){tick(g,arrival(g,g.at)-g.clock-(stage===2?800:0));tap(g,target(g))}
 }
 assert.ok(claim(s,p,b,'finish',null,7).reward)
 assert.deepEqual([s.energy,s.water,s.fuel,s.fatigue],[70,62,54,25])
 assert.equal(claim(s,p,b,'finish',null,8).reward,0);assert.equal(s.fuel,54)
 s.ap=0;assert.ok(eat(s,p,1));assert.equal(s.ap,0);assert.equal(s.fuel,76)
})
test('Paired checkpoint accepts the v4 format and preserves each athlete’s own acceleration',async()=>{
 const db=memoryDB(),ids=[crypto.randomUUID(),crypto.randomUUID()]
 let code
 async function send(i,op,g,status=200){
  const req=new Request('https://test.invalid/api/race',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'Runner',id:ids[i],city:0,op,code,g,ticket:{medals:[],skills:[25,30,30]}})})
  const res=await exchange(req,db)
  assert.equal(res.status,status)
  return res.json()
 }
 const a=await send(0,'create')
 code=a.code
 const b=await send(1,'join')
 await send(0,'ready');await send(1,'ready')
 db.sql.exec('UPDATE races SET start=1')
 const old=b.me.g;delete old.boost;old.rev=2
 await send(1,'sync',old)
 const g=a.me.g;g.mode='play';accelerate(g);one(g);g.rev=2
 await send(0,'sync',g)
 const q=await send(1,'poll')
 assert.equal(q.peer.g.boost,1);assert.equal(q.me.g.boost,0)
 await send(0,'sync',{...g,boost:3,rev:3},400)
 g.rev=4;one(g);await send(0,'sync',g)
 assert.equal((await send(0,'poll')).me.g.boost,-1)
 db.sql.close()
})

import {updateNickname,chooseNickname} from '../public/career.js'
import {coachSays,coachName,home} from '../public/hub.js'

test('New athlete has a club nickname and Nikolai coaches the game',()=>{
 const s=createGame(),p={...season(),name:s.name,solo:{}}
 assert.equal(p.name,'Батон')
 assert.equal(coachName,'Николай')
 assert.match(coachSays('Тренировка'),/Тренер Николай/)
 const screen=home(p,s,0,'')
 assert.match(screen,/Батон/);assert.match(screen,/Тренер Николай/)
 assert.doesNotMatch(screen,/Виталя|Тренер Макс/)
})
test('Legacy default can be restored once without losing progress or a manually chosen name',()=>{
 const s=createGame('Виталя')
 const p={name:s.name,solo:{0:{g:fresh(0,91)}},history:[{ms:27000}],rooms:{eight:{name:s.name}},id:'player'}
 const before=structuredClone(p)
 updateNickname(p,s)
 assert.deepEqual(p,{...before,name:'Батон',priorNickname:before.name})
 updateNickname(p,s)
 assert.equal(p.priorNickname,before.name)
 assert.equal(chooseNickname(p,'  '),false)
 assert.ok(chooseNickname(p,p.priorNickname))
 updateNickname(p,s)
 assert.deepEqual(p,{...before,nicknameChosen:true})
 assert.ok(chooseNickname(p,'  Лучик  '))
 updateNickname(p,s);assert.equal(p.name,'Лучик')
})
test('Unrelated existing nicknames and an explicit choice in classic camp are preserved',()=>{
 for(const name of ['Торпеда','Виталий','Батон','Виталя']){
  const p={name},s=createGame(name)
  s.welcomed=name==='Виталя'
  updateNickname(p,s)
  assert.deepEqual(p,{name})
 }
})

import {active,interval,swimMotion,slopeAt,workouts} from '../public/workouts.js'
import {grade,runLead} from '../public/engine.js'

test('All nine routes finish on both difficulties, with or without a boost, through pause and reload',()=>{
 for(const city of [0,5])for(const intense of [false,true])for(const boost of [false,true]){
  for(const [j,group] of workouts.entries())for(const plan of group.keys()){
   const s=createGame(),d=startDrill(s,j,intense,city,735,plan)
   let g=d.g,paused=false
   g.mode='play'
   if(boost)accelerate(g)
   for(let i=0;g.stage===j&&i<2000;i++){
    if(g.hits>=2&&!paused){
     g.mode='pause'
     const before=structuredClone(g)
     tick(g,3000)
     g=migrateRace(JSON.parse(JSON.stringify(g)))
     assert.deepEqual(g,before)
     paused=true;g.mode='play'
    }
    if(j===1){
     const [lo,hi]=zone(g)
     tick(g,20,g.speed<50*(lo+hi))
    }else{
     const delay=arrival(g,g.at)-g.clock-(j===2?runLead(g)*.42:0)
     assert.ok(delay>=0)
     tick(g,delay)
     assert.equal(tap(g,target(g)).ok,true)
    }
   }
   assert.equal(g.stage,j+1);assert.equal(g.miss,0);assert.ok(paused)
   d.g=g;assert.ok(settleDrill(s,d).ok);assert.equal(settleDrill(s,d),null)
  }
 }
})
test('Paired strokes change hands only after two signals and do not accept a double tap',()=>{
 const g=startDrill(createGame(),0,false,0,45,1).g
 assert.deepEqual(Array.from({length:6},(_,i)=>target(g,i)),[0,0,1,1,0,0])
 g.mode='play';tick(g,1450);tap(g,0)
 assert.equal(tap(g,0).early,true)
 assert.ok(interval(g,1)<interval(g,2))
})
test('Storm has varied timing, readable windows, vertical motion and a motion-reduced mode',()=>{
 for(const seed of [0,1111,137,1234999]){
  const g=startDrill(createGame(),0,true,5,seed,2).g
  assert.ok(new Set(g.course.times.slice(1).map((t,i)=>t-g.course.times[i])).size>3)
  for(g.at=0;g.at<40;g.at++){
   g.clock=arrival(g,g.at)
   assert.equal(swimMotion(g).ring,0)
   assert.equal(swimMotion(g,true).bob(0),0)
   const pos=swimMotion(g).bob(0)
   g.clock-=220
   assert.notEqual(swimMotion(g).bob(0),pos)
   assert.ok(swimMotion(g).ring>0)
   assert.ok(windowMs(g)+windowMs({...g,at:g.at+1})<interval(g,g.at+1))
  }
 }
})
test('Climbing resists pedalling, sprint target shifts and the downhill run has less reaction time',()=>{
 const make=(j,plan)=>startDrill(createGame(),j,true,0,123,plan).g
 const hill=make(1,1),down=make(1,1),sprint=make(1,2),run=make(2,2)
 hill.hits=3;down.hits=8
 assert.ok(grade(hill)>6&&grade(down)<-6)
 for(const g of [hill,down]){g.mode='play';tick(g,20,true)}
 assert.ok(down.speed>hill.speed)
 assert.notDeepEqual(zone(sprint),zone({...sprint,hits:2}))
 run.at=1;const uphill=runLead(run)
 run.at=5;assert.ok(slopeAt(run)<0&&runLead(run)<uphill)
 run.clock=arrival(run,run.at)-runLead(run)-1;run.mode='play'
 assert.ok(!cueForRun(run).canTap&&tap(run,target(run)).early)
 tick(run,1);assert.ok(cueForRun(run).canTap&&tap(run,target(run)).ok)
})
test('Legacy drills and live races retain old cue timing and lane choices',()=>{
 const g={...fresh(0,125),drill:6,effort:0}
 for(const stage of [0,1,2]){
  g.stage=stage
  const race={...fresh(0,125),stage}
  assert.equal(active(g),false)
  for(let i=0;i<12;i++){
   assert.equal(arrival(g,i),arrival(race,i))
   assert.equal(target(g,i),target(race,i))
  }
 }
})
