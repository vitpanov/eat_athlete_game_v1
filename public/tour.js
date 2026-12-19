import {workouts} from './workouts.js'
const planFor=j=>p.drill?p.drill.g.plan:(p.plans?.[j]??s.trainingCounts[symbols[j]]%3)
const workoutFor=g=>workouts[g.sessionSport]?.[g.plan]
import {cities,sports,symbols,stamp,distance,fresh,unlocked,percent,time,goal,norms,ticket,migrateRace} from './engine.js'
import {icon,portrait,flag,stars} from './art.js'
import {attachGlobe} from './globe.js'
import {runGame} from './play.js'
import {SAVE_KEY,createGame,restoreGame,act,buy,sleep,clubChallenge} from './camp/game.js'
import {names,chapters,rules,lessons,line,suggest,remedy,trainingCity,eligible,startDrill,settleDrill,claim,eat,challenge,terrain} from './career.js'
import {esc,btn,mini,cover,serial,food,cost,overview,board,training,requirements,book,store,recipeText} from './club.js'
import {home,coachSays,careButtons,dailyMenu,stateInfo,sprite} from './hub.js'
import {walkthrough,dismiss} from './coach.js'
import {advice,missing,updateNickname,chooseNickname} from './career.js'
const root=document.querySelector('#tour'),$=id=>document.getElementById(id)
const key='edible-world-tour-1'
let problem=false,profile,s,globe,drilling=false,discipline=0,hard=false,quote=''
function read(k,decode){
 try{
  const raw=localStorage.getItem(k)
  if(!raw)return null
  try{return decode(raw)}catch{localStorage.setItem(k+'-recovery',raw);return null}
 }catch{problem=true;return null}
}
s=read(SAVE_KEY,restoreGame)||createGame()
profile=read(key,raw=>{
 const v=JSON.parse(raw)
 if(v.v!==1||!v.best||!v.rooms||!Array.isArray(v.history)||!v.solo||typeof v.id!=='string')throw Error('save')
 return v
})
const p=profile||{v:1,id:crypto.randomUUID(),name:s.name,sound:!!s.sound,sel:0,best:{},history:[],solo:{},rooms:{}}
if(profile)updateNickname(p,s)
for(const r of [...Object.values(p.solo),...Object.values(p.rooms)])migrateRace(r.g)
if(p.drill?.g) migrateRace(p.drill.g)
if(p.invite&&(!cities[p.invite.city]||!/^[A-Z2-9]{8}$/.test(p.invite.code)))delete p.invite
let city=cities[p.sel]?p.sel:0,room=null,g=null,current='',scene='map',stopPlay,session=0,lastSync=0,netError=false,waiting=false,serverDiff=0,audio
function save(){
 try{
  s.name=p.name;s.sound=p.sound
  localStorage.setItem(SAVE_KEY,JSON.stringify(s))
  localStorage.setItem(key,JSON.stringify(p));problem=false
 }catch{problem=true}
}
save()
const sky=stars(),toast=document.createElement('div'),dialog=document.createElement('dialog')
toast.setAttribute('role','status');toast.className='toast';dialog.className='panel'
document.body.append(toast,dialog)
function info(s){let t=dialog.open?dialog:document.body;t.append(toast);toast.textContent=s;toast.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>toast.classList.remove('show'),3000)}
function tone(n,d=.1){
 if(!p.sound)return
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)()
  if(audio.state==='suspended')audio.resume()
  let osc=audio.createOscillator(),v=audio.createGain()
  osc.frequency.value=n;osc.connect(v);v.connect(audio.destination)
  v.gain.setValueAtTime(.085,audio.currentTime);v.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+d)
  osc.start();osc.stop(audio.currentTime+d)
 }catch{}
}
const sound=()=>mini('sound',p.sound?'Выключить звук':'Включить звук',p.sound?'sound':'mute')
function header(){
 const items=[['athlete','user','Атлет'],['camp','bolt','Тренировки'],['map','map','Старты'],['results','cup','Итоги']]
 return `<header class="top">
 <button class="brand" data-do="athlete"><img src="/favicon.svg" alt="" width="50" height="46"><span>СЪЕДОБНАЯ<br><b>АТЛЕТИКА</b></span></button>
 <nav>${items.map(([id,sym,name])=>`<button class="${scene===id?'here':''}" data-do="${id}" ${scene===id?'aria-current="page"':''}>${icon(sym,20)}${name}</button>`).join('')}</nav>
 <div class="tools"><button class="purse" data-do="store" aria-label="Магазин · ${s.coins} крошек">${cost(s.coins)}</button>${sound()}${mini('show','Подсказки тренера','help')}${mini('account','Профиль','user')}</div>
 </header>`
}
const recent=()=>Object.values(p.rooms).sort((a,b)=>b.ts-a.ts)
function choose(i,fly=true){
 city=i;p.sel=city;save()
 const live=recent().find(x=>x.g.city===i&&x.g.mode!=='done'&&Date.now()-x.ts<30*86400000)
 $('overview').innerHTML=overview(p,s,i,live,problem)
 $('course').innerHTML=board(p,s,i)
 const strip=document.querySelector('.strip'),card=strip.children[i]
 strip.scrollLeft=card.offsetLeft-strip.offsetLeft-(strip.clientWidth-card.clientWidth)/2
 globe.focus(i,fly)
}
function clearView(){
 dismiss();dialog.close();stopPlay?.();stopPlay=null;globe?.destroy();globe=null
 session++;room=null;g=null;current='';waiting=false;netError=false;drilling=false
 window.scrollTo(0,0)
}
function map(i=city){
 clearView();scene='map';city=i
 history.replaceState(null,'',location.pathname+location.search+'#map')
 root.innerHTML=`<div class="home">${sky}${header()}<section class="atlas"><div id="mapspace"></div><div class="shading"></div><div id="overview"></div>
 <div class="zoom">${mini('plus','Приблизить','plus')}${mini('minus','Отдалить','minus')}${mini('reset','Общий вид','focus')}</div><button class="spinHint" data-do="spin">${icon('rotate',20)}Вращай глобус</button></section><section id="course"></section><div class="mapCoach">${coachSays("Крути глобус и выбери город. Подтяни три навыка, пройди гонку и забери блюдо в своё меню.")}</div></div>`
 globe=attachGlobe($('mapspace'),p.best)
 choose(city,false)
}
function modal(title,html,tag='Мировой тур'){
 dialog.innerHTML=`<div class="dhead">${mini('close','Закрыть','close')}<div class="overline">${tag}</div><h2>${title}</h2></div>${html}`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function help(){
 modal('Как играть',`${coachSays('Тренируйся, ешь и отдыхай. За каждый город я привезу тебе новое блюдо. На дистанции нажми на банан, чтобы дважды пройти вдвое дальше.',null)}<p>Клубу нужны шесть рецептов для открытия кафе. Выбери город, закрой три норматива на тренировках и финишируй в гонке, чтобы получить блюдо и перейти к следующему старту.</p>
 ${rules.map((r,j)=>`<div class="how s${j}">${icon(symbols[j],38)}<div><strong>${sports[j]}</strong><p>${r}</p></div></div>`).join('')}
 <p>Гребки и бег — клавиши 1–3 или стрелки. Ускорение — B. На велосипеде удерживай пробел. Пауза — Escape или P. Промах добавляет секунду.</p>
 <p>У обоих игроков должен быть допуск к старту. В зачёт идёт сумма времени на дистанции и штрафов. Паузы и переходы между этапами не учитываются.</p>${btn('guide','Как тренироваться','bolt','primary')}${btn('pair','Играть вдвоём','users')}`)
}
function guide(){
 const c=clubChallenge(s)
 modal('План на день',`<p>Четыре хода на игровой день. Тренировка, обед, отдых или прогулка тратят один ход. Вода бесплатна трижды в день. Сон вернёт все четыре хода сразу.</p><div class="split">Тренировка · ${c.name}<b>${c.done?'Готово':'+12'}</b></div><div class="split">Тренировка, паста и вода<b>${s.today.bonus?'Готово':'+20'}</b></div>
 <p>Награды выдаются в крошках. На них покупай экипировку. За тренировку без промахов получишь +1 к навыку. На велосипеде ещё нужно уложиться в ${hard?'15,8':'10,4'} с. При усталости выше 45 прогресс замедляется.</p>
 <p>Перед сном хорошо иметь хотя бы 30 сытости и 25 воды. За реальное время отсутствия показатели не упадут.</p>
 ${btn('camp','К тренировкам','bolt','primary')}${btn('menu','Еда и рецепты','meal')}${btn('help','Правила гонки','help')}`, 'Тренер · День '+s.day)
}
function normInfo(){
 const limit=unlocked(p.best)
 modal('Допуск · '+cities[city].name,`<p>Слева твой навык, справа минимум для старта. Нажми на дисциплину, чтобы потренироваться. Показатели растут только после занятия.</p>${requirements(s,city)}
 <p>${city>limit?'Сначала финишируй в городе '+cities[limit].name+'. Для начала подготовим тебя к нему.':eligible(city,s,p)?'Допуск получен. Этот старт останется доступным.':'Выбирай короткие занятия или интервалы. Достаточно достичь цели в каждой из трёх дисциплин.'}</p>
 ${btn('camp','К тренировкам','bolt','primary')}`, 'Мировой тур · '+serial(city))
}
function story(i=city){
 const a=chapters[i]
 modal(a.title,`<div class="storyphoto">${cover(i)}${food(i)}</div><p>${a.opening}</p>${p.best[i]?'<p class="gold">'+a.ending+'</p>':''}<div class="split">${a.dish}<b>${p.best[i]?'В меню':'За финиш'}</b></div>
 ${btn('goalmap','Карта · '+cities[i].name,'map','primary')}${btn('menu','Меню клуба','meal')}`,cities[i].name+' · Глава '+serial(i))
}
function menu(){
 modal('Покормить атлета',`${dailyMenu(s)}<p class="nowFuel">Сытость ${s.fuel} / 100 · Вода ${s.water} / 100</p><h3>За финиш · ${Object.keys(p.best).length} из 6</h3>${book(s,p)}`, 'Меню клуба · День '+s.day)
}
function restMenu(){
 const good=s.fuel>=30&&s.water>=25
 modal('Восстановление',`${coachSays(good?'Можно спать. Я переведу часы на завтра.':'Перед сном лучше набрать 30 сытости и 25 воды. Тогда восстановится больше сил.',null)}
 <div class="diner">
 <button data-care="rest" ${s.ap?'':'disabled'}>${icon('heart',34)}<span>Отдых<small>+22 энергии · −24 усталости · 1 ход</small></span></button>
 <button data-care="joy" ${s.ap?'':'disabled'}>${icon('coffee',34)}<span>Прогулка за кофе<small>+30 настроения · +10 энергии · 1 ход</small></span></button>
 <button data-care="sleep">${sprite(5)}<span>Сон до утра<small>+${(good?42:25)+(s.gear.includes('bed')?10:0)} энергии · 4 новых хода</small></span></button>
 </div>${btn('menu','Заглянуть в меню','meal')}`, 'Осталось ходов · '+s.ap)
}
function recipe(i){
 const a=chapters[i],earned=!!p.best[i]
 modal(a.dish,`<div class="recipePic">${food(i)}</div><p>${earned?a.ending:a.opening}</p>
 <p class="gold">${recipeText(i)}</p>
 ${earned&&!s.today.special?`<button class="action primary" data-eat="${i}">Съесть · бесплатно</button>`:earned?'<p>Ещё одна порция после сна.</p>':`<button class="action primary" data-visit="${i}">К старту · ${cities[i].name}</button>`}
 ${btn('menu','Всё меню','meal')}`,cities[i].name)
}
function diary(){
 modal('Дневник',`<p>${names.map((n,j)=>n+' · '+s.trainingCounts[symbols[j]]).join(' / ')}</p>
 ${s.log.slice(0,25).map(x=>`<div class="entry"><div><small>День ${esc(x.day)}</small>${esc(x.text)}</div></div>`).join('')}`,'Мой атлет · '+esc(p.name))
}
function shop(){modal('Экипировка',store(s),cost(s.coins)+' · Крошки')}
function athlete(){
 clearView();scene='athlete';city=p.drill?.g.city??unlocked(p.best);quote=''
 history.replaceState(null,'',location.pathname+location.search)
 redraw()
}
function camp(j){
 const i=p.drill?.g.city??trainingCity(p,city)
 clearView();scene='camp';city=i;p.sel=i
 discipline=p.drill?.j??j??suggest(s,i);hard=p.drill?.intense??false
 quote=''
 history.replaceState(null,'',location.pathname+location.search+'#camp')
 redraw();save()
}
function redraw(){
 const a=advice(s,p,city)
 const warning=problem?'<small class="notsaved">Сохранение в браузере отключено</small>':''
 if(scene==='athlete')root.innerHTML=`<div class="home sunlight">${header()}${warning}${home(p,s,city,quote)}</div>`
 else if(scene==='camp'){
  const fix=remedy(s,discipline,hard),plan=planFor(discipline)
  const hint=fix?fix[2]+'. Нажми «'+fix[1]+'» внизу.':p.drill?'Занятие сохранено. Нажми «Продолжить» или отмени его, чтобы сменить вид спорта.':
   workouts[discipline][plan].tip
  const avatar=`<button class="smallPortrait" data-do="athlete"><span class="headShot"><i class="rider pose${a.pose}"></i></span><span>${esc(p.name)}<small>${a.label}</small></span></button>`
  root.innerHTML=`<div class="home academy sunlight">${header()}${warning}${training(p,s,city,discipline,hard,coachSays(quote||hint),avatar,careButtons(a),plan)}</div>`
 }else if(scene==='map')choose(city,false)
}
let resetSpeech
function say(text){
 quote=text;clearTimeout(resetSpeech)
 resetSpeech=setTimeout(()=>{if(quote===text&&['athlete','camp'].includes(scene)){quote='';redraw()}},5600)
}
function care(id){
 const before={...s},r=id==='sleep'?sleep(s):act(s,id)
 if(!r.ok){info(r.message);return}
 const diffs=['energy','fuel','water','fatigue','mood','coins'].map((k,j)=>{
  const v=s[k]-before[k];return v?['Энергия','Сытость','Вода','Усталость','Настроение','Крошки'][j]+' '+(v>0?'+':'')+v:''
 }).filter(Boolean)
 dialog.close();say(line(s,id)+' '+advice(s,p,city).text);save();redraw()
 info(diffs.join(' · ')||quote)
}
function selectSport(j){
 if(p.drill&&p.drill.j!==j){
  const d=p.drill
  modal('Сменить занятие?',`<p>Сохранено · ${names[d.j]} · ${d.g.hits} из ${goal(d.g)}. Если сменить вид спорта, эти отрезки пропадут. Энергия и ход останутся.</p>
   ${btn('camp','Продолжить · '+names[d.j],'play','primary')}
   <button class="action secondary" data-change="${j}">Отменить и выбрать · ${names[j]}</button>`,'Тренировки')
  return
 }
 if(scene==='camp'){dialog.close();discipline=j;quote='';redraw()}
 else camp(j)
}
function beginDrill(){
 const d=p.drill||startDrill(s,discipline,hard,city,crypto.getRandomValues(new Uint32Array(1))[0]>>>1,planFor(discipline))
 if(!d){const x=remedy(s,discipline,hard);if(x)info(x[2]);return}
 clearView();drilling=true;g=d.g;p.drill=d;city=g.city
 checkpoint(false)
 countdown(1650)
}
function drillPause(){
 scene='brief'
 progressFrame(`<div class="overline">Тренировка · Пауза</div><h2>${workoutFor(g)?.name??lessons[g.stage]}</h2>${coachSays((workoutFor(g)?.rule??rules[g.stage])+' Банан удваивает два удачных действия за этап.',null)}<h3>${g.hits} из ${goal(g)} · ${stamp(time(g))}</h3>
 ${btn('go','Продолжить','play','primary')}${btn('exit','Сохранить и выйти','save')}${btn('drop','Отменить занятие','close')}`)
}
function drillEnd(){
 const before=eligible(city,s,p),d=p.drill,j=d.j,r=settleDrill(s,d)
 if(r?.ok&&d.g.plan!=null){
  p.plans??={};p.plans[j]=(d.g.plan+1)%3
 }
 delete p.drill;save();g=null;drilling=false;camp()
 if(!r?.ok){info(r?.message||'Занятие уже записано');return}
 say(r.tag);redraw()
 const ok=eligible(city,s,p),up=!before&&ok,join=ok&&p.invite?.city===city
 modal(up?'Допуск получен!':r.bonus?'Чистая работа!':'Готово!',`
 <div class="gain s${j}">${icon(symbols[j],40)}${names[j]}<b>${r.from} → ${r.to}</b></div>
 <div class="split">${stamp(d.g.splits[0])} · Ошибок ${d.g.miss}<b>+${r.coins} крошек</b></div>
 <p>${r.tag}</p>
 ${workoutFor(d.g)?'<p>Следом в этой дисциплине — «'+workouts[j][planFor(j)].name+'».</p>':''}
 ${r.bonus&&r.to<100?'<small class="extraPoint">+1 за технику уже в результате</small>':''}
 <p>${up?'Открыт старт «'+cities[city].name+'». '+chapters[city].opening:ok?'Можно выходить на старт.':'Дальше · '+names[discipline]+' · '+s.skills[symbols[discipline]]+' из '+norms[city][discipline]}</p>
 ${join?btn('invite','Войти к другу','users','primary'):ok?btn('goalmap','На старт · '+cities[city].name,'flag','primary'):btn('close','Следующее занятие','bolt','primary')}
 ${btn('athlete','К атлету','user')}`,(d.intense?'Интервалы':'Легко')+' · День '+s.day)
}

const nameBox=()=>`<label class="field">Имя в игре<input id="name" value="${esc(p.name)}" maxlength="20" autocomplete="nickname" autocapitalize="words"></label>`
function remember(explicit=false){
 const name=$('name')?.value.trim()
 if(explicit||name&&name!==p.name){
  if(!chooseNickname(p,name)){info('Введи имя или прозвище');return false}
  save()
 }
 return true
}
function account(){
 modal('Мой атлет',`${nameBox()}<p>Имя увидит твой соперник в новой комнате. Навыки, рецепты и крошки общие для тренировок и тура.</p>
 ${btn('rename','Сохранить','check','primary')}${p.priorNickname?btn('returnName','Вернуть прежнее имя','user'):''}${btn('athlete','К атлету','user')}${btn('guide','План на день','book')}${btn('help','Как играть','help')}${btn('results','Мои гонки','cup')}${btn('pair','Комнаты для двоих','users')}
 <p>Соло и личные рекорды хранятся в этом браузере. Чтобы вернуться в комнату, открой игру здесь же. После очистки данных браузера пропадёт доступ к сохранениям.</p><a class="classic" href="/camp/classic.html">${s.activeRace?'Продолжить прежнюю гонку':'Архивный лагерь'} · старая версия</a>`,'Профиль')
}
function results(){
 const pending=Object.values(p.solo)
 const runs=p.history.map((r,i)=>`<button class="entry" data-record="${i}">${flag(r.city)}<div>${cities[r.city].name}<small>${new Date(r.date).toLocaleDateString('ru-RU')} · ${r.room?'Вдвоём':'Соло'}</small></div><b>${stamp(r.ms)}</b></button>`).join('')
 modal('Мои гонки',`${p.drill?btn('camp','Сохранённая тренировка','bolt'):''}${p.invite?btn('invite','Приглашение · '+cities[p.invite.city].name,'users'):''}${pending.length?'<h3>Продолжить</h3>':''}${pending.map(({g})=>`<button class="entry" data-solo="${g.city}">${flag(g.city)}<div>${cities[g.city].name}<small>${sports[g.stage]}</small></div><b>${percent(g)}%</b></button>`).join('')}
 ${roomList()}<h3>Финиши</h3>${runs||'<p>Здесь появятся время трёх этапов, очки и лучшие результаты. Заверши первую гонку в Москве.</p>'}
 ${btn('map','Карта стартов','map','primary')}`,`${Object.keys(p.best).length} из 6 городов`)
}
function roomList(){
 const list=recent().filter(x=>Date.now()-x.ts<30*86400000)
 return list.length?`<h3>Парные гонки</h3>${list.slice(0,12).map(x=>`<button class="entry" data-room="${esc(x.code)}">${icon('users')}<div>${cities[x.g.city].name}<small>${esc(x.code)} · ${x.g.mode==='done'?'Финиш':percent(x.g)+'%'}</small></div><b>Открыть</b></button>`).join('')}`:''
}
function record(i){
 const r=p.history[i]
 modal(cities[r.city].name,`<div class="result-time">${stamp(r.ms)}</div>${splits(r)}<p>${r.score} очков · Серия ${r.max} · Штраф ${r.miss} с</p>${btn('results','Все результаты','cup')}`,r.room?'Вдвоём':'Соло')
}
function splits(x){return x.splits.map((v,j)=>`<div class="split s${j}">${icon(symbols[j],30)}${sports[j]}<b>${stamp(v)}</b></div>`).join('')}
function pair(code=''){
 const can=eligible(city,s,p)
 const pending=recent().find(x=>x.g.city===city&&x.g.mode!=='done'&&Date.now()-x.ts<30*86400000)
 const resume=(!code&&pending)?`<button class="action primary" data-room="${esc(pending.code)}">${icon('play')}Вернуться · ${esc(pending.code)}</button>`:''
 modal(code?'Приглашение':'Играть вдвоём',`${resume}${nameBox()}
 ${code&&p.invite?.code===code?'<p>'+cities[p.invite.city].name+' · Сохранённое приглашение</p>':''}
 ${code?'':!can?`<p>Для гонки вдвоём у каждого должен быть допуск к старту «${cities[city].name}». Набери форму или вернись в свою комнату.</p>${btn('camp','К тренировкам','bolt','primary')}`:`<p>Создай комнату для старта «${cities[city].name}» и отправь ссылку другу. Гонка начнётся, когда оба будут готовы.</p>${btn('create','Создать комнату','users','primary')}`}
 <label class="field">Код приглашения<input id="code" value="${esc(code)}" placeholder="8 символов" autocapitalize="characters" maxlength="9" spellcheck="false" autocomplete="off"></label>${btn('join','Подключиться','play',code?'primary':'secondary')}
 ${code&&p.invite?.code===code?btn('forget','Убрать приглашение','close'):''}
 <p>Возвращайся в том же браузере. Комната хранится 30 дней с последней записи.</p>${roomList()}`,'Два игрока')
}
async function request(op,extra={}){
 let r
 try{r=await fetch('/api/race',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:p.id,name:p.name,op,...extra}),signal:AbortSignal.timeout(9000)})}
 catch{throw Error('Нет связи с игрой. Попробуй ещё раз.')}
 let data=await r.json().catch(()=>null)
 if(r.status===409&&cities[data?.city])throw Object.assign(Error(data.error),{need:data.city})
 if(!r.ok||!data?.code)throw Error(data?.error||'Комната временно недоступна')
 return data
}
async function connect(op,code){
 if(waiting)return
 if(op==='join'&&!/^[A-Z2-9]{8}$/.test(code)){info('Введи 8 символов кода');return}
 remember();waiting=true
 const ref=++session
 const actions=[...dialog.querySelectorAll('button.action,button.entry')]
 actions.forEach(x=>x.disabled=true)
 try{
  const result=await request(op,{code,city,ticket:ticket(s,p)})
  if(ref!==session)return
  dialog.close();globe?.destroy();globe=null;drilling=false;if(p.invite?.code===result.code)delete p.invite;if(location.hash)history.replaceState(null,'',location.pathname+location.search)
  room=result;city=result.city;p.sel=city
  const local=p.rooms[room.code]
  g=local&&local.g.rev>room.me.g.rev&&room.me.g.mode!=='done'?local.g:structuredClone(room.me.g)
  migrateRace(g);current='pair-'+room.code;serverDiff=room.now-Date.now()
  if(!room.start||room.start>room.now)lobby()
  else if(g.stage===3)endRace()
  else if(g.mode==='brief')brief()
  else{g.mode='pause';brief(true)}
  checkpoint(false)
  const loop=async()=>{if(ref!==session)return;if(!document.hidden)await updateRoom();if(ref===session&&!(room?.peer?.g.stage===3&&room?.me?.g.stage===3))setTimeout(loop,scene==='finish'?2800:1200)}
  setTimeout(loop,500)
 }catch(e){
  if(ref===session&&e.need!=null){
   p.invite={city:e.need,code};save()
   modal('Нужен допуск',`<p>Друг зовёт на старт «${cities[e.need].name}». Код сохранён. Второе место пока свободно. ${e.need>unlocked(p.best)?'Первым делом пройди старт «'+cities[unlocked(p.best)].name+'».':''}</p>
   ${requirements(s,e.need)}${btn('prepare','Подготовиться','bolt','primary')}${btn('forget','Убрать приглашение','close')}`,'Игра вдвоём')
  }else if(ref===session){info(e.message);if(room&&!dialog.open)map()}
 }
 finally{if(ref===session)waiting=false;actions.forEach(x=>x.disabled=false)}
}
let serialRequest=0
async function updateRoom(op){
 if(!room)return
 const tag=session,num=++serialRequest,code=room.code
 const needs=room.start&&g.rev>room.me.g.rev&&room.me.g.mode!=='done'&&Date.now()+serverDiff>=room.start
 try{
  const r=await request(op||(needs?'sync':'poll'),{code,g:needs?{...g,clock:Math.round(g.clock)}:undefined})
  if(tag!==session||num<lastSync)return
  lastSync=num;serverDiff=r.now-Date.now()
  const changed=!!r.peer!==!!room.peer||r.ready!==room.ready||r.otherReady!==room.otherReady||r.start!==room.start
  room=r;netError=false
  if(scene==='lobby'&&changed)lobby()
  if(scene==='finish'&&r.peer?.g.mode==='done')$('versus').innerHTML=compare()
  displayPeer()
 }catch(e){if(tag!==session)return;netError=true;displayPeer();if(op||scene==='lobby')info(e.message)}
}
const inviteURL=()=>location.origin+'/#join='+room.code
async function copyInvite(){
 const link=inviteURL()
 try{await navigator.clipboard.writeText(link);info('Ссылка скопирована')}
 catch{const box=$('invitelink');if(box){box.focus();box.select();info('Скопируй выделенную ссылку')}else window.prompt('Ссылка на гонку',link)}
}
async function share(){
 if(navigator.share){try{await navigator.share({title:'Съедобная атлетика',text:'Сыграем в триатлон? '+cities[city].name+' · '+room.code,url:inviteURL()});return}catch(e){if(e.name==='AbortError')return}}
 await copyInvite()
}
function solo(restart=false){
 if(!restart&&!p.solo[city]&&!eligible(city,s,p)){normInfo();return}
 globe?.destroy();globe=null;drilling=false
 dialog.close();session++;room=null;scene='brief'
 const value=p.solo[city]||{g:fresh(city,crypto.getRandomValues(new Uint32Array(1))[0]>>>1),id:crypto.randomUUID()}
 g=value.g;current=value.id
 const resume=['play','pause'].includes(g.mode)
 if(resume)g.mode='pause'
 checkpoint();brief(resume)
}
function checkpoint(push=true){
 if(!g)return
 g.clock=Math.round(g.clock);g.rev++
 if(drilling){save();return}
 if(room)p.rooms[room.code]={g,code:room.code,ts:Date.now()}
 else if(g.mode!=='done')p.solo[city]={g,id:current}
 else delete p.solo[city]
 save()
 if(push&&room&&g.mode!=='play')updateRoom()
}
function progressFrame(inner){
 stopPlay?.();window.scrollTo(0,0)
 root.innerHTML=`<div class="stagePage">${sky}<div class="horizon">${cover(city)}</div>
 <div class="gamebar"><button data-do="exit" class="homebtn">${icon(drilling?'tent':'map',19)} ${drilling?'Лагерь':'Карта'}</button><strong>${flag(city)} ${cities[city].name}</strong>${sound()}</div>
 <section class="stageBox">${inner}</section></div>`
 displayPeer()
}
function peerBox(){return room?'<div id="peer" class="peer"></div>':''}
function displayPeer(){
 const el=$('peer')
 if(!el||!room)return
 const other=room.peer
 if(netError){el.textContent='Восстанавливаем связь…';return}
 if(!other){el.textContent='Ждём второго игрока…';return}
 const q=other.g
 el.innerHTML=`${icon('users',17)}<b>${esc(other.name)}</b> <span>${q.stage===3?'Финиш':q.mode==='pause'?'Пауза':sports[q.stage]} · ${percent(q)}%</span><strong>${stamp(time(q))}</strong>`
}
function pact(){
 const a=challenge(p,g,current)
 return `<div class="pact"><small>Пари с тренером · выбери бонус</small><div class="intensity">
 <button data-pact="precision" aria-pressed="${!a.streak}">До ${a.limit} ошибок <span>+20</span></button>
 <button data-pact="streak" aria-pressed="${a.streak}">Серия ×${a.min} <span>+35</span></button></div></div>`
}
function lobby(){
 scene='lobby'
 const r=room
 if(r.start){countdown(Math.max(0,r.start-Date.now()-serverDiff));return}
 progressFrame(`<div class="overline">Парная гонка</div><h2>Комната на двоих</h2>
 <div class="code">${r.code}</div>
 <div class="players">${[r.me,r.peer].map((x,i)=>`<div>${i?icon('user',26):portrait}<b>${x?esc(x.name):'Друг'}</b><small>${!x?'Ждём входа':(i?r.otherReady:r.ready)?'Готов':'В комнате'}</small></div>`).join('')}</div>
 ${!r.ready?pact():''}
 ${r.peer?`<p>Начнём с плавания. ${rules[0]}</p>${r.ready?'<p class="gold">Ждём готовности соперника…</p>':btn('ready','Я готов','check','primary')}`:
 `<p>Отправь другу ссылку или код комнаты. Откройте игру на разных устройствах.</p>
 <input id="invitelink" aria-label="Ссылка на комнату" readonly value="${inviteURL()}">
 ${btn('copy','Скопировать ссылку','copy','primary')}${btn('share','Поделиться','share')}`}`)
}
function brief(resume=false){
 if(drilling){drillPause();return}
 scene='brief'
 const j=g.stage
 progressFrame(`<div class="overline">${resume?'Пауза':j?'Этап '+j+' пройден':'На старте'} · ${cities[city].kind}</div>
 <div class="pips">${sports.map((s,i)=>`<div class="s${i} ${i>j?'dim':''}">${icon(i<j?'check':symbols[i],32)}</div>`).join('')}</div>
 <h2>${sports[j]}</h2><h3>${distance(cities[city].legs[j])} · ${g.hits} / ${goal(g)}</h3>
 ${coachSays(rules[j]+(g.boost===0?' Нажми на банан для ускорения.':g.boost>0?' Ускорение активно.':' Банан уже съеден.'),null)}
 ${resume?'':`<p class="coachLine">${j===0&&!p.best[city]?chapters[city].opening:chapters[city].lines[j]}</p>`}
 ${!resume&&j===0?`<small class="bounty">${terrain[city]}</small>`:''}
 ${g.splits.length?splits(g):''}${resume?`<div class="split">Пройдено ${percent(g)}%<b>${stamp(time(g))}</b></div>`:''}
 ${!resume&&j===0&&!room?pact():''}
 ${peerBox()}${btn('go',resume?'Продолжить':['Начать заплыв','Сесть на велосипед','Начать бег'][j],'play','primary')}
 ${btn('exit',problem?'На карту':'Сохранить и выйти','map')}${!room&&(resume||j>0)?'<button class="replay" data-do="again">Начать гонку заново</button>':''}`)
}
function countdown(ms=2400){
 scene='countdown'
 const ref=session,until=performance.now()+ms
 progressFrame(`<div class="overline">${sports[g.stage]} · ${drilling?(workoutFor(g)?.name??'Тренировка'):distance(cities[city].legs[g.stage])}</div><div class="number" id="count"></div><p>${workoutFor(g)?.rule??rules[g.stage]}</p>`)
 let prev=0
 function count(){
  if(ref!==session||scene!=='countdown')return
  const left=Math.ceil((until-performance.now())/1000)
  if(left<1){go();return}
  if(left!==prev){tone(400);$('count').textContent=left;prev=left}
  requestAnimationFrame(count)
 }
 count()
}
function go(){
 window.scrollTo(0,0);scene='race';g.mode='play';tone(880,.3)
 stopPlay=runGame({root,g,icon,flag,cover,kit:s.kit,peer:peerBox(),tone,checkpoint,pause,help:workoutFor(g)?.rule??rules[g.stage],onEnd:()=>{
  tone(1040,.4)
  if(drilling)drillEnd()
  else if(g.stage===3)endRace()
  else{checkpoint();brief()}
 }})
 displayPeer()
 if(document.hidden)pause()
}
function pause(){
 if(scene!=='race')return
 stopPlay?.();g.mode='pause';checkpoint();brief(true)
}
function compare(){
 const q=room?.peer?.g
 if(!q||q.stage!==3)return 'Соперник ещё на дистанции. Вернуться к сравнению можно в разделе «Результаты».'
 return (stamp(time(g))===stamp(time(q))?'Ничья':time(g)<time(q)?'Ты выиграл гонку!':'Победил соперник')+' · '+esc(room.peer.name)+' '+stamp(time(q))
}
function endRace(){
 scene='finish'
 const r=claim(s,p,g,current,room?.code,Date.now())
 if(p.pacts)delete p.pacts[current]
 checkpoint()
 const next=unlocked(p.best),a=chapters[city],all=Object.keys(p.best).length===6
 progressFrame(`<div class="overline">${a.title}</div><h2>${all?'Кафе открыто!':'Финиш!'}</h2>
 <div class="result-time">${stamp(time(g))}</div>
 <h3>${p.best[city]?.id===current?'Личный рекорд · ':''}${g.score} очков</h3>${splits(g)}
 <p>Лучшая серия ${g.max} · Штраф ${g.miss} с</p>
 ${room?peerBox()+'<p id="versus">'+compare()+'</p>':''}
 <button class="prize" data-do="menu">${food(city)}<span>${a.dish} · В меню<small>${r.reward?'+'+r.reward+' крошек'+(r.bonus?.ok?' · Пари выиграно':' · Пари проиграно'):'Посмотреть меню'}</small></span></button>
 <p>${a.ending}</p>${coachSays('После гонки теряешь 22 сытости и 16 воды. Загляни в меню. Первое блюдо из тура каждый день за мой счёт.',null)}${btn('athlete','К атлету','user')}
 ${!all?btn('advance','Дальше · '+cities[next].name,'flag','primary'):btn('menu','Открыть меню клуба','meal','primary')}
 ${btn('results','Результаты','cup')}`)
}
function exit(){
 if(scene==='race')pause()
 if(g&&g.mode!=='done'&&scene!=='lobby')checkpoint()
 if(drilling)camp()
 else map()
}
function close(){
 dialog.close()
 if(['athlete','map','camp'].includes(scene)){session++;waiting=false}
 if(location.hash.startsWith('#join'))history.replaceState(null,'',location.pathname+location.search)
}
function visit(i){if(scene==='race')pause();map(i)}
const acts={
 athlete,restMenu,condition:()=>modal(esc(p.name),stateInfo(s,p,city),'Мой атлет · Состояние'),
 show:()=>{dialog.close();walkthrough(scene,advice(s,p,city),discipline,eligible(city,s,p)||!!p.solo[city])},
 map:()=>visit(city),close,camp:()=>camp(),goalmap:()=>visit(city),
 results,account,help,guide,diary,store:shop,menu,normInfo,story:()=>story(),
 rename:()=>{if(remember(true)){dialog.close();redraw();info('Имя сохранено')}},
 returnName:()=>{if(chooseNickname(p,p.priorNickname)){save();dialog.close();redraw();info('Прежнее имя восстановлено')}},
 again:()=>modal('Начать заново?',`<p>Текущая попытка в городе ${cities[city].name} будет заменена. Рекорды и завершённые гонки останутся.</p>${btn('restart','Новая гонка','play','primary')}${btn('close','Отмена')}`),
 restart:()=>{delete p.solo[city];solo(true)},
 pair:()=>pair(),start:()=>solo(),go:()=>countdown(),exit,next:()=>choose(unlocked(p.best)),advance:()=>visit(unlocked(p.best)),
 sound:()=>{p.sound=!p.sound;save();document.querySelectorAll('[data-do="sound"]').forEach(el=>el.outerHTML=sound());tone(720);info(p.sound?'Звук включён':'Звук выключен')},
 plus:()=>globe.scale(.25),minus:()=>globe.scale(-.25),reset:()=>globe.reset(),spin:()=>globe.focus(city),
 create:()=>connect('create'),join:()=>connect('join',$('code').value.trim().toUpperCase().replace(/\s/g,'')),
 invite:()=>{if(p.invite)pair(p.invite.code)},
 forget:()=>{delete p.invite;save();redraw();close()},
 prepare:()=>{city=p.invite?.city??city;camp()},
 ready:()=>updateRoom('ready'),copy:copyInvite,share,pause,
 drill:beginDrill,easy:()=>{hard=false;quote='';redraw()},intense:()=>{hard=true;quote='';redraw()},
 fix:()=>{const r=remedy(s,discipline,hard);if(r)care(r[0]);else beginDrill()},
 dessert:()=>{dialog.close();care('dessert')},uniform:()=>{s.kit='mint';save();shop()},
 drop:()=>modal('Отменить занятие?',`<p>Очки и дела не спишутся. Прогресс этого упражнения обнулится.</p>${btn('discard','Отменить занятие','close','primary')}${btn('close','Оставить','save')}`),
 discard:()=>{delete p.drill;save();camp()}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 if(b.dataset.do!=='sound'&&!('lane' in b.dataset))tone(520,.045)
 const a=b.dataset
 if(a.city!=null)choose(+a.city)
 else if(a.plan!=null&&!p.drill&&workouts[discipline]?.[+a.plan]){
  p.plans??={};p.plans[discipline]=+a.plan;quote='';save();redraw()
  root.querySelector('[data-plan="'+a.plan+'"]')?.focus({preventScroll:true})
 }
 else if(a.train!=null)selectSport(+a.train)
 else if(a.change!=null){delete p.drill;save();camp(+a.change)}
 else if(a.pact){
  p.pacts??={};p.pacts[current]=a.pact;save()
  b.parentElement.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',el===b?'true':'false'))
 }
 else if(a.care)care(a.care)
 else if(a.recipe!=null)recipe(+a.recipe)
 else if(a.visit!=null)visit(+a.visit)
 else if(a.eat!=null){if(eat(s,p,+a.eat)){say('Сегодня на столе '+chapters[+a.eat].dish.toLowerCase()+'. '+advice(s,p,city).text);save();redraw();dialog.close();info(recipeText(+a.eat))}}
 else if(a.buy){const r=buy(s,a.buy);if(r.ok){save();redraw();shop()}info(r.message)}
 else if(a.solo!=null){city=+a.solo;solo()}
 else if(a.record!=null)record(+a.record)
 else if(a.room)connect('poll',a.room)
 else acts[a.do]?.()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('pagehide',pause)
function invite(){
 const match=location.hash.match(/^#join=([A-Z2-9]{8})$/i)
 if(match){if(scene!=='map')visit(city);pair(match[1].toUpperCase())}
 else if(location.hash==='#camp'&&scene!=='camp')camp()
 else if(['#swim','#bike','#run'].includes(location.hash)){if(scene==='race')pause();const j=['#swim','#bike','#run'].indexOf(location.hash);camp(j);selectSport(j)}
 else if(location.hash==='#map'&&scene!=='map')visit(city)
 else if(!location.hash&&scene!=='athlete')athlete()
}
const initial=location.hash
window.addEventListener('hashchange',invite)
dialog.addEventListener('cancel',()=>{if(['athlete','map','camp'].includes(scene)){session++;waiting=false}})
if(initial==='#camp')camp()
else if(initial==='#map')map()
else if(['#swim','#bike','#run'].includes(initial))invite()
else if(initial.startsWith('#join')){map();history.replaceState(null,'',initial);invite()}
else athlete()
