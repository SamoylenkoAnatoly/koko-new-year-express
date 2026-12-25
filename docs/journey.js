const slides=Array.from(document.querySelectorAll('section.slide'))
let index=0,progress=0
const message=document.getElementById('status')
const feedback=document.querySelector('.result')
function silence(){
  document.querySelectorAll('audio').forEach(player=>player.pause())
  document.querySelectorAll('.playing').forEach(el=>el.classList.remove('playing'))
  message.textContent=''
}
function photos(){
  const album=document.querySelector('.storybook')
  if(!album)return
  const modal=document.querySelector('dialog')
  album.querySelectorAll('.snap').forEach(item=>{
    if(!(item instanceof HTMLButtonElement))return
    item.onclick=()=>{
      modal.querySelector('img').src=item.querySelector('img').src
      modal.querySelector('img').alt=item.querySelector('img').alt
      modal.querySelector('p').textContent=item.querySelector('span').textContent
      modal.onclose=()=>item.focus({preventScroll:true})
      modal.showModal()
    }
  })
}
function show(n){
  silence()
  index=Math.max(0,Math.min(n,slides.length-1))
  slides.forEach((slide,i)=>slide.toggleAttribute('hidden',index!==i))
  const word=slides[index].querySelector('[data-word]')?.getAttribute('data-word')
  if(word)document.dispatchEvent(new CustomEvent('koko-word',{detail:word}))
  const storyMode=document.querySelector('.storybook')
  document.querySelector('output').textContent=`${storyMode?'Сцена':'Слово'} ${index+1} из ${slides.length}`
  if(storyMode){
    photos()
    const next=document.querySelector('[data-action=next]')
    next.textContent=slides[index].getAttribute('data-next')
    next.toggleAttribute('hidden',index===slides.length-1)
    document.querySelector('progress').value=index+1
    document.querySelector('[data-action=prev]').toggleAttribute('hidden',index===0)
    const panel=document.querySelector('.workshop')
    if(panel instanceof HTMLDetailsElement&&index!==4)panel.open=false
    if(index>0||document.activeElement?.closest('.storybook')){
      const title=slides[index].querySelector('h2')
      title?.focus({preventScroll:true})
      storyMode.scrollIntoView({block:'nearest'})
    }
  }
  document.querySelector('[data-action=prev]').toggleAttribute('disabled',index===0)
  document.querySelector('[data-action=next]').toggleAttribute('hidden',index===slides.length-1)
  if(!storyMode)document.querySelector('[data-action=next]').textContent='Следующее слово →'
  document.querySelector('.finish').toggleAttribute('hidden',index!==slides.length-1)
}
if(slides.length)show(0)
document.addEventListener('click',async e=>{
  if(!(e.target instanceof Element))return
  const button=e.target.closest('button')
  if(!button)return
  const action=button.dataset.action
  if(action==='prev'||action==='next')show(index+(action==='next'?1:-1))
  if(action==='riddle'){
    const riddle=document.getElementById('riddle')
    riddle.querySelector('h2').focus({preventScroll:true})
    riddle.scrollIntoView({block:'start'})
  }
  if(action==='play'||action==='slow'){
    silence()
    const player=button.parentElement.nextElementSibling
    if(!(player instanceof HTMLAudioElement))return
    player.currentTime=0
    player.playbackRate=action==='slow'?0.72:1
    button.classList.add('playing')
    player.onended=()=>button.classList.remove('playing')
    try{await player.play()}catch(err){
      button.classList.remove('playing')
      if(err.name!=='AbortError'){
        player.controls=true
        message.textContent='Не удалось запустить запись. Попробуй плеер под кнопками.'
      }
    }
  }
  if(action==='stamp'||action==='open'){
    button.hidden=true
    button.nextElementSibling.removeAttribute('hidden')
    document.body.classList.add('celebrate')
  }
  if(action==='hide'){
    const hints=document.querySelectorAll('.word b,.word span')
    hints.forEach(h=>h.toggleAttribute('hidden'))
    button.textContent=hints[0].hasAttribute('hidden')?'Показать подсказку':'Спрятать подсказку'
  }
  if(action==='correct'||action==='try'){
    const correct=action==='correct'
    document.querySelectorAll('.answer').forEach(el=>el.classList.remove('miss','hit'))
    button.classList.add(correct?'hit':'miss')
    feedback.textContent=correct?'Верно! '+feedback.getAttribute('data-solved'):feedback.getAttribute('data-hint')
    if(correct){
      const discovery=document.getElementById('discovery')
      discovery.hidden=false
      document.querySelectorAll('button.answer').forEach(b=>b.setAttribute('disabled',''))
      feedback.scrollIntoView({block:'start'})
    }
    document.body.classList.toggle('celebrate',correct)
  }
  if(action==='order'){
    if(Number(button.dataset.id)===[1,3,5,6][progress]){
      document.querySelectorAll('.tree-progress img')[progress]?.classList.add('on')
      progress++
      button.disabled=true
      button.classList.add('hit')
      feedback.textContent=progress===4?'Ёлка наряжена! Переходи к вопросам Stepik.':`Украшений на ёлке: ${progress} из 4`
      if(progress===4)document.body.classList.add('celebrate')
    }else feedback.textContent='Эта остановка была позже. Попробуй другую печать.'
  }
  if(action==='reset'){
    document.querySelectorAll('[data-id]').forEach(el=>{el.removeAttribute('disabled');el.classList.remove('hit')})
    document.body.classList.remove('celebrate')
    document.querySelectorAll('.tree-progress img').forEach(el=>el.classList.remove('on'))
    progress=0
    feedback.textContent='Снеговик → часы → фонарь → пельмени'
  }
})
