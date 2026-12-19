import {icon} from './art.js'
import {symbols,sports,cities,norms,distance,percent} from './engine.js'
import {level,fitness,readiness} from './camp/game.js'
import {statsRU,advice,chapters,eligible,missing,specialty} from './career.js'
import {esc,food,cinema,btn} from './club.js'

export const sprite=n=>'<i aria-hidden="true" class="pic pic'+n+'"></i>'
export const coachName='Николай'
export const coachPic=()=>'<span class="coachPic">'+sprite(0)+'</span>'
export function coachSays(copy,action='show',label='Покажи'){
 return `<aside class="trainer">${coachPic()}<div><b>Тренер ${coachName}</b><p>${esc(copy)}</p></div>${action?'<button data-do="'+action+'">'+label+'</button>':''}</aside>`
}
const icons={energy:'bolt',water:'drop',fuel:'meal',fatigue:'heart',mood:'happy'}
export function dashboard(s){
 return '<div class="condition">'+['energy','fuel','water','fatigue'].map(k=>`<button data-do="condition" class="bar ${k}">${icon(icons[k],19)}<span>${statsRU[k]}</span><b>${s[k]}</b><i><i style="width:${s[k]}%"></i></i></button>`).join('')+'</div>'
}
export function measures(s){
 return Object.keys(icons).map(k=>`<div class="vital ${k}">${icon(icons[k],18)}${statsRU[k]}<i><i style="width:${s[k]}%"></i></i><b>${s[k]}</b></div>`).join('')
}
export function careButtons(a){
 const list=[['menu','Еда',1],['water','Вода',2],['rest','Отдых',-1],['sleep','Сон',5]]
 return '<div class="chores">'+list.map(([id,text,tile])=>`<button ${id==='menu'?'data-do="menu"':'data-care="'+id+'"'} class="${id===a.action?'recommend':''}">${tile<0?icon('heart',32):sprite(tile)}<span>${text}</span></button>`).join('')+'</div>'
}
export function home(p,s,i,quote){
 const c=cities[i],a=advice(s,p,i),ready=eligible(i,s,p),n=Object.keys(p.best).length
 const live=p.solo[i],t=chapters[i]
 const action=['sleep','water','rest'].includes(a.action)?'care':'do'
 const edit='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4"/></svg>'
 const need=missing(i,s).filter(x=>!x).length
 return `<div class="headquarters">
 <div class="life">
 <section class="view">
 <div class="landscape"></div>
 <div role="img" aria-label="Триатлет · ${a.label}" class="rider pose${a.pose}"></div>
 <div class="identity">
 <button class="day" data-do="guide" title="Ходы на сегодня"><b>ДЕНЬ ${s.day}</b><span>${[1,2,3,4].map(v=>'<i class="'+(v<=s.ap?'full':'')+'"></i>').join('')}</span>${s.ap} из 4 ходов</button>
 <button class="athName" data-do="account" title="Изменить имя"><h1 style="--letters:${Math.max(6,Array.from(p.name).length)}">${esc(p.name)}</h1>${edit}</button>
 <button class="rankName" data-do="condition">Триатлет · Ур. ${level(s)}</button>
 <button class="moodTag tone${a.pose}" data-do="condition">${icon(a.pose===0?'happy':a.pose===1?'heart':'bolt',19)}${a.label}</button>
 <button class="chief" id="nextAction" data-${action}="${a.action}">${icon(({camp:'play',goalmap:'flag',invite:'users',menu:'meal',sleep:'moon',water:'drop',rest:'heart'})[a.action]||'play',21)}${a.cta}</button>
 </div>
 </section>
 <div class="fuelBar">${dashboard(s)}${careButtons(a)}</div>
 </div>
 ${coachSays(quote||a.text)}
 <aside class="passport">
 <button class="destination" data-do="goalmap">
 <div class="tripArt"><svg viewBox="0 0 360 360"><g fill="none" stroke="#ffd175" stroke-width="1.25"><path d="M119 111Q60 51 35 135Q67 115 93 141 Q109 134 122 163 Q210 115 218 192 Q278 88 311 137"/></g><path id="pathline" d="M119 111Q60 51 35 135" fill="none" stroke="#66ffdc" stroke-width="2"/><circle fill="#fff" r="3"><animateMotion dur="4s" repeatCount="indefinite"><mpath href="#pathline"/></animateMotion></circle>${[[119,111],[35,135],[93,141],[122,163],[218,192],[311,137]].map(([x,y],j)=>`<g transform="translate(${x},${y})"><circle r="${i===j?7:4}" fill="none" stroke="#74ffe0" stroke-width="1.4"/><circle r="${i===j?4:2}" fill="#93ffe2"/></g>`).join('')}</svg></div>
 <span class="ticketHead">${icon('flag',17)} ${n===6?'Финал тура':'Следующий старт'}</span>
 <strong>${c.name}</strong>
 <span class="ticketLegs">${c.kind} · ${distance(c.legs.reduce((x,y)=>x+y))}</span>
 <span class="openMap">${icon('map',17)}Карта стартов</span>
 </button>
 <div class="reqs">
 <button class="ticketLabel" data-do="normInfo">${live?'В гонке · '+percent(live.g)+'%':ready?'Допуск получен':'Допуск к старту'} <span>${ready?icon('check',22):need+' из 3'}</span></button>
 ${symbols.map((k,j)=>`<button class="demand s${j}" data-train="${j}">${icon(k,28)}<b>${sports[j]}</b><i><i style="width:${Math.min(100,s.skills[k]*100/norms[i][j])}%"></i></i><span><b>${s.skills[k]}</b> / ${norms[i][j]}</span></button>`).join('')}
 </div>
 <button class="firstPrize" data-do="story">${food(i)}<span>${p.best[i]?'В меню клуба':'Блюдо за финиш'}<b>${t.dish}</b></span>${icon('book',22)}</button>
 <button class="duo" data-do="${p.invite?'invite':'pair'}">${icon('users',20)}${p.invite?'Приглашение · '+cities[p.invite.city].name:'Играть вдвоём'}</button>
 </aside>
 <section class="quick">
 <div class="lineTitle"><h2>Тренировки</h2><button data-do="diary">${icon('book',18)} Дневник</button></div>
 <div class="quickList">${symbols.map((k,j)=>`<button class="quickCard s${j}" data-train="${j}">${cinema(j)}<span>${icon(k,38)}${sports[j]}</span><small>${p.drill?.j===j?'Продолжить · '+p.drill.g.hits+' / '+p.drill.g.drill:((p.drill?'Навык ':'')+s.skills[k]+' / '+norms[i][j])}</small></button>`).join('')}</div>
 </section>
 </div>`
}
export function dailyMenu(s){
 const meal=s.fuel>=96?'Уже сыт':!s.ap?'Нет ходов':'+42 сытости · +8 энергии · 1 ход'
 return `<div class="diner">
 <button data-care="meal" ${s.fuel>=96||!s.ap?'disabled':''}>${sprite(1)}<span>Паста чемпиона<small>${meal}</small></span></button>
 <button data-do="dessert" ${s.today.dessert||s.coins<15?'disabled':''}>${sprite(4)}<span>Десерт дня<small>${s.today.dessert?'Сегодня уже съеден':'+18 сытости · 15 крошек'}</small></span></button>
 <button data-care="water" ${s.water>=95||s.today.drinks>=3?'disabled':''}>${sprite(2)}<span>Фляга<small>+45 воды · осталось ${3-s.today.drinks} из 3</small></span></button>
 </div>`
}
export function stateInfo(s,p,i){
 const a=advice(s,p,i)
 return `<div class="vitals">${measures(s)}</div>
 <div class="split">Специализация<b>${specialty(s)}</b></div>
 <div class="split">Готовность<b>${readiness(s)} из 100</b></div>
 <div class="split">Форма · средний навык<b>${fitness(s)}</b></div>
 <p>Специализация зависит от того, какой навык вырос сильнее. Первые три шкалы заполняй, усталость снижай. Выше 45 усталости навыки растут медленнее. Настроение влияет на общую готовность.</p>
 ${coachSays(a.text,null)}
 ${btn('menu','Покормить','meal','primary')}${btn('restMenu','Восстановление','moon')}`
}
