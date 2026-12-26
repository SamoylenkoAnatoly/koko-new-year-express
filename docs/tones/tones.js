const routes=[
   ['狮 · shī · лев','Санки скользят по ровной дорожке. Начни высоко и держи голос на одной высоте.','M58 34L332 34'],
 ['十 · shí · десять','Лев насчитал десять огоньков. Начни со средней высоты и подними голос, будто переспрашиваешь.','M58 98Q160 110 332 28'],
 ['始 · shǐ · начало','Колокольчик возвещает начало праздника. Веди голос вниз, в ложбинку, затем мягко подними.','M58 83Q190 205 332 50'],
 ['市 · shì · рынок','Санки скатываются на праздничный рынок. Начни высоко и резко опусти голос. Громче говорить не нужно.','M58 28L332 139']
]
const el=id=>document.getElementById(id)
const player=document.querySelector('audio')
const track=el('line'),sled=el('sled')
const buttons=document.querySelectorAll('[data-tone]')
let selected=0,frame=0,session=0
function position(progress){
  if(!(track instanceof SVGPathElement))return
  const point=track.getPointAtLength(track.getTotalLength()*progress)
  sled.setAttribute('x',String(point.x-20))
  sled.setAttribute('y',String(point.y-33))
}
async function speak(id,speed=1,ride=false){
  const run=++session
  cancelAnimationFrame(frame)
  player.pause()
  player.src=`../assets/audio/${id}.mp3?v=${document.body.dataset.release}`
  const [start,end]=JSON.parse(document.getElementById('speech-times').textContent)[id]
  player.playbackRate=speed
  el('audio-status').textContent=''
  if(ride)position(0)
  try{await player.play()}catch{
    if(run===session){el('audio-status').textContent='Не удалось включить запись. Повтори попытку.';player.controls=true}
    return false
  }
  if(run!==session)return false
  if(!ride||matchMedia('(prefers-reduced-motion: reduce)').matches)return true
  function move(){
    if(run!==session)return
    const t=Math.max(0,Math.min(1,(player.currentTime-start)/(end-start)))
    position(Number.isFinite(t)?t:0)
    if(!player.ended&&t<1)frame=requestAnimationFrame(move)
  }
  move()
  return true
}
buttons.forEach((b,i)=>b.addEventListener('click',()=>{
  selected=i
  buttons.forEach((option,n)=>option.setAttribute('aria-pressed',String(n===i)))
  const [label,explain,d]=routes[i]
  el('symbol').setAttribute('src',`../assets/art/${['lion','star','bell','9'][i]}.png`)
  el('audio-status').after(document.querySelector('.workshop'))
  document.dispatchEvent(new CustomEvent('koko-word',{detail:label[0]}))
  el('example').textContent=label
  el('explain').textContent=explain
  track.setAttribute('d',d)
  speak(34+i,1,true)
}))
function replay(speed){
  if(!el('audio-status').parentElement.querySelector('.workshop')){
    el('audio-status').after(document.querySelector('.workshop'))
    document.dispatchEvent(new CustomEvent('koko-word',{detail:routes[selected][0][0]}))
  }
  speak(34+selected,speed,true)
}
el('play').onclick=()=>replay(1)
el('slow').onclick=()=>replay(0.72)
el('fu').onclick=()=>{
  const panel=document.querySelector('.workshop')
  el('fu').parentElement.after(panel)
  document.dispatchEvent(new CustomEvent('koko-word',{detail:'福'}))
  speak(19)
}
const lamps=document.querySelectorAll('#lights i')
let order=[],stage=0,heard=false
function reset(){
  order=[0,1,2,3]
  for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  stage=0
  heard=false
  lamps.forEach(l=>l.classList.remove('lit'))
  el('again').hidden=true
  el('listen').hidden=false
  el('listen').textContent='Слушать загадку'
  el('result').textContent='Зажги четыре огонька на гирлянде.'
}
reset()
el('listen').onclick=async()=>{
  const n=stage
  const ok=await speak(34+order[n])
  if(n===stage&&ok){heard=true;el('result').textContent='Как двигался голос?'}
}
document.querySelectorAll('[data-answer]').forEach((b,i)=>b.addEventListener('click',()=>{
  if(stage===4)return
  if(!heard){el('result').textContent='Сначала послушай загадку.';return}
  if(i!==order[stage]){el('result').textContent='Пока не совпало. Послушай ещё раз и проведи пальцем по воображаемой горке.';return}
  lamps[stage++].classList.add('lit')
  heard=false
  el('result').textContent=`Верно: ${routes[i][0]}. Огоньков: ${stage} из 4.`
  el('listen').textContent='Следующая загадка'
  if(stage===4){el('again').hidden=false;el('listen').hidden=true;el('result').textContent='Все четыре огонька горят! Снеговик машет тебе из окна радиостанции.'}
}))
el('again').onclick=reset
