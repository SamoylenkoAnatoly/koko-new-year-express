(()=>{
  const element=document.querySelector('.workshop')
  if(!(element instanceof HTMLElement))return
  const panel=element
  const collapsible=panel instanceof HTMLDetailsElement?panel:null
  const visible=()=>!panel.closest('[hidden]')&&(!collapsible||collapsible.open)
  document.addEventListener('click',event=>{
    if(!(event.target instanceof Element))return
    const snap=event.target.closest('button.snap')
    if(!(snap instanceof HTMLButtonElement))return
    const photo=snap.querySelector('img')
    let modal=document.querySelector('dialog.zoom')
    if(!modal){
      modal=document.createElement('dialog')
      modal.className='zoom'
      modal.setAttribute('aria-label','Снимок из альбома')
      modal.innerHTML='<img alt=""><p></p><form method="dialog"><button>Закрыть</button></form>'
      document.body.append(modal)
    }
    if(!(modal instanceof HTMLDialogElement))return
    modal.querySelector('img').src=photo.src
    modal.querySelector('img').alt=photo.alt
    modal.querySelector('p').textContent=snap.querySelector('span').textContent
    modal.onclose=()=>snap.focus({preventScroll:true})
    modal.showModal()
  })
  const pad=panel.querySelector('.pad')
  const note=panel.querySelector('.pen-status')
  const tabs=panel.querySelector('.brush-tabs')
  const outline=panel.querySelector('input')
  const tools=panel.querySelectorAll('.brush-tools button')
  const retry=panel.querySelector('[data-mode=retry]')
  const caption=panel.querySelector('.practice-title span,summary span')
  const pack=Reflect.get(window,'KokoWriting')
  const Writer=Reflect.get(window,'HanziWriter')
  let phrase=panel.dataset.phrase,position=0,writer,token=0,total=0
  const enable=on=>tools.forEach(b=>b.toggleAttribute('disabled',!on))
  function stop(){
    token++
    writer?.cancelQuiz()
    writer?.pauseAnimation()
    pad.classList.remove('drawing','success')
    enable(false)
  }
  function failure(){
    stop()
    note.textContent='Не удалось открыть прописи. Повтори загрузку, чтобы написать знак.'
    retry.removeAttribute('hidden')
  }
  async function select(n){
    stop()
    const run=token
    position=n
    const c=phrase[n],item=pack?.data[c]
    if(!Writer||!item){failure();return}
    retry.setAttribute('hidden','')
    tabs.replaceChildren(...Array.from(phrase,(letter,i)=>{
      const b=document.createElement('button')
      b.textContent=letter
      b.lang='zh-Hans'
      b.setAttribute('aria-label',`Знак ${i+1}: ${letter}`)
      b.setAttribute('aria-pressed',String(n===i))
      b.onclick=()=>{select(i);tabs.querySelectorAll('button')[i]?.focus({preventScroll:true})}
      return b
    }))
    const [,alt,hint]=item.clue
    const snap=panel.querySelector('.mnemonic')
    const img=snap.querySelector('img')
    img.src=`${pack.root}assets/art/album26/u${c.codePointAt(0).toString(16)}.webp`
    img.alt=alt
    snap.setAttribute('aria-label',`Увеличить фото: ${c} · ${alt}`)
    const [reading,meaning,context='']=item.definition
    panel.querySelector('.meaning strong').textContent=`${c} · ${reading} — ${meaning}`
    panel.querySelector('.meaning span').textContent=context
    snap.querySelector('span').textContent=alt
    panel.querySelector('.clue b').textContent='Образ для памяти'
    panel.querySelector('.clue p').textContent=hint
    total=item.shape.strokes.length
    note.textContent=`Черт: ${total}. Посмотри порядок или попробуй написать знак.`
    const size=Math.floor(pad.getBoundingClientRect().width)
    if(!size||!visible())return
    try{
      if(!writer){
        writer=new Writer(pad,{width:size,height:size,padding:12,showOutline:true,strokeColor:'#321f49',outlineColor:'#dccdb9',drawingColor:'#c23748',highlightColor:'#13816d',highlightCompleteColor:'#15806d',delayBetweenStrokes:300,strokeAnimationSpeed:1.3,showHintAfterMisses:2,charDataLoader:letter=>pack.data[letter].shape})
      }
      await writer.setCharacter(c)
      if(token!==run)return
      writer.updateDimensions({width:size,height:size,padding:12})
      if(!outline.checked)writer.hideOutline({duration:0})
      else writer.showOutline({duration:0})
      enable(true)
    }catch{if(token===run)failure()}
  }
  function change(word){
    if(!word)return
    phrase=word
    position=0
    caption.textContent=phrase
    if(visible())select(0)
    else stop()
  }
  collapsible?.addEventListener('toggle',()=>{
    if(!visible())stop()
  })
  document.addEventListener('koko-word',e=>{if(e instanceof CustomEvent)change(e.detail)})
  document.addEventListener('click',e=>{
    if(!(e.target instanceof Element))return
    const target=e.target.closest('[data-glyph]')
    if(!target)return
    const glyph=target.getAttribute('data-glyph')
    const full=target.getAttribute('data-full')
    phrase=full||glyph
    caption.textContent=phrase
    position=phrase.indexOf(glyph)
    if(visible())select(position)
    else if(collapsible)collapsible.open=true
    panel.scrollIntoView({block:'nearest'})
  })
  outline.onchange=()=>{
    if(!writer)return
    if(outline.checked)writer.showOutline()
    else writer.hideOutline()
  }
  panel.addEventListener('click',async e=>{
    if(!(e.target instanceof HTMLButtonElement))return
    const mode=e.target.dataset.mode
    if(!mode)return
    if(mode==='retry'){location.reload();return}
    if(!visible())return
    const requested=token+1
    await select(position)
    if(token!==requested||!writer)return
    const run=token
    if(mode==='demo'){
      note.textContent=`Смотри, как пишется ${phrase[position]}. Всего черт: ${total}.`
      await writer.animateCharacter()
      if(token===run)note.textContent='Теперь нажми «Написать самому» и повтори движение.'
      return
    }
    pad.classList.add('drawing')
    note.textContent=`Пиши пальцем или мышью. Первая черта из ${total}.`
    await writer.quiz({
      showHintAfterMisses:2,showOutline:outline.checked,
      onMistake:s=>{if(token===run)note.textContent=`Черта ${s.strokeNum+1}: попробуй ещё раз. Проверь направление.`},
      onCorrectStroke:s=>{if(token===run)note.textContent=`Верно: ${s.strokeNum+1} из ${total}.`},
      onComplete:()=>{
        if(token!==run)return
        pad.classList.remove('drawing')
        pad.classList.add('success')
        panel.dispatchEvent(new CustomEvent('koko-written',{detail:phrase[position],bubbles:true}))
        note.textContent=`Получилось! ${phrase[position]} написан верно. `+(position+1<phrase.length?'Выбери следующий знак.':'Можно повторить или продолжить урок.')
      }
    })
  })
  let lastWidth=0
  new ResizeObserver(entries=>{
    const w=Math.floor(entries[0].contentRect.width)
    if(!w||!visible()){
      if(lastWidth)stop()
      lastWidth=0
      return
    }
    if(w!==lastWidth)select(position)
    lastWidth=w
  }).observe(pad)
})()
