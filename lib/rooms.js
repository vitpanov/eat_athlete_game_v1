import {fresh,goal,qualified,migrateRace} from '../public/engine.js'

const age=30*24*3600000
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
function code8(){return Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>alphabet[v%32]).join('')}
const bounded=(x,top)=>Number.isInteger(x)&&x>=0&&x<=top
function clean(g,city,seed){
 if(!g||g.city!==city||g.seed!==seed||!bounded(g.stage,3)||!Array.isArray(g.splits)||g.splits.length!==g.stage||
 !g.splits.every(v=>bounded(v,86400000))||!['play','brief','pause','done'].includes(g.mode)||
 (g.stage===3)!==(g.mode==='done')||!bounded(g.lane,2)||!bounded(g.hits,goal(g)-1))return null
 const s=fresh(city,seed)
 if(!bounded(g.speed??0,5600)||!bounded(g.roll??0,1000))return null
 if(g.boost===undefined)g.boost=0
 if(![-1,0,1,2].includes(g.boost))return null
 if(g.rhythm===undefined)migrateRace(g)
 if(g.rhythm!==2)return null
 for(const key of Object.keys(s)){
  if(key!=='boost'&&typeof s[key]==='number'&&!bounded(g[key],2147483647))return null
  s[key]=g[key]
 }
 return s
}
const ownerKey=async id=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id))),b=>b.toString(16).padStart(2,'0')).join('')
const error=(message,status=400)=>Response.json({error:message},{status})
const player=(name,g,t)=>JSON.stringify({name,g,t})
export async function exchange(request,db){
 if(!request.headers.get('content-type')?.startsWith('application/json'))return error('Нужен JSON')
 if(Number(request.headers.get('content-length'))>4096)return error('Большой запрос')
 const raw=await request.text()
 if(raw.length>4096)return error('Большой запрос')
 let p
 try{p=JSON.parse(raw)}catch{return error('Некорректный запрос')}
 if(!p||typeof p.id!=='string'||!/^[0-9a-f-]{36}$/i.test(p.id))return error('Нет профиля')
 const key=await ownerKey(p.id),now=Date.now(),min=now-age
 const name=String(p.name||'').replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,20)||'Атлет'
 const code=p.op==='create'?code8():String(p.code||'')
 if(!/^[A-Z2-9]{8}$/.test(code))return error('Проверь код комнаты')
 const denied=city=>Response.json({error:'Нужен допуск к старту',city},{status:409})
 const stmt=(sql,...args)=>db.prepare(sql).bind(...args)
 const query=()=>stmt('SELECT * FROM races WHERE code=? AND updated>=?',code,min).first()
 if(p.op==='create'){
  if(!bounded(p.city,5))return error('Нет такой трассы')
  if(!qualified(p.city,p.ticket))return denied(p.city)
  const seed=crypto.getRandomValues(new Uint32Array(1))[0]>>>1
  await db.batch([stmt('DELETE FROM races WHERE code IN (SELECT code FROM races WHERE updated<? LIMIT 25)',min),
   stmt('INSERT INTO races(code,city,host,a,updated) VALUES(?,?,?,?,?)',code,p.city,key,player(name,fresh(p.city,seed),now),now)])
 }
 let r=await query()
 if(!r)return error('Комната не найдена или истёк срок хранения.',404)
 if(p.op==='join'&&r.host!==key&&!r.guest){
  if(!qualified(r.city,p.ticket))return denied(r.city)
  await stmt('UPDATE races SET guest=?,b=?,updated=? WHERE code=? AND guest IS NULL',key,player(name,fresh(r.city,JSON.parse(r.a).g.seed),now),now,code).run()
  r=await query()
 }
 const a=r.host===key
 if(!a&&r.guest!==key)return error(r.guest?'В комнате уже два атлета.':'Войди по приглашению.',403)
 const slot=a?'a':'b',ready=a?'readyA':'readyB'
 if(p.op==='ready'){
  if(!r.guest)return error('Пока ждём второго игрока')
  await db.batch([stmt('UPDATE races SET '+ready+'=1,updated=? WHERE code=? AND start IS NULL',now,code),
   stmt('UPDATE races SET start=? WHERE code=? AND readyA=1 AND readyB=1 AND start IS NULL',now+4500,code)])
  r=await query()
 }
 if(p.op==='sync'){
  const prev=JSON.parse(r[slot])
  const state=clean(p.g,r.city,prev.g.seed)
  if(!state)return error('Некорректный прогресс')
  if(!r.start||r.start>now+350)return error('Старт ещё не дан')
  // An old in-flight request may never replace a newer checkpoint.
  if(prev.g.mode!=='done'&&state.rev>=prev.g.rev&&state.stage>=prev.g.stage){
   await stmt('UPDATE races SET '+slot+'=?,updated=? WHERE code=? AND '+slot+'=?',player(prev.name,state,now),now,code,r[slot]).run()
   r=await query()
  }
 }
 const other=a?'b':'a'
 return Response.json({code,city:r.city,host:a,start:r.start,now:Date.now(),ready:!!r[ready],otherReady:!!(a?r.readyB:r.readyA),
 me:JSON.parse(r[slot]),peer:r[other]?JSON.parse(r[other]):null},{headers:{'Cache-Control':'private, no-store'}})
}
