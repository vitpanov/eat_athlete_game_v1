import {cities,sports,symbols,stamp,distance,fresh,unlocked,percent,time,goal,finish} from './engine.js'
import {icon,portrait,flag,styleCity,stars,globe,positions} from './art.js'
import {runGame} from './play.js'
const root=document.querySelector('#tour'),$=id=>document.getElementById(id)
const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'})[c])
const key='edible-world-tour-1'
let problem=false,profile,old
try{profile=JSON.parse(localStorage.getItem(key));old=JSON.parse(localStorage.getItem('tribuddy-v1'))}catch{problem=true}
const p=profile?.v===1&&profile.best&&profile.rooms?profile:{v:1,id:crypto.randomUUID(),name:old?.name||'Батон',sound:!!old?.sound,sel:0,best:{},history:[],solo:{},rooms:{}}
let city=cities[p.sel]?p.sel:0,room=null,g=null,current='',scene='map',stopPlay,session=0,lastSync=0,netError=false,waiting=false,serverDiff=0,audio
function save(){
 try{localStorage.setItem(key,JSON.stringify(p));problem=false}catch{problem=true}
 if($('storage'))$('storage').textContent=problem?'Сохранение в браузере отключено':'Автосохранение включено'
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
const btn=(id,label,sym,klass='secondary')=>`<button type="button" class="action ${klass}" data-do="${id}">${sym?icon(sym,22):''}${label}</button>`
const mini=(id,title,sym)=>`<button type="button" title="${title}" aria-label="${title}" class="mini" data-do="${id}">${icon(sym)}</button>`
const sound=()=>mini('sound',p.sound?'Выключить звук':'Включить звук',p.sound?'sound':'mute')
const serial=i=>String(i+1).padStart(2,'0')
function header(){
 return `<header class="top">
 <button class="brand" data-do="map"><img src="/favicon.svg" alt="" width="50" height="46"><span>СЪЕДОБНАЯ<br><b>АТЛЕТИКА</b></span></button>
 <nav><button class="here" data-do="map">${icon('map',20)}Карта стартов</button><button data-do="results">${icon('cup',20)}Результаты</button><a href="/camp/index.html">${icon('tent',21)}Лагерь</a></nav>
 <div class="tools">${sound()}${mini('help','Как играть','help')}<button class="avatar" data-do="account" title="Профиль" aria-label="Профиль">${portrait}</button></div>
 </header>`
}
const cover=i=>`<div class="postcard" style="${styleCity(i)}"><div></div></div>`
const recent=()=>Object.values(p.rooms).sort((a,b)=>b.ts-a.ts)
function choose(i){
 city=i;p.sel=city;save()
 const c=cities[i],max=unlocked(p.best),locks=i>max,solo=p.solo[i],best=p.best[i]
 const n=Object.keys(p.best).length
 const live=recent().find(x=>x.g.city===i&&x.g.mode!=='done'&&Date.now()-x.ts<30*86400000)
 $('mapspace').innerHTML=globe(i,p.best)
 $('overview').innerHTML=`<div class="overline"><i class="bars"></i>Старт ${serial(i)} <span>/ 06</span></div>
 <h1 class="${c.name.length>6?'long':''}">${c.name}</h1>
 <div class="country">${flag(i)} ${c.country} <i></i> ${c.kind} <i></i> ${distance(c.legs.reduce((a,b)=>a+b))}</div>
 <div class="legs">${c.legs.map((d,j)=>`<div class="sport s${j}">${icon(symbols[j],38)}<div><small>${sports[j]}</small><b>${distance(d)}</b></div></div>`).join('')}</div>
 <div class="choices">
 ${locks?btn('next','На старт · '+cities[max].name,'play','primary'):btn('start',solo?'Продолжить':best?'Повторить гонку':'Начать гонку','play','primary')}
 ${btn('pair',live?'Игра вдвоём':'Играть вдвоём','users')}
 </div>
 <div class="under">${locks?icon('lock',16)+' Сначала пройди старт «'+cities[i-1].name+'»':best?icon('cup',17)+' Лучшее время '+stamp(best.ms):icon('save',18)+`<span id="storage">${problem?'Сохранение в браузере отключено':'Автосохранение включено'}</span>`}</div>`
 $('course').innerHTML=`<div class="course-title"><h2>Мировой тур</h2><div class="rule"></div><div class="total">${icon('cup',18)}<b>${n} из 6</b> ${n===1?'старт пройден':n>=2&&n<=4?'старта пройдено':'стартов пройдено'}</div></div>
 <div class="strip">${cities.map((d,j)=>`<button class="city ${j===i?'chosen':''}" aria-pressed="${j===i}" data-city="${j}">${cover(j)}<span class="rank">${serial(j)}</span>${p.best[j]?`<i class="completed">${icon('check',16)}</i>`:j>max?`<i>${icon('lock',15)}</i>`:''}<strong>${flag(j)}${d.name}</strong>${p.solo[j]?`<em style="width:${percent(p.solo[j].g)}%"></em>`:''}</button>`).join('')}</div>`
 const strip=document.querySelector('.strip'),card=strip.children[i]
 strip.scrollLeft=card.offsetLeft-strip.offsetLeft-(strip.clientWidth-card.clientWidth)/2
 if(zoom!==1)applyZoom()
}
let zoom=1
function applyZoom(){
 const el=$('planet');if(!el)return
 const [x,y]=positions[city]
 el.style.transformOrigin=`${x/10}% ${y/10}%`
 el.style.transform=`scale(${zoom})`;el.style.setProperty('--inv',1/zoom)
}
function map(){
 dialog.close();stopPlay?.();session++;room=null;g=null;current='';waiting=false;netError=false;zoom=1;scene='map'
 if(location.hash)history.replaceState(null,'',location.pathname)
 root.innerHTML=`<div class="home">${sky}${header()}<section class="atlas"><div id="mapspace"></div><div class="shading"></div><div id="overview"></div>
 <div class="zoom">${mini('plus','Приблизить','plus')}${mini('minus','Отдалить','minus')}${mini('reset','Общий вид','focus')}</div></section><section id="course"></section></div>`
 choose(city)
}
function modal(title,html,tag='Мировой тур'){
 dialog.innerHTML=`<div class="dhead">${mini('close','Закрыть','close')}<div class="overline">${tag}</div><h2>${title}</h2></div>${html}`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
const rules=[
 'Нажимай слева или справа, когда синий блок окажется в светлой зоне внизу дорожки.',
 'Выбирай полосу со знаком молнии. К моменту проезда ворот велосипед должен быть на ней.',
 'Нажми на колонку с пропуском в нижнем ряду. Заполни ряд до того, как он пересечёт линию.'
]
function help(){
 modal('Как играть',`<p>Пройди три этапа подряд, чтобы открыть следующий город. Ошибка добавляет секунду к результату. Чем меньше итоговое время, тем лучше.</p>
 ${rules.map((r,j)=>`<div class="how s${j}">${icon(symbols[j],38)}<div><strong>${sports[j]}</strong><p>${r}</p></div></div>`).join('')}
 <p>На телефоне нажимай на дорожки или кнопки. На клавиатуре используй цифры 1–3. Пробел ставит игру на паузу.</p>
 <p>В паре у обоих одинаковая трасса. Паузы и переходы между этапами не входят в зачёт. В лагере можно растить своего атлета отдельно от тура.</p>${btn('close','Понятно','check','primary')}`)
}
const nameBox=()=>`<label class="field">Имя в игре<input id="name" value="${esc(p.name)}" maxlength="20" autocomplete="nickname" autocapitalize="words"></label>`
function remember(){p.name=($('name')?.value.trim()||p.name).slice(0,20);save()}
function account(){
 modal('Мой атлет',`${nameBox()}<p>Имя увидит твой соперник в новой комнате. Прогресс тура и тренировки в лагере сохраняются отдельно.</p>
 ${btn('rename','Сохранить','check','primary')}${btn('results','Мои гонки','cup')}${btn('pair','Комнаты для двоих','users')}
 <p>Соло и личные рекорды хранятся в этом браузере. Чтобы вернуться в комнату, открой игру здесь же. После очистки данных браузера пропадёт доступ к сохранениям.</p>`,'Профиль')
}
function results(){
 const pending=Object.values(p.solo)
 const runs=p.history.map((r,i)=>`<button class="entry" data-record="${i}">${flag(r.city)}<div>${cities[r.city].name}<small>${new Date(r.date).toLocaleDateString('ru-RU')} · ${r.room?'Вдвоём':'Соло'}</small></div><b>${stamp(r.ms)}</b></button>`).join('')
 modal('Мои гонки',`${pending.length?'<h3>Продолжить</h3>':''}${pending.map(({g})=>`<button class="entry" data-solo="${g.city}">${flag(g.city)}<div>${cities[g.city].name}<small>${sports[g.stage]}</small></div><b>${percent(g)}%</b></button>`).join('')}
 ${roomList()}<h3>Финиши</h3>${runs||'<p>Здесь появятся время трёх этапов, очки и лучшие результаты. Заверши первую гонку в Москве.</p>'}
 ${btn('map','Карта стартов','map','primary')}`,`${Object.keys(p.best).length} из 6 городов`)
}
function roomList(){
 const list=recent().filter(x=>Date.now()-x.ts<30*86400000)
 return list.length?`<h3>Парные гонки</h3>${list.slice(0,12).map(x=>`<button class="entry" data-room="${x.code}">${icon('users')}<div>${cities[x.g.city].name}<small>${x.code} · ${x.g.mode==='done'?'Финиш':percent(x.g)+'%'}</small></div><b>Открыть</b></button>`).join('')}`:''
}
function record(i){
 const r=p.history[i]
 modal(cities[r.city].name,`<div class="result-time">${stamp(r.ms)}</div>${splits(r)}<p>${r.score} очков · Серия ${r.max} · Штраф ${r.miss} с</p>${btn('results','Все результаты','cup')}`,r.room?'Вдвоём':'Соло')
}
function splits(x){return x.splits.map((v,j)=>`<div class="split s${j}">${icon(symbols[j],30)}${sports[j]}<b>${stamp(v)}</b></div>`).join('')}
function pair(code=''){
 const max=unlocked(p.best)
 const pending=recent().find(x=>x.g.city===city&&x.g.mode!=='done'&&Date.now()-x.ts<30*86400000)
 const resume=(!code&&pending)?`<button class="action primary" data-room="${pending.code}">${icon('play')}Вернуться · ${pending.code}</button>`:''
 modal(code?'Приглашение':'Играть вдвоём',`${resume}${nameBox()}
 ${code?'':`<p>Создай комнату для старта «${cities[Math.min(city,max)].name}» и отправь ссылку другу. Гонка начнётся, когда оба будут готовы.</p>${btn('create','Создать комнату','users','primary')}`}
 <label class="field">Код приглашения<input id="code" value="${esc(code)}" placeholder="8 символов" autocapitalize="characters" maxlength="9" spellcheck="false" autocomplete="off"></label>${btn('join','Подключиться','play',code?'primary':'secondary')}
 <p>Возвращайся в том же браузере. Комната хранится 30 дней с последней записи.</p>${roomList()}`,'Два игрока')
}
async function request(op,extra={}){
 let r
 try{r=await fetch('/api/race',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:p.id,name:p.name,op,...extra}),signal:AbortSignal.timeout(9000)})}
 catch{throw Error('Нет связи с игрой. Попробуй ещё раз.')}
 let data=await r.json().catch(()=>null)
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
  const result=await request(op,{code,city:Math.min(city,unlocked(p.best))})
  if(ref!==session)return
  dialog.close();if(location.hash)history.replaceState(null,'',location.pathname)
  room=result;city=result.city;p.sel=city
  const local=p.rooms[room.code]
  g=local&&local.g.rev>room.me.g.rev&&room.me.g.mode!=='done'?local.g:structuredClone(room.me.g)
  current='pair-'+room.code;serverDiff=room.now-Date.now()
  if(!room.start||room.start>room.now)lobby()
  else if(g.stage===3)endRace()
  else if(g.mode==='brief')brief()
  else{g.mode='pause';brief(true)}
  checkpoint(false)
  const loop=async()=>{if(ref!==session)return;if(!document.hidden)await updateRoom();if(ref===session&&!(room?.peer?.g.stage===3&&room?.me?.g.stage===3))setTimeout(loop,scene==='finish'?2800:1200)}
  setTimeout(loop,500)
 }catch(e){if(ref===session){info(e.message);if(room&&!dialog.open)map()}}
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
function solo(){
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
 if(room)p.rooms[room.code]={g,code:room.code,ts:Date.now()}
 else if(g.mode!=='done')p.solo[city]={g,id:current}
 else delete p.solo[city]
 save()
 if(push&&room&&g.mode!=='play')updateRoom()
}
function progressFrame(inner){
 stopPlay?.()
 root.innerHTML=`<div class="stagePage">${sky}<div class="horizon">${cover(city)}</div>
 <div class="gamebar"><button data-do="exit" class="homebtn">${icon('map',19)} Карта</button><strong>${flag(city)} ${cities[city].name}</strong>${sound()}</div>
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
function lobby(){
 scene='lobby'
 const r=room
 if(r.start){countdown(Math.max(0,r.start-Date.now()-serverDiff));return}
 progressFrame(`<div class="overline">Парная гонка</div><h2>Комната на двоих</h2>
 <div class="code">${r.code}</div>
 <div class="players">${[r.me,r.peer].map((x,i)=>`<div>${i?icon('user',26):portrait}<b>${x?esc(x.name):'Друг'}</b><small>${!x?'Ждём входа':(i?r.otherReady:r.ready)?'Готов':'В комнате'}</small></div>`).join('')}</div>
 ${r.peer?`<p>Начнём с плавания. Лови синие блоки в светлой зоне, нажимая слева или справа. Оба готовы? Стартуем!</p>${r.ready?'<p class="gold">Ждём готовности соперника…</p>':btn('ready','Я готов','check','primary')}`:
 `<p>Отправь другу ссылку или код комнаты. Откройте игру на разных устройствах.</p>
 <input id="invitelink" aria-label="Ссылка на комнату" readonly value="${inviteURL()}">
 ${btn('copy','Скопировать ссылку','copy','primary')}${btn('share','Поделиться','share')}`}`)
}
function brief(resume=false){
 scene='brief'
 const j=g.stage
 progressFrame(`<div class="overline">${resume?'Пауза':j?'Этап '+j+' пройден':'На старте'} · ${cities[city].kind}</div>
 <div class="pips">${sports.map((s,i)=>`<div class="s${i} ${i>j?'dim':''}">${icon(i<j?'check':symbols[i],32)}</div>`).join('')}</div>
 <h2>${sports[j]}</h2><h3>${distance(cities[city].legs[j])} · ${g.hits} / ${goal(g)}</h3>
 <p>${rules[j]}</p>
 ${g.splits.length?splits(g):''}${resume?`<div class="split">Пройдено ${percent(g)}%<b>${stamp(time(g))}</b></div>`:''}
 ${peerBox()}${btn('go',resume?'Продолжить':['Начать заплыв','Сесть на велосипед','Начать бег'][j],'play','primary')}
 ${btn('exit',problem?'На карту':'Сохранить и выйти','map')}${!room&&(resume||j>0)?'<button class="replay" data-do="again">Начать гонку заново</button>':''}`)
}
function countdown(ms=2400){
 scene='countdown'
 const ref=session,until=performance.now()+ms
 progressFrame(`<div class="overline">${sports[g.stage]} · ${distance(cities[city].legs[g.stage])}</div><div class="number" id="count"></div><p>${rules[g.stage]}</p>`)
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
 scene='race';g.mode='play';tone(880,.3)
 stopPlay=runGame({root,g,icon,flag,cover,peer:peerBox(),tone,checkpoint,pause,help:rules[g.stage],onEnd:()=>{
  tone(1040,.4)
  if(g.stage===3)endRace()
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
 scene='finish';finish(p,g,current,room?.code,Date.now());checkpoint()
 const next=unlocked(p.best)
 progressFrame(`<div class="overline">${cities[city].theme}</div><h2>Финиш!</h2>
 <div class="result-time">${stamp(time(g))}</div>
 <h3>${p.best[city]?.id===current?'Личный рекорд · ':''}${g.score} очков</h3>${splits(g)}
 <p>Лучшая серия ${g.max} · Штраф ${g.miss} с</p>
 ${room?peerBox()+`<p id="versus">${compare()}</p>`:''}
 ${next>city?btn('advance','Дальше · '+cities[city+1].name,'flag','primary'):btn('map','Карта стартов','map','primary')}
 ${btn('results','Результаты','cup')}`)
}
function exit(){
 if(scene==='race')pause()
 if(g&&g.mode!=='done'&&scene!=='lobby')checkpoint()
 map()
}
const acts={
 map:exit,close:()=>{dialog.close();if(scene==='map'){session++;waiting=false}if(location.hash)history.replaceState(null,'',location.pathname)},
 results,account,help,rename:()=>{remember();dialog.close();info('Имя сохранено')},
 again:()=>modal('Начать заново?',`<p>Текущая попытка в городе ${cities[city].name} будет заменена. Рекорды и завершённые гонки останутся.</p>${btn('restart','Новая гонка','play','primary')}${btn('close','Отмена')}`),
 restart:()=>{delete p.solo[city];solo()},
 pair:()=>pair(),start:solo,go:()=>countdown(),exit,next:()=>choose(unlocked(p.best)),advance:()=>{city++;exit()},
 sound:()=>{p.sound=!p.sound;save();document.querySelectorAll('[data-do="sound"]').forEach(el=>el.outerHTML=sound());tone(720);info(p.sound?'Звук включён':'Звук выключен')},
 plus:()=>{zoom=Math.min(1.7,zoom+.2);applyZoom()},minus:()=>{zoom=Math.max(.72,zoom-.2);applyZoom()},reset:()=>{zoom=1;applyZoom()},
 create:()=>connect('create'),join:()=>connect('join',$('code').value.trim().toUpperCase().replace(/\s/g,'')),
 backpair:()=>connect('poll',recent().find(x=>x.g.city===city&&x.g.mode!=='done').code),
 ready:()=>updateRoom('ready'),copy:copyInvite,share,pause
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 if(b.dataset.do!=='sound')tone(520,.045)
 if(b.dataset.city!=null)choose(+b.dataset.city)
 else if(b.dataset.solo!=null){city=+b.dataset.solo;solo()}
 else if(b.dataset.record!=null)record(+b.dataset.record)
 else if(b.dataset.room)connect('poll',b.dataset.room)
 else acts[b.dataset.do]?.()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('pagehide',pause)
function invite(){
 const match=location.hash.match(/^#join=([A-Z2-9]{8})$/i)
 if(match){if(scene!=='map')exit();pair(match[1].toUpperCase())}
}
const initial=location.hash
window.addEventListener('hashchange',invite)
dialog.addEventListener('cancel',()=>{if(scene==='map'){session++;waiting=false}})
map();if(initial){history.replaceState(null,'',initial);invite()}
