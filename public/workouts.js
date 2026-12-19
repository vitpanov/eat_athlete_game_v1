// Each chart loops after ten cues. A miss never runs out of course.
// Keep charts in the checkpoint so pauses and future menu choices can't move a cue.
export const workouts=[
 [
  ['Прибой','Жми на зелёный круг. После длинной волны жди быстрый гребок.','Длинная волна даёт передышку. Следи за кольцом, оно сожмётся быстрее на короткой.',[100,115,78,94,124,80,110,89,109,84]],
  ['Двойки','Два гребка левой, два правой. Между парами длинная пауза.','Жми дважды одной рукой, каждый раз на зелёный. Вторая вспышка приходит быстрее.',[100,72,136,72,135,72,136,72,135,72]],
  ['Шторм','Круги качаются, кольцо то замирает, то резко сжимается. Жми на зелёный.','Жми в любом месте нужной половины экрана. Лови цвет!',[100,72,129,79,71,134,87,74,114,70]]
 ],[
  ['Холмы','Держи скорость в зелёной зоне. На подъёме дольше жми педаль.','Смотри на профиль. Перед спуском отпусти педаль чуть раньше.',[0,4,6,-3,-5,2,5,-4,-1,0]],
  ['Перевал','Длинный подъём и крутой спуск. На вершине переходи на накат.','На крутом спуске скорость почти не падает. Оставь запас до края зоны.',[2,5,7,9,8,2,-7,-9,-6,-2]],
  ['Спринты','Зелёная зона смещается. Чередуй разгон и накат по её границам.','Цель меняется по ходу трассы. Сначала догони зелёную зону, потом дай велосипеду катиться.',[0,-2,-4,3,4,-3,-5,3,5,0]]
 ],[
  ['Парк','Выбери дорожку с галочкой. На спуске барьеры летят быстрее.','На подъёме есть время осмотреться. На спуске жми сразу, как увидишь галочку.',[0,3,6,2,-5,-3,4,6,-4,0]],
  ['Серпантин','Переходи с края на край через центр. На поворотах меняется уклон.','Ищи галочку. За крайней дорожкой всегда идёт центр. Срезать через кусты нельзя.',[2,7,-4,-6,5,7,-6,-3,5,-5]],
  ['С горы','После короткого подъёма — быстрый спуск. Успей сменить дорожку!','На спуске просвет каждый раз в другом месте. После вершины готовься жать быстрее.',[3,5,1,-5,-7,-9,-6,-8,-9,-7]]
 ]
].map(group=>group.map(([name,rule,tip,shape])=>({name,rule,tip,shape})))
export const active=g=>!!g.drill&&g.stage===g.sessionSport&&!!workouts[g.stage]?.[g.plan]
export function chart(g){
 const shape=workouts[g.stage][g.plan].shape
 // Small deterministic swells vary each swim without changing the paired drill.
 const route=shape.map((x,i)=>g.stage===0&&i&&g.plan!==1?x+((g.seed>>>(i*3))%11)-5:x)
 const times=[0]
 for(let i=1;i<=route.length;i++){
  const v=route[i%route.length]
  const factor=g.stage===0?v/100:1+v*.035
  times.push(times[i-1]+Math.round(g.stage===0?Math.max(620,(1390-g.effort*82)*factor):Math.max(810,(1190-g.effort*90)*factor)))
 }
 return {route,times}
}
export function scheduled(g,i){
 const {times}=g.course,n=times.length-1
 return (g.stage===0?1450:2100)+Math.floor(i/n)*times[n]+times[i%n]
}
export const interval=(g,i=g.at)=>i?scheduled(g,i)-scheduled(g,i-1):scheduled(g,0)
export function interpolate(route,x){
 const n=route.length,i=Math.floor(x)%n,t=x%1
 return route[i]+(route[(i+1)%n]-route[i])*(3-2*t)*t*t
}
export function coursePosition(g){
 if(g.stage===1)return (g.hits+Math.min(g.boost>0?2:1,g.drill-g.hits)*g.roll/(970-g.effort*42))*9/g.drill
 return Math.max(0,g.at-(scheduled(g,g.at)-g.clock)/interval(g))
}
export function slopeAt(g){
 return g.stage===1?interpolate(g.course.route,coursePosition(g)):g.course.route[g.at%10]
}
export function swimMotion(g,reduced=false){
 const len=interval(g),dt=scheduled(g,g.at)-g.clock
 const ratio=Math.max(0,Math.min(1,dt/len)),s=g.plan
 const curve=s===2?[.56,1.8,.66,2.1][g.at%4]:s===1?1.12:g.at%2?.78:1.32
 const t=g.clock*.001*(s===2?4.7:3.1)+g.seed%23
 const amp=reduced?0:[.085,.06,.134][s]
 return {ring:dt<0?dt/len:Math.pow(ratio,reduced?1:curve),t,amp,
  bob:j=>reduced?0:amp*(.76*Math.sin(t+j*2.7)+.24*Math.sin(t*1.9+j)),
  label:len<1100?'Рывок':len>1500?'Длинная волна':'Ровный гребок'}
}
