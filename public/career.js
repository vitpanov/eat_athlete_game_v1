import {cities,symbols,qualified,ticket,unlocked,norms,fresh,finish} from './engine.js'
import {canTrain,act,clamp,trainingPreview} from './camp/game.js'

export const names=['Плавание','Велосипед','Бег']
export const lessons=['Ритм гребка','Чувство темпа','Быстрые ноги']
export const rules=[
 'Чередуй руки. Нажми слева или справа, когда круг загорится зелёным.',
 'Зажми педаль для разгона, отпусти для наката. Дистанция идёт только в зелёной зоне. На 50 км/ч получишь штраф.',
 'Нажимай на колонку с дыркой в нижнем ряду. Заполни ряд до пересечения линии.'
]
export const chapters=[
 ['Круассан','Спринт за круассаном','На открытие нашего кафе тренер заказал меню. Там три геля и кипяток. Спасаем завтрак! Первый рецепт ждёт на финише в Москве.',
  'Тренер считает круги. Утки считают, сколько нас вылезло обратно.',
  'Шлем застегни. Он важнее, чем идеально ровная линия загара.',
  'В пекарне остался один круассан. Судя по темпу, об этом знают все.',
  'Круассан доехал до клуба в виде крошек. Хорошо, что рецепт был в другом кармане.',{fuel:30,energy:12}],
 ['Чуррос','Дело о пропавшем шоколаде','Испанский кондитер готов подарить нам рецепт чуррос. Пока мы искали переводчика, тренер выпил весь соус. Придётся отрабатывать.',
  'Буй круглый и оранжевый. За человеком в такой же шапке не плыви.',
  'На набережной попутный ветер. Сфотографируй. Друзья всё равно не поверят.',
  'Тот, кто первым добежит до кафе, объясняет официанту, куда делся шоколад.',
  'Бариста принёс ещё соуса и две соломинки. Кажется, это у них не первый триатлон.',{fuel:22,energy:18}],
 ['Симит','Бублик на два континента','В Стамбуле пекарь обещал научить нас делать симит, если довезём хоть один целым. За спиной уже пристроилась чайка.',
  'Течение сносит в Азию. Завтрак остался в Европе. Выбор очевиден.',
  'Чайка села на колесо. Судья пока не решил, считается ли это драфтингом.',
  'На табличке «Ещё чуть-чуть». Проверено. Это местное название десяти километров.',
  'Доставили! Чайке достался кунжут, клубу — рецепт, судье — объяснительная.',{fuel:40,fatigue:-10}],
 ['Финики','Свидание в Манаме','Тренер написал в отель «We need dates». Мы имели в виду финики. А в отеле уже накрыли столик на двоих.',
  'Вода солёная. Попытка заправить ею флягу отклонена.',
  'На развороте ветер тоже развернулся. Работает персонально с тобой.',
  'Ужин при свечах через полчаса. Дресс-код — финишная медаль.',
  'Бронь на двоих использовали ты и велосипед. Для него даже вынесли стул.',{energy:24,fuel:24}],
 ['Манго с рисом','Беглый завтрак','На Пхукете наш повар ушёл за манго. Вернулась обезьяна в его кепке. Догоняй, там под козырьком рецепт!',
  'Видимость прекрасная. Видно даже, как остальные уплывают.',
  'Горка, ещё горка и маленькая горка. В описании трассы это называлось «вид на море».',
  'На пункте питания лёд. На голове лёд. Осталось убедить часы, что нам прохладно.',
  'Кепку обменяли на банан. Повар всё это время ждал у другого финишного створа.',{water:28,fuel:32,energy:10}],
 ['Моти','Полный фарш','До открытия кафе одна гонка и один пустой раздел в меню. Токийский кондитер берёт на стажировку только после полных 226 км.',
  'Волнуешься? Это нормально. Даже у воды сегодня волны.',
  'На 180 километров хватит времени придумать название кафе. И успеть с ним поругаться.',
  'Последние 42,2 км. За поворотом уже видно очередь. Надеюсь, это к нам.',
  'Кафе открыто! Первыми пришли чайка из Стамбула и велосипед из Манамы. Оба заказали моти. Тренер попросил гель.',{energy:24,fatigue:-22,fuel:22}]
].map(([dish,title,opening,...r])=>({dish,title,opening,lines:r.slice(0,3),ending:r[3],effects:r[4]}))
export const statsRU={energy:'Энергия',fuel:'Сытость',water:'Вода',fatigue:'Усталость',mood:'Настроение'}
export const banter={
 swim:['Очки запотели. Зато разворот выглядит загадочно.','В раздевалке пахнет хлоркой и личными рекордами.','Сегодня за тобой никто не плыл. Дорожка была твоя. Целиком.','Отличная техника! Утки подали протест.'],
 bike:['Купил бы велосипед полегче, но этот уже член семьи.','Станок стоит на месте. Соседи снизу в этом не уверены.','Пульс в норме. Стоимость карбоновых колёс пока не показываю.','На горке привстал. В кафе тоже мест нет.'],
 run:['Первые пять минут ноги искали велосипед. Потом договорились.','Лёгкая пробежка. Лёгкой была только майка.','Часы говорят «Отдых 36 часов». У них просто нет абонемента в бассейн.','Финишное фото отличное. Обе ноги почти в кадре.'],
 water:['Фляга полная. Теперь главное вспомнить, на каком она велосипеде.','Вода без вкуса геля. Почти деликатес.'],
 meal:['Паста аль денте. Атлет аль диване.','Шеф спросил про добавку. Ты ответил до конца вопроса.'],
 rest:['Сегодня рекорд по неподвижности. Секундомер заснул.','Массажный ролик признал своё поражение.'],
 joy:['Сходили на кофе. Вернулись с историей о новом велосипеде.','Бариста нарисовал на пенке пульсовую зону.'],
 sleep:['Утро началось с поиска второго носка. Он был в шлеме.','Будильник проиграл первый интервал. Встаём со второго.','Пока ты спал, тренер успел прислать семь «коротких» голосовых.'],
 dessert:['Ещё чуть-чуть — и крошки тоже станут валютой. Хотя подожди…','Шеф спросил про аллергию. Сказали, что на встречный ветер.']
}
export function line(s,id){
 const group=banter[id]||banter.meal
 return group[(s.trainingCounts[id]!=null?Math.max(0,s.trainingCounts[id]-1):s.day+(s.today.drinks||0))%group.length]
}
export const missing=(city,s)=>symbols.map((k,j)=>Math.max(0,norms[city][j]-s.skills[k]))
export const eligible=(i,s,p)=>qualified(i,ticket(s,p))
export function trainingCity(p,i){
 const next=unlocked(p.best)
 return p.best[i]&&!p.best[next]?next:Math.min(i,next)
}
export function suggest(s,i){
 const gaps=missing(i,s)
 const priority=gaps.map((v,j)=>v/trainingPreview(s,symbols[j]).gain)
 const largest=Math.max(...priority)
 if(largest<=0)return (s.day-1)%3
 return priority.indexOf(largest)
}
export function remedy(s,j,intense){
 const error=canTrain(s,symbols[j],intense)
 if(!error)return null
 if(s.ap<1)return ['sleep','Выспаться',error]
 const t=trainingPreview(s,symbols[j],intense)
 if(s.energy<t.energy+5||s.fatigue>=85)return ['rest','Отдохнуть',error]
 if(s.fuel<Math.max(20,t.fuel))return ['meal','Съесть пасту',error]
 return s.today.drinks>=3?['sleep','Выспаться','Фляги закончились']:['water','Попить воды',error]
}
export function startDrill(s,j,intense,city,seed){
 if(remedy(s,j,intense))return null
 const g=fresh(city,seed)
 g.stage=j;g.drill=intense?10:6;g.effort=intense?Math.max(2,city):0
 return {g,j,intense}
}
export function settleDrill(s,d){
 if(!d||d.g.stage!==d.j+1||d.g.splits.length!==1||d.paid)return null
 const key=symbols[d.j],from=s.skills[key],coins=s.coins
 const result=act(s,key,d.intense)
 if(!result.ok)return result
 d.paid=true
 const bonus=d.g.miss===0&&(d.j!==1||d.g.splits[0]<=d.g.drill*1350+2300)
 if(bonus){s.skills[key]=clamp(s.skills[key]+1);s.log.unshift({day:s.day,text:'Техника на отлично! Ещё одно очко за тренировку.',icon:key})}
 return {ok:true,from,to:s.skills[key],bonus,coins:s.coins-coins,tag:line(s,key)}
}
export function claim(s,p,g,id,room,now){
 const first=!p.best[g.city]
 const success=finish(p,g,id,room,now)
 if(!success)return {reward:0}
 const bonus=challenge(p,g,id)
 const record=p.best[g.city].id===id
 const reward=(first?60+15*g.city:record?25:10)+(bonus.ok?bonus.coins:0)
 s.coins+=reward;s.xp+=first?55:15
 s.log.unshift({day:s.day,text:cities[g.city].name+' · Финиш! +'+reward+' крошек.'+(first?' В меню — '+chapters[g.city].dish.toLowerCase()+'.':''),icon:'flag'})
 s.log=s.log.slice(0,35)
 return {reward,first,bonus}
}
export function eat(s,p,i){
 if(!p.best[i]||!chapters[i]||s.today.special)return false
 const dish=chapters[i]
 s.today.special=true
 for(const [k,v] of Object.entries(dish.effects))s[k]=clamp(s[k]+v)
 s.log.unshift({day:s.day,text:'От шефа · '+dish.dish,icon:'food'})
 return true
}

export function challenge(p,g,id){
 const streak=p.pacts?.[id]==='streak'
 const min=9+2*g.city,limit=2+g.city
 return {streak,min,limit,ok:streak?g.max>=min:g.miss<=limit,coins:streak?35:20}
}
export const terrain=[
 'Ровный темп · пологие холмы',
 'Длинный гребок на каждом четвёртом цикле · серпантин',
 'Течение у моста · холмы до 5%',
 'Переменный ветер на набережной',
 'Крутые подъёмы и спуски до 8%',
 'Быстрые гребки · частая смена уклона'
]
