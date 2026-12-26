import {advance,mix,ticket,solutions} from './rules.js'
const game=JSON.parse(document.getElementById('config').textContent)
const storageKey=`express:ten-v1:${game.number}`
const field=document.getElementById('playfield'), pen=document.getElementById('writing-task')
const message=document.getElementById('response'), next=document.getElementById('continue')
const restart=document.getElementById('restart'),title=document.getElementById('mission')
const instruction=document.getElementById('instruction'), counter=document.getElementById('counter')
const titles=['Метель переводов','Фонари на слух','Склад подарков','Перепутанные бирки','Мастерская игрушек','Секрет курантов','Новогодний телеграф','Дело проводника','Первая печать','Золотая печать','На билете новая отметка!']
const answers=solutions(game)
const words=game.words, pool=[...words,...game.review]
const find=han=>pool.find(w=>w.han===han)
const player=new Audio()
player.hidden=true
document.body.append(player)
let step=0,locked=false,round=0,audioID=0
try{
  const saved=Number(sessionStorage.getItem(storageKey))
  if(Number.isInteger(saved)&&saved>=0&&saved<=10)step=saved
}catch{step=0}
function saveProgress(){try{sessionStorage.setItem(storageKey,String(step))}catch{return}}
function lamps(){
  document.querySelectorAll('.bulbs i').forEach((lamp,i)=>{
    lamp.classList.toggle('on',i<step)
    if(i===step)lamp.setAttribute('aria-current','step')
    else lamp.removeAttribute('aria-current')
  })
  document.querySelector('.bulbs').setAttribute('aria-label',`Зажжено ${step} из 10 огоньков`)
  counter.textContent=step===10?'Готово · 10 из 10':`Испытание ${step+1} из 10`
}
function node(parent,tag,copy='',cls=''){
  const item=document.createElement(tag)
  item.className=cls;item.textContent=copy;parent.append(item)
  return item
}
function button(parent,label,fn,cls=''){
  const b=document.createElement('button'),r=round
  b.className=cls;b.textContent=label;b.type='button'
  b.onclick=()=>{if(r===round&&!locked&&!b.disabled)fn(b)}
  parent.append(b)
  return b
}
function image(parent,w){
  const img=document.createElement('img')
  img.src=`../assets/art/${w.icon}.png`;img.alt=w.ru;img.width=78;parent.append(img)
}
function accept(values,copy){
  if(locked||step===10||advance(game,step,values)!==step+1)return
  locked=true;audioID++;player.pause();player.onended=null
  field.querySelectorAll('button').forEach(b=>b.disabled=true)
  field.classList.add('paused')
  step++;saveProgress();lamps()
  if(step===10){render();return}
  pen.hidden=true
  pen.querySelector('details').open=false
  message.textContent='Верно! '+copy
  next.textContent=`Дальше: ${titles[step]} →`
  next.hidden=false;next.focus({preventScroll:true})
  next.scrollIntoView({block:'nearest'})
}
function sound(list,ready){
  const bar=node(field,'div','','sound-tools')
  const status=node(field,'p','','sound-status')
  const play=speed=>{
    const id=++audioID
    player.pause()
    function run(i){
      if(id!==audioID||locked)return
      player.src=`../assets/audio/${list[i].audio}.mp3?v=${game.release}`
      player.playbackRate=speed
      status.textContent=`Слушай: ${i+1} из ${list.length}`
      player.onended=()=>{
        if(id!==audioID||locked)return
        if(i+1<list.length)run(i+1)
        else{status.textContent='Теперь выбери ответ.';ready()}
      }
      player.play().catch(e=>{
        if(id!==audioID||locked||e.name==='AbortError')return
        status.textContent='Запись не загрузилась. Попробуй ещё раз или используй подсказку: '+list.map(w=>w.ru).join(' → ')
        ready()
      })
    }
    run(0)
  }
  button(bar,'Слушать',()=>play(1),'sun');button(bar,'Медленно',()=>play(.72))
}
function pairRound(mode){
  const target=answers[step],picked=[]
  const isSnow=mode==='snow', isSound=mode==='sound'
  instruction.textContent=isSnow?'Поймай две снежинки подряд. Для каждого слова выбери перевод.':isSound?'Прослушай два слова. Зажги фонари в том же порядке.':'Помоги проводнику решить две загадки подряд.'
  const question=node(field,'p','',isSnow?'target':'question')
  let ready=!isSound
  if(isSound)sound(target.map(find),()=>{ready=true;choices.querySelectorAll('button').forEach(b=>b.disabled=false)})
  if(isSnow&&!matchMedia('(prefers-reduced-motion: reduce)').matches)button(field,'Пауза',b=>{b.textContent=field.classList.toggle('paused')?'Продолжить снегопад':'Пауза'})
  const choices=node(field,'div','',isSnow?'flakes':'lanterns')
  const options=mix(pool)
  function prompt(){
    const n=picked.length
    question.textContent=isSnow?target[n]:isSound?`Фонарь ${n+1} из 2`:`${n+1}/2 · ${game.mission.case[n][0]}`
  }
  prompt()
  for(const w of options){
    button(choices,isSnow?w.ru:w.han,b=>{
      if(!ready)return
      if(w.han!==target[picked.length]){
        message.textContent=isSnow?'Метель смешала следы. Начни пару снова.':isSound?'Порядок не совпал. Прослушай пару ещё раз.':`Вспомни: ${w.han} — ${w.ru}. Попробуй ещё раз.`
        if(isSnow||isSound){picked.length=0;prompt();choices.querySelectorAll('button').forEach(el=>{el.disabled=false;el.classList.remove('hit')})}
        return
      }
      picked.push(w.han);b.classList.add('hit');b.disabled=true
      if(picked.length===2)accept(picked,target.map(h=>`${h} — ${find(h).ru}`).join('; '))
      else{message.textContent='Первый ответ верный. Найди второй.';prompt()}
    },isSnow?'flake':'lantern').disabled=!ready
  }
}
function memoryGame(){
  instruction.textContent='Найди четыре пары «картинка — китайское слово». Открывай по две коробки. Можно подсмотреть раскладку.'
  const taken=[],open=[]
  let preview=false
  const hint=button(field,'Показать раскладку',b=>{
    if(open.length){open.forEach(c=>face(c,false));open.length=0}
    preview=!preview
    cards.forEach(c=>{if(!taken.includes(c.w.han))face(c,preview)})
    b.textContent=preview?'Закрыть и продолжить':'Показать раскладку'
    message.textContent=preview?'Запомни расположение, затем закрой коробки.':''
  })
  const grid=node(field,'div','','memory-grid')
  function face(c,visible){
    c.b.replaceChildren()
    c.b.classList.toggle('up',visible)
    c.b.setAttribute('aria-label',visible?(c.pic?c.w.ru:c.w.han):`Подарок ${c.i+1}`)
    if(!visible)image(c.b,{icon:'gift',ru:''})
    else if(c.pic)image(c.b,c.w)
    else c.b.textContent=c.w.han
  }
  const cards=mix(words.flatMap(w=>[{w,pic:true},{w,pic:false}])).map(({w,pic},i)=>{
    const b=button(grid,'',()=>{
      if(preview){hint.focus();return}
      if(open.length===2){open.forEach(c=>face(c,false));open.length=0}
      if(open.includes(card))return
      face(card,true);open.push(card)
      if(open.length<2)return
      if(open[0].w.han!==w.han){message.textContent='Разные подарки. Следующий выбор закроет их.';return}
      open.forEach(c=>{c.b.classList.add('hit');c.b.disabled=true});open.length=0
      taken.push(w.han);message.textContent=`${w.han} — ${w.ru}. Пар: ${taken.length} из 4.`
      if(taken.length===4)accept(taken,'Все подарки нашли свои пары.')
    })
    const card={w,pic,i,b};face(card,false);return card
  })
}
function repair(){
  const bad=words[3],other=game.review[0]??words[0]
  instruction.textContent='Одна бирка не подходит. Найди её и подбери правильный перевод.'
  const rack=node(field,'div','','tags')
  for(const w of mix(words))button(rack,`${w.han} — ${w===bad?other.ru:w.ru}`,()=>{
    if(w!==bad){message.textContent='Эта бирка верна. Проверь другую.';return}
    rack.replaceChildren();message.textContent=''
    instruction.textContent=`Как перевести ${bad.han}?`
    for(const option of mix(pool))button(rack,option.ru,()=>{
      if(option===bad)accept([bad.han,option.han],`${bad.han} — ${bad.ru}.`)
      else message.textContent='Попробуй ещё раз. Произнеси '+bad.py+'.'
    })
  })
}
function post(){
  const word=words[2]
  instruction.textContent=`Собери слово «${word.ru}» слева направо. На ёлке есть лишние игрушки.`
  image(field,word)
  const slots=node(field,'div','','tiles'),rack=node(field,'div','','rack'),picked=[]
  const letters=[...word.han]
  const extra=[...new Set(pool.map(w=>w.han).join(''))].filter(c=>!letters.includes(c))
  function update(){
    slots.textContent=letters.map((_,i)=>picked[i]?.textContent??'＿').join(' ')
    message.textContent=''
    if(picked.length===letters.length){
      const answer=picked.map(b=>b.textContent)
      if(answer.join('')===word.han)accept(answer,`${word.han} · ${word.py}`)
      else message.textContent='Порядок неверный. Убери одну игрушку или начни слово заново.'
    }
  }
  for(const c of mix([...letters,...mix(extra).slice(0,2)]))button(rack,c,b=>{
    if(picked.length===letters.length)return
    b.disabled=true;picked.push(b);update()
  },'toy')
  function undo(){const b=picked.pop();if(b)b.disabled=false;update()}
  button(field,'Убрать одну',undo);button(field,'Очистить',()=>{while(picked.length)undo()});update()
}
function tone(){
  const [han,...distractors]=game.mission.tones,w=find(han)
  instruction.textContent='Послушай слово. Выбери пиньинь с правильным тоном первого слога.'
  sound([w],()=>grid.querySelectorAll('button').forEach(b=>b.disabled=false))
  const grid=node(field,'div','','tone-grid')
  for(const py of mix([w.py,...distractors]))button(grid,py,()=>{
    if(py===w.py)accept([py],`${han} · ${w.py} — ${w.ru}.`)
    else message.textContent='Попробуй медленно. Как движется голос в начале слова?'
  }).disabled=true
}
function telegram(){
  const [han,index]=game.mission.missing,w=find(han)
  instruction.textContent=`В телеграмме пропал знак. Восстанови слово «${w.ru}».`
  node(field,'strong',[...han].map((c,i)=>i===index?'□':c).join(''),'target')
  const rack=node(field,'div','','rack')
  const chars=[...new Set(pool.map(w=>w.han).join(''))].filter(c=>c!==han[index])
  for(const c of mix([han[index],...mix(chars).slice(0,3)]))button(rack,c,()=>{
    if(c===han[index])accept([c],`${han} · ${w.py}`)
    else message.textContent=`Прочитай подсказку: ${w.py}. Проверь знак ещё раз.`
  },'toy')
}
function handwriting(){
  const glyph=answers[step][0]
  const w=words.find(w=>w.han.includes(glyph))
  const details=pen.querySelector('details'),outline=pen.querySelector('input')
  pen.hidden=false
  outline.checked=step===8
  document.dispatchEvent(new CustomEvent('koko-word',{detail:glyph}))
  details.open=true
  instruction.textContent=`Напиши ${glyph} из слова ${w.han} (${w.ru}). `+(step===8?'Начни с контуром.':'Попробуй без контура. Можно включить его для подсказки.')+' Нажми «Написать самому». Показ не засчитывается.'
}
function reward(){
  instruction.textContent=`Отметка ${game.number} из 8. Снеговик пробил билет, и картинка закрепилась. ${game.ending}`
  image(field,{icon:'logo',ru:'КоКо с билетом'})
  const code=node(field,'strong',ticket(game,step),'code')
  node(field,'p','Введи пять цифр под игрой в Stepik и нажми «Отправить».')
  button(field,'Скопировать код',async()=>{
    try{await navigator.clipboard.writeText(code.textContent);message.textContent='Код скопирован.'}
    catch{message.textContent='Выдели цифры и скопируй их или введи вручную.'}
  },'sun')
}
function render(){
  round++;audioID++;locked=false;player.pause();player.onended=null
  field.replaceChildren();field.classList.remove('paused')
  next.hidden=true;restart.hidden=step!==10;pen.hidden=true
  title.textContent=titles[step];message.textContent='';lamps()
  const draw=[()=>pairRound('snow'),()=>pairRound('sound'),memoryGame,repair,post,tone,telegram,()=>pairRound('case'),handwriting,handwriting,reward]
  draw[step]()
  if(round>1){title.focus({preventScroll:true});counter.scrollIntoView({block:'nearest'})}
}
pen.addEventListener('koko-written',e=>{
  if((step===8||step===9)&&!locked&&e instanceof CustomEvent&&e.detail===answers[step][0])accept([e.detail],`Печать ${e.detail} готова.`)
})
next.onclick=()=>{if(locked)render()}
restart.onclick=()=>{if(step===10){step=0;saveProgress();render()}}
render()
