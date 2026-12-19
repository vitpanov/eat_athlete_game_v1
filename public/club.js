import {icon,portrait,flag,styleCity} from './art.js'
import {cities,sports,symbols,stamp,distance,norms,unlocked,percent} from './engine.js'
import {trainingPreview,GEAR,level,clubChallenge,fitness} from './camp/game.js'
import {chapters,names,lessons,rules,missing,eligible,remedy,suggest,statsRU} from './career.js'
export const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'})[c])
export const btn=(id,label,sym,klass='secondary')=>`<button type="button" class="action ${klass}" data-do="${id}">${sym?icon(sym,22):''}${label}</button>`
export const mini=(id,title,sym)=>`<button type="button" title="${title}" aria-label="${title}" class="mini" data-do="${id}">${icon(sym)}</button>`
export const food=i=>`<span aria-hidden="true" class="dish" style="${styleCity(i)}"></span>`
export const cover=i=>`<div class="postcard" style="${styleCity(i)}"><div></div></div>`
export const serial=i=>String(i+1).padStart(2,'0')
export const cinema=j=>`<div class="cinema" style="--discipline:${j}"><div></div></div>`
export const cost=n=>`<span class="chips">${icon('cookie',18)}${n}</span>`
const values=(s,i,j)=>`<b>${s.skills[symbols[j]]}</b><span> / ${norms[i][j]}</span>`
export function requirements(s,i,select=-1){
 return `<div class="norms">${symbols.map((k,j)=>{
  const n=norms[i][j],val=s.skills[k],ok=val>=n
  return `<button class="norm s${j} ${select===j?'picked':''}" data-train="${j}" aria-label="${names[j]} · ${val} из ${n}" ${select>=0?'aria-pressed="'+(select===j)+'"':''}>
   <span>${icon(k,24)}${j===1?'Вело':sports[j]}</span>
   <div>${values(s,i,j)}${ok?icon('check',15):''}</div>
   <i><i style="width:${Math.min(100,val/n*100)}%"></i></i>
  </button>`
 }).join('')}</div>`
}
export function overview(p,s,i,live,problem){
 const c=cities[i],solo=p.solo[i],best=p.best[i],max=unlocked(p.best)
 const open=eligible(i,s,p)||!!solo,prior=i>max&&!open
 const entry=p.invite?.city===i&&eligible(i,s,p)
 const tag=open?(best?'Финиш':solo?'Гонка начата':'Допуск получен'):prior?'Нужен финиш · '+cities[max].name:'Нужны тренировки'
 const title=chapters[i].title
 const playable=btn('start',solo?'Продолжить · '+percent(solo.g)+'%':best?'Ещё раз':'Начать гонку','play','primary')
 return `<div class="overline"><i class="bars"></i>Старт ${serial(i)} <span>/ 06</span></div>
 <h1 class="${c.name.length>6?'long':''}">${c.name}</h1>
 <div class="country">${flag(i)} ${c.country} <i></i> ${c.kind} <i></i> ${distance(c.legs.reduce((a,b)=>a+b))}</div>
 <div class="legs">${c.legs.map((d,j)=>`<div class="sport s${j}">${icon(symbols[j],38)}<div><small>${sports[j]}</small><b>${distance(d)}</b></div></div>`).join('')}</div>
 <div class="gate">
 <div class="gateTop"><b>${icon(open?'check':'lock',16)}${tag}</b><button data-do="normInfo">Нормативы ${icon('help',16)}</button></div>
 ${requirements(s,i)}
 </div>
 <div class="choices">
 ${open?playable:prior?btn('next','К старту · '+cities[max].name,'flag','primary'):btn('camp',p.drill?'Продолжить':'Тренироваться','bolt','primary')}
 ${entry?btn('invite','К другу','users'):btn('pair',live?'Комната':'Вдвоём','users')}
 </div>
 <button class="storyline" data-do="story">${food(i)}<span>${best?'Рекорд · '+stamp(best.ms):title}</span>${icon('book',18)}</button>
 ${problem?'<small class="notsaved">Сохранение в браузере отключено</small>':''}`
}
export function board(p,s,i){
 const n=Object.keys(p.best).length
 return `<div class="course-title"><h2>Мировой тур</h2><div class="rule"></div><button data-do="menu" class="total">${icon('cup',18)}<b>${n} из 6</b> · Меню клуба</button></div>
 <div class="strip">${cities.map((d,j)=>`<button class="city ${j===i?'chosen':''}" aria-pressed="${j===i}" data-city="${j}">${cover(j)}<span class="rank">${serial(j)}</span>${p.best[j]?`<i class="completed">${icon('check',16)}</i>`:!eligible(j,s,p)&&!p.solo[j]?`<i>${icon('lock',15)}</i>`:'<i class="available">'+icon('play',13)+'</i>'}<strong>${flag(j)}${d.name}</strong>${p.solo[j]?`<em style="width:${percent(p.solo[j].g)}%"></em>`:''}</button>`).join('')}</div>`
}
const ico={energy:'bolt',water:'drop',fuel:'meal',mood:'happy',fatigue:'heart'}
const actions=[['meal','Паста','meal'],['water','Вода','drop'],['rest','Отдых','heart'],['sleep','Сон','moon']]
export function training(p,s,i,j,hard,quote){
 const ready=eligible(i,s,p),k=symbols[j],c=cities[i],club=clubChallenge(s)
 const t=trainingPreview(s,k,hard),fix=remedy(s,j,hard),d=p.drill
 const train=btn('drill',d?'Продолжить · '+d.g.hits+' / '+d.g.drill:'Начать тренировку','play','primary')
 const gaps=missing(i,s)
 const advice=ready?'Допуск получен. Тренер уже держит за тебя кулаки. И пакет с завтраком.':gaps[j]?'До допуска · '+names[j]+'. Осталось набрать '+gaps[j]+'.':'Здесь норматив сдан. Подтяни '+['плавание','велосипед','бег'][suggest(s,i)]+'.'
 const guide=i===0&&s.day===1&&!Object.values(s.trainingCounts).some(Boolean)?'Три короткие тренировки откроют Москву. Пекарь ждёт на финише. Мы уже съели его аванс.':advice
 return `<div class="base">
 <div class="trainingHead"><div><div class="overline"><i class="bars"></i>День ${s.day} · ${s.ap} из 4 дел</div><h1>Тренировки</h1></div>
 <div class="baseTools"><button data-do="diary" aria-label="Дневник">${icon('book',20)}<span>Дневник</span></button><button data-do="store" aria-label="Магазин · ${s.coins} крошек">${icon('shop',20)}${cost(s.coins)}</button></div></div>
 <div class="deck">
 <section class="lesson s${j}">
 <div class="film">${cinema(j)}
 <div class="filmContent"><div class="overline">${names[j]}</div><h2>${lessons[j]}</h2><p>${['Нажимай по очереди на зелёные круги слева и справа.','Держи скорость в зелёной зоне. Зажми для разгона, отпусти для наката.','Нажми на пропуск в нижнем ряду до пересечения линии.'][j]}</p></div></div>
 <div class="workbody">
 <div class="goalTitle"><b>${flag(i)} Цель · ${c.name}</b><button data-do="goalmap" class="${ready?'cleared':''}">${icon(ready?'check':'map',17)}${ready?'На старт':'На карту'}</button></div>
 ${requirements(s,i,j)}
 ${d?`<div class="loadline">Сохранено · ${names[d.j]} · ${d.intense?'Интервалы':'Легко'}<button data-do="drop">Отменить</button></div>`:`<div class="intensity">${[false,true].map(h=>{
 const z=trainingPreview(s,k,h)
 return `<button data-do="${h?'intense':'easy'}" aria-pressed="${hard===h}">${h?'Интервалы':'Легко'} <span>+${Math.min(100-s.skills[k],z.gain)}</span></button>`}).join('')}</div>`}
 <div class="costline">${fix?`<b>${fix[2]}</b>`:`<span>${hard?'10':'6'} ${['гребков','отрезков','рядов'][j]} · 1 дело</span><span>${icon('bolt',16)}−${t.energy} ${icon('meal',16)}−${t.fuel} ${icon('drop',16)}−${t.water}</span>`}</div>
 ${fix?btn('fix',fix[1],ico[fix[0]]||'moon','primary'):train}
 </div></section>
 <section class="athlete">
 <div class="athleteLine"><button data-do="account">${portrait}<span>${esc(p.name)}<small>Уровень ${level(s)} · Форма ${fitness(s)}</small></span></button><button data-do="guide" aria-label="Правила лагеря">${icon('help')}</button></div>
 <div class="vitals">${Object.keys(ico).map(k=>`<div class="vital ${k}">${icon(ico[k],18)}${statsRU[k]}<i><i style="width:${s[k]}%"></i></i><b>${s[k]}</b></div>`).join('')}</div>
 <div class="care">${actions.map(([id,n,ic])=>`<button data-care="${id}">${icon(ic,23)}${n}</button>`).join('')}</div>
 <div class="extras"><button data-do="menu">${food(i)}Кафе</button><button data-care="joy">${icon('coffee',21)}За кофе</button><button data-do="guide">${icon('cup',20)}Задания</button></div>
 <div class="coach"><span>Тренер · ${club.done?'Задание дня выполнено':club.name+' сегодня +12 крошек'}</span><p>${esc(quote||guide)}</p></div>
 ${p.invite?`<button class="pending" data-do="invite">${icon('users',19)}Приглашение · ${cities[p.invite.city].name}</button>`:''}
 </section></div></div>`
}
export function book(s,p){
 const all=Object.keys(p.best).length===6
 return `<p>${all?'Кафе открыто! Все шесть рецептов в меню. Тренер назначил тебя шефом.':'Собери шесть рецептов, чтобы открыть клубное кафе. Каждый финиш добавляет в меню новое блюдо.'} ${s.today.special?'Сегодня шеф уже угощал. Загляни после сна.':'Одно открытое блюдо в игровой день бесплатно.'}</p>
 <div class="recipes">${chapters.map(({effects,dish},i)=>`<button class="recipe ${p.best[i]?'':'unearned'}" data-recipe="${i}">${food(i)}<b>${dish}</b><small>${p.best[i]?icon('check',14):icon('lock',13)}${cities[i].name}</small></button>`).join('')}</div>
 <h3>Вне меню</h3>${btn('dessert','Десерт дня · 15 крошек','cookie')}`
}
export function store(s){
 return '<p>Снаряжение даёт постоянный бонус. Зарабатывай крошки на тренировках и стартах.</p>'+GEAR.map(g=>{
 const owned=s.gear.includes(g.id),kit=g.icon==='shirt'
 return `<button class="entry" data-buy="${g.id}" ${owned&&(!kit||s.kit===g.id)?'disabled':''}>${icon(g.icon,25)}<div>${g.name}<small>${g.desc}</small></div><b>${owned?kit&&s.kit!==g.id?'Надеть':icon('check',19):cost(g.price)}</b></button>`
 }).join('')+(s.kit!=='mint'?btn('uniform','Вернуть жёлтый костюм','shirt'):'')
}
export const recipeText=i=>Object.entries(chapters[i].effects).map(([k,v])=>statsRU[k]+' '+(v>0?'+':'')+v).join(' · ')

