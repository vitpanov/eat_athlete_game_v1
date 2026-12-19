import {icon} from './art.js'
import {coachName,coachPic} from './hub.js'
import {esc} from './club.js'
import {rules} from './career.js'

// Put the pointer on the real control. A highlighted action can be used immediately.
let detach
export function dismiss(){detach?.();detach=null}
export function walkthrough(scene,a,j,open){
 dismiss()
 const steps=scene==='athlete'?[
  ['.condition','Энергия, сытость и вода нужны для тренировки. Если усталость выше 45, дай отдохнуть. Нажми на шкалы, чтобы увидеть детали.'],
  ['.chores','«Еда» открывает меню. Паста стоит один ход, вода бесплатна. Сон начинает следующий день сразу.'],
  ['.passport','Здесь цель и три норматива. Нажми на навык, чтобы потренироваться. Каждый новый финиш добавит блюдо в меню.'],
  ['#nextAction',a.text]
 ]:scene==='camp'?[
  ['.workbody .norms','Выбери вид спорта. Первое число — твой навык, второе — цель для допуска.'],
  ['.workbody .workoutPlans','Здесь три программы. Нажми на график, чтобы сменить задание. После финиша я предложу следующее.'],
  ['.workbody .intensity','«Легко» — короткая тренировка. Интервалы быстрее и требуют больше сил. Число с плюсом — прибавка к навыку.'],
  ['.workbody .primary',document.querySelector('[data-do="fix"]')?'На тренировку пока не хватает сил. Эта кнопка подскажет, как восстановиться.':(document.querySelector('.filmContent p')?.textContent||rules[j])+' Нажми, чтобы попробовать.']
 ]:[
  ['#mapspace','Вращай Землю пальцем. Нажми на город или выбери его открытку под картой.'],
  ['.gate','Подтяни все три навыка и финишируй в предыдущих городах. Нажми на число, чтобы выбрать тренировку.'],
  ['.choices',open?'Нажми на жёлтую кнопку для одиночной гонки. Или выбери «Вдвоём» и отправь другу ссылку.':'Здесь можно перейти к подготовке или открыть приглашение друга. Для парной гонки допуск нужен обоим.']
 ]
 const seq=steps.filter(([q])=>document.querySelector(q))
 if(!seq.length)return
 const ring=document.createElement('div'),card=document.createElement('aside')
 ring.className='spot';card.className='guideCard';card.setAttribute('role','dialog');card.setAttribute('aria-label','Подсказки тренера')
 document.body.append(ring,card)
 let k=0,el
 function position(){
  if(!el?.isConnected){dismiss();return}
  const r=el.getBoundingClientRect(),h=card.offsetHeight
  const w=Math.min(r.width,innerWidth-16),height=Math.min(r.height,innerHeight*.54)
  Object.assign(ring.style,{width:w+8+'px',height:height+8+'px',top:r.top-4+'px',left:r.left-4+'px'})
  const top=r.top+height+14+h<innerHeight-8?r.top+height+14:r.top-h-14
  card.style.top=Math.max(8,Math.min(innerHeight-h-8,top))+'px'
  card.style.left=Math.max(10,Math.min(innerWidth-card.offsetWidth-10,r.left+w/2-card.offsetWidth/2))+'px'
 }
 function display(){
  el=document.querySelector(seq[k][0])
  card.innerHTML=`${coachPic()}<div><b>${coachName} · ${k+1} / ${seq.length}</b><p>${esc(seq[k][1])}</p><button class="nextTip">${k===seq.length-1?'Понятно':'Дальше'}</button></div><button class="quitTip" aria-label="Закрыть подсказку">${icon('close')}</button>`
  card.querySelector('.nextTip').onclick=()=>{if(++k<seq.length)display();else dismiss()}
  card.querySelector('.quitTip').onclick=dismiss
  el.scrollIntoView({block:'center',behavior:'instant'})
  position();card.querySelector('.nextTip').focus({preventScroll:true})
 }
 function outside(e){if(!card.contains(e.target))dismiss()}
 function key(e){if(e.key==='Escape')dismiss()}
 document.addEventListener('pointerdown',outside,true);document.addEventListener('keydown',key)
 window.addEventListener('resize',position);window.addEventListener('scroll',position)
 detach=()=>{
  card.remove();ring.remove();document.removeEventListener('pointerdown',outside,true);document.removeEventListener('keydown',key)
  window.removeEventListener('resize',position);window.removeEventListener('scroll',position)
 }
 display()
}
