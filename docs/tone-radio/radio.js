(()=>{
  const {start,labels,submit,summary,practice}=globalThis.radioSignals
  const key='koko:polar-radio:v1'
  function decorate(row,names){
    names.forEach((name,i)=>{
      const img=new Image()
      img.alt='';img.src=`../assets/art/${name}.png`
      img.style.animationDelay=`-${i*1.3}s`
      row.append(img)
    })
  }
  const ornaments=['bow','bell','5','snow','star','gift','bell','bow','5','snow']
  document.querySelectorAll('.branches').forEach((side,i)=>decorate(side,i?ornaments.slice().reverse():ornaments))
  decorate(document.querySelector('.parcels'),['box','gift','bow','2','gift','box','gift'])
  const el=id=>document.getElementById(id)
  const names=['1 · Ровно','2 · Вверх','3 · Низко','4 · Вниз','Одинаковый','Разный']
  const hints=['Голос держится высоко и ровно.','Голос поднимается и заканчивает высоко.','Слушай низкую точку. В конце голос может чуть подняться, но в речи часто остаётся низким.','С высокого старта голос быстро падает.']
  const paths=['M12 12H188','M12 40Q85 49 188 10','M12 33Q94 63 188 34','M12 10Q110 11 188 49']
  let game=start(),serial=0,player,stopAudio,heard=false
  try{
    const s=JSON.parse(sessionStorage.getItem(key))
    if(s&&[20,24].includes(s.questions.length)&&s.index>=-1&&s.index<=s.questions.length&&[s.index,s.index+1].includes(s.answers.length)&&s.questions.every((q,i)=>q.ids.every(id=>labels[id])&&q.choices.includes(q.answer)&&(i>=s.answers.length||q.choices.includes(s.answers[i]))))game=s
  }catch{game=start()}
  function save(){try{sessionStorage.setItem(key,JSON.stringify(game))}catch{return}}
  function button(where,label,fn,style=''){
    const b=document.createElement('button')
    b.textContent=label;b.onclick=fn;b.className=style
    el(where).append(b)
    return b
  }
  function note(copy){const p=document.createElement('p');p.textContent=copy;el('review').append(p)}
  function set(id,copy){el(id).textContent=copy}
  for(let i=0;i<20;i++)el('lights').append(document.createElement('i'))
  for(let i=0;i<25;i++){
    const bar=document.createElement('i');bar.style.animationDelay=`-${(i*7%13)/13}s`;el('bars').append(bar)
  }
  function lights(){Array.from(el('lights').children).forEach((lamp,i)=>lamp.classList.toggle('lit',i<game.answers.length))}
  function trace(id,t=1){
    const curve=document.querySelector('#curve')
    if(!(curve instanceof SVGPathElement))return
    curve.setAttribute('d',paths[id%4]);el('screen').classList.add('trace')
    const p=curve.getPointAtLength(curve.getTotalLength()*t)
    el('spark').setAttribute('x',String(p.x-9));el('spark').setAttribute('y',String(p.y-9))
    set('display',labels[id]+' · '+names[id%4])
  }
  function cancel(){
    serial++;stopAudio?.();player?.pause();el('screen').classList.remove('live');set('air','На связи')
  }
  function clip(id,rate,show,run){
    return new Promise((resolve,reject)=>{
      const a=new Audio(`audio/${id}.mp3`);player=a
      a.preservesPitch=true;a.playbackRate=rate
      let done=false,frame=0
      const timer=setTimeout(()=>end(true),12000)
      function end(error=false){
        if(done)return
        done=true;clearTimeout(timer);cancelAnimationFrame(frame);a.pause();a.onended=null;a.onerror=null
        if(error)reject(new Error('audio'));else resolve(true)
      }
      stopAudio=()=>end()
      a.onerror=()=>end(true);a.onended=()=>end()
      const fixed=matchMedia('(prefers-reduced-motion: reduce)').matches
      function advance(){
        if(done||run!==serial)return
        if(show)trace(id,fixed?1:Math.min(1,Math.max(0,(a.currentTime-.12)/.35)))
        if(a.currentTime>=.78){end();return}
        frame=requestAnimationFrame(advance)
      }
      a.play().then(advance,()=>end(true))
    })
  }
  function lock(value){el('answers').querySelectorAll('button').forEach(b=>b.disabled=value)}
  async function play(ids,rate,show){
    cancel();const run=serial
    if(!show){heard=false;lock(true);el('screen').classList.remove('trace')}
    el('screen').classList.add('live');set('air','В эфире');set('message','')
    try{
      for(const [i,id] of ids.entries()){
        if(!show)set('display',ids.length>1?`Сигнал ${i+1} из 2`:'Принимаем сигнал')
        await clip(id,rate,show,run)
        if(serial!==run)return
      }
      if(!show){heard=true;lock(false);set('display','Как двигался голос?');set('message','Выбери ответ или послушай ещё раз.')}
      if(game.index===-1){set('message',hints[ids[0]%4]);set('title','Приёмник настроен')}
    }catch{
      if(serial===run){set('message','Запись не включилась. Проверь звук и подключение, затем нажми ещё раз.');set('display','Нет сигнала')}
    }finally{
      if(serial===run){el('screen').classList.remove('live');set('air','На связи')}
    }
  }
  function next(){game.index++;save();render(true)}
  function restart(){game=start();save();render(true)}
  function enter(stage,count,title,story){set('stage',stage);set('count',count);set('title',title);set('story',story)}
  function intro(){
    enter('Настройка','20 заданий','Поймай сигнал экспресса!','Метель заглушила мою рацию. Включи звук и сравни четыре тона. Слушай, как меняется высота голоса, а не громкость.')
    trace(0)
    ;[0,1,2,3].forEach(t=>button('answers',`${labels[t]} · ${t+1}`,()=>play([t],1,true)))
    set('message','Нажми на слог, чтобы услышать его.')
    button('actions','Начать тренировку',next,'primary')
  }
  function finish(){
    const {score,focus}=summary(game)
    document.body.classList.add('won')
    enter('Связь восстановлена','20 из 20','С перроном снова есть связь!',`В финале с первой попытки: ${score} из 8. Билеты ждут тебя на шаге 5 урока 1.1. Можно идти дальше при любом результате.`)
    set('display','Все огни горят')
    if(game.index===24)note('Дополнительная практика: '+game.answers.slice(20).filter((v,i)=>v===game.questions[20+i].answer).length+' из 4. Результат финала не изменился.')
    if(focus.length){
      note('Сравни ещё раз: '+focus.map(({pair})=>pair.map(t=>t+1).join(' и ')).join('; ')+'.')
      for(const item of focus)button('actions','Тренировать тоны '+item.pair.map(t=>t+1).join(' и '),()=>{practice(game,item);save();render(true)})
    }else note('Все сигналы распознаны с первой попытки. Попробуй новый порядок!')
    button('actions','Ещё одна тренировка',restart,'primary')
  }
  function feedback(q,value){
    const good=value===q.answer
    set('message',good?'Верно!':'Разберём сигнал вместе.')
    trace(q.ids[0]);lights()
    const buttons=el('answers').querySelectorAll('button')
    buttons.forEach((b,i)=>{
      b.disabled=true
      const choice=q.choices[i]
      if(choice===q.answer){b.className='correct';b.textContent='Верно: '+names[choice]}
      else if(choice===value){b.className='wrong';b.textContent='Твой ответ: '+names[choice]}
    })
    el('controls').replaceChildren()
    const clips=q.ids.slice()
    if(q.answer<4&&!good)clips.push(q.ids[0]-q.answer+value)
    if(q.answer>=4)note(q.answer===4?'Слоги разные, но тон один и тот же.':'У каждого слога свой тон.')
    const unique=[...new Set(clips.map(id=>id%4))]
    note(unique.map(t=>`${t+1}. ${hints[t]}`).join(' '))
    clips.forEach((id,i)=>button('review',`${i===1&&q.answer<4?'Твой вариант':`Слушать ${i+1}`}: ${labels[id]} · ${id%4+1}`,()=>play([id],.82,true)))
    if(clips.length===2)button('actions','Сравнить подряд',()=>play(clips,1,true))
    const label=game.index+1===game.questions.length?'Результат':game.index===3?'К стрелкам':game.index===11?'К сиянию':'Дальше'
    button('actions',label,next,'primary')
  }
  function render(focus=false){
    cancel();heard=false;document.body.classList.remove('won');el('screen').classList.remove('trace')
    for(const id of ['answers','controls','actions','review','message','display'])el(id).replaceChildren()
    const n=game.index
    el('reset').hidden=n<0||n===game.questions.length
    lights()
    if(n===-1)intro()
    else if(n===game.questions.length)finish()
    else{
      const q=game.questions[n]
      if(n<4)enter('Эфир 1 / 3',`${n+1} из 4`,'Эхо в метели','Я передам два разных слога. Тон у них одинаковый или разный?')
      else if(n<12)enter('Эфир 2 / 3',`${n-3} из 8`,'Стрелки экспресса','Какой из двух тонов прозвучал? Переведи стрелку на нужный путь.')
      else if(n<20)enter('Эфир 3 / 3',`${n-11} из 8`,'Северное сияние','Теперь новые слоги. Выбери один из четырёх тонов. Можно слушать несколько раз.')
      else enter('Практика',`${n-19} из 4`,'Трудная пара','Послушай знакомые тоны на других слогах. Это отдельная тренировка.')
      set('display','Рация готова')
      button('controls',n<4?'Слушать пару':'Слушать',()=>play(q.ids,1,false),'primary')
      button('controls','Медленнее',()=>play(q.ids,.75,false))
      q.choices.forEach(value=>button('answers',names[value],()=>{
        if(heard&&n===game.index&&submit(game,value)){heard=false;save();feedback(q,value)}
      }))
      lock(true)
      if(game.answers.length>n)feedback(q,game.answers[n])
    }
    if(focus)el('title').focus({preventScroll:true})
  }
  el('reset').onclick=()=>{if(confirm('Начать тренировку заново и сбросить текущий прогресс?'))restart()}
  window.addEventListener('pagehide',cancel)
  render()
})()
