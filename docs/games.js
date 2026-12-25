import {advance,mix,ticket} from './rules.js'
const game=JSON.parse(document.getElementById('config').textContent)
const storageKey=`express:pine-5:${game.number}`
const field=document.getElementById('playfield')
const pen=document.getElementById('writing-task')
const message=document.getElementById('response')
const next=document.getElementById('continue')
const restart=document.getElementById('restart')
const title=document.getElementById('mission')
const instruction=document.getElementById('instruction')
const titles=['Поймай снежинку','Зажги фонарь','Почта снеговика','Морозная печать','Твой билет готов!']
const player=new Audio()
player.hidden=true
document.body.append(player)
let step=0,locked=false,round=0
try{
  const saved=Number(sessionStorage.getItem(storageKey))
  if(Number.isInteger(saved)&&saved>=0&&saved<=4)step=saved
}catch{step=0}
function saveProgress(){
  try{sessionStorage.setItem(storageKey,String(step))}catch{return}
}
function lamps(){
  document.querySelectorAll('.bulbs i,.milestones b').forEach((lamp,n)=>{
    const i=n%4
    lamp.classList.toggle('on',i<step)
    if(i===step)lamp.setAttribute('aria-current','step')
    else lamp.removeAttribute('aria-current')
  })
  document.querySelector('.bulbs').setAttribute('aria-label',`Зажжено ${step} из 4 огоньков`)
}
function button(parent,label,fn,cls=''){
  const b=document.createElement('button')
  b.className=cls
  b.textContent=label
  const r=round
  b.onclick=()=>{if(r===round&&!locked)fn(b)}
  parent.append(b)
  return b
}
function accept(value,source){
  if(locked||step===4)return
  if(advance(game,step,value)===step){
    message.textContent=step===0?`Подсказка: ${game.words[0].han} читается ${game.words[0].py}. Проверь перевод ещё раз.`:'Это другой фонарь. Нажми «Медленно», повтори слово и посмотри на знаки.'
    source?.classList.add('miss')
    return
  }
  locked=true
  player.pause()
  source?.classList.add('hit')
  field.querySelectorAll('button').forEach(b=>b.disabled=true)
  field.classList.add('paused')
  const word=game.words[step]
  step++
  saveProgress()
  lamps()
  if(step===4){render();return}
  message.textContent=`Верно! ${word.han} · ${word.py} — ${word.ru}.`
  next.textContent=`Дальше: ${titles[step]} →`
  next.hidden=false
  next.focus({preventScroll:true})
}
function flakes(word){
  instruction.textContent='Нажми на снежинку с переводом этого слова. Если она улетит, подожди — снежинки возвращаются.'
  const target=document.createElement('strong')
  target.className='target'
  target.lang='zh-Hans'
  target.textContent=word.han
  field.append(target)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const toggle=button(field,'Пауза',b=>{
    const paused=field.classList.toggle('paused')
    b.textContent=paused?'Продолжить снегопад':'Пауза'
  })
  if(reduced){toggle.hidden=true;field.classList.add('paused')}
  const area=document.createElement('div')
  area.className='flakes'
  field.append(area)
  for(const w of mix(game.words))button(area,w.ru,b=>accept(w.han,b),'flake')
}
function lanterns(word){
  instruction.textContent='Послушай слово, затем зажги фонарь с его иероглифами.'
  const r=round
  const answers=document.createElement('div')
  answers.className='lanterns'
  const play=async speed=>{
    player.pause()
    player.src=`../assets/audio/${word.audio}.mp3?v=${game.release}`
    player.playbackRate=speed
    try{await player.play()}catch(err){
      if(err.name==='AbortError'||r!==round||locked)return
      instruction.textContent=`Запись не загрузилась. Попробуй снова или найди слово «${word.ru}» по его значению.`
    }
    if(r===round&&!locked)answers.querySelectorAll('button').forEach(b=>b.disabled=false)
  }
  button(field,'Слушать',()=>play(1),'sun')
  button(field,'Медленно',()=>play(.72))
  for(const w of mix(game.words))button(answers,w.han,b=>accept(w.han,b),'lantern').disabled=true
  field.append(answers)
}
function post(word){
  instruction.textContent=`Собери слово «${word.ru}». Нажимай игрушки по порядку, слева направо.`
  const image=document.createElement('img')
  image.src=`../assets/art/${word.icon}.png`
  image.alt=word.ru
  image.width=86
  const slots=document.createElement('div'),rack=document.createElement('div')
  slots.className='tiles';rack.className='rack'
  field.append(image,slots,rack)
  const picked=[]
  const letters=Array.from(word.han)
  const extra=Array.from(game.words.map(w=>w.han).join('')).find(c=>!letters.includes(c))
  if(extra)letters.push(extra)
  function update(){
    slots.textContent=Array.from(word.han,(_,i)=>picked[i]?.textContent??'＿').join(' ')
    if(picked.length===word.han.length){
      if(picked.map(b=>b.textContent).join('')===word.han)accept(word.han,null)
      else message.textContent='Печати перепутаны. Убери последнюю игрушку или начни слово заново.'
    }else message.textContent=''
  }
  for(const letter of mix(letters))button(rack,letter,b=>{
    if(picked.length>=word.han.length)return
    b.disabled=true
    picked.push(b)
    update()
  },'toy')
  function undo(){const b=picked.pop();if(b)b.disabled=false;update()}
  button(field,'Убрать одну',undo)
  button(field,'Очистить',()=>{while(picked.length)undo()})
  update()
}
function render(){
  round++
  locked=false
  player.pause()
  field.replaceChildren()
  field.classList.remove('paused')
  next.hidden=true
  restart.hidden=step!==4
  pen.hidden=step!==3
  const details=pen.querySelector('details')
  details.open=step===3
  title.textContent=titles[step]
  message.textContent=''
  lamps()
  const word=game.words[step]
  if(step===0)flakes(word)
  if(step===1)lanterns(word)
  if(step===2)post(word)
  if(step===3)instruction.textContent=`В слове ${word.han} (${word.ru}) напиши знак ${game.glyph}. Нажми «Написать самому» и проведи все черты. Показ порядка — только подсказка.`
  if(step===4){
    instruction.textContent=`Фрагмент ${game.number} из 8. ${game.ending}`
    const label=document.createElement('p'),digits=document.createElement('strong'),pic=document.createElement('img')
    pic.src='../assets/art/logo.png';pic.alt='КоКо с билетом';pic.width=100
    label.textContent='Введи число под игрой в Stepik и нажми «Отправить».'
    digits.className='code';digits.textContent=ticket(game,step)
    field.append(pic,digits,label)
    button(field,'Скопировать код',async()=>{
      try{await navigator.clipboard.writeText(digits.textContent);message.textContent='Код скопирован.'}
      catch{message.textContent='Выдели цифры и скопируй их или введи вручную.'}
    },'sun')
  }
  if(round>1)title.focus({preventScroll:true})
}
pen.addEventListener('koko-written',e=>{
  if(step===3&&e instanceof CustomEvent&&e.detail===game.glyph)accept(e.detail,null)
})
next.onclick=()=>{if(locked)render()}
restart.onclick=()=>{if(step===4){step=0;saveProgress();render()}}
render()
