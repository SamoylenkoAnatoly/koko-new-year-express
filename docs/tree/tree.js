(()=>{
  const rules=globalThis.treeRules
  const {stations}=globalThis.treeData
  const key='koko:tree:1'
  const heroes=[['Снеговик','21','Пусть в новом году будет много тёплых встреч! А мне оставьте немного снега.'],['Дракон','24','Пусть удача летит рядом с тобой, куда бы ты ни отправился!'],['КоКо','11','Желаю тебе новых открытий! Пусть каждый знакомый знак ведёт в новую сказку.']]
  const el=id=>document.getElementById(id)
  const modal=document.querySelector('dialog')
  const player=new Audio()
  let game=rules.start(),heard=false,run=0
  try{const saved=JSON.parse(localStorage.getItem(key));if(rules.valid(saved))game=saved}catch{temporary()}
  function temporary(){el('storage').textContent='Хранилище недоступно. Прогресс сохранится до закрытия страницы.'}
  function save(){try{localStorage.setItem(key,JSON.stringify(game))}catch{temporary()}}
  function speak(card,ask=false){
    const n=++run
    player.pause();player.src=`../assets/audio/${String(card.id+1).padStart(2,'0')}.mp3`
    const fail=()=>{
      if(n!==run)return
      if(ask){heard=true;el('feedback').textContent=`Не удалось включить звук. Найди знак со значением «${card.meaning}».`}
      else el('detail').querySelector('button').textContent='Повторить загрузку слова'
    }
    player.onerror=fail
    player.onended=()=>{if(ask&&n===run){heard=true;el('feedback').textContent='Выбери игрушку справа.'}}
    player.play().catch(fail)
  }
  function heroImg(i){return i===1?'../assets/art/tale-6.webp':`../assets/art/covers/${heroes[i][1]}.webp`}
  function toy(c){
    const b=document.createElement('button');b.textContent=c;b.lang='zh-Hans'
    b.className='toy '+['red','blue','jade','plum'][rules.all.indexOf(c)%4]
    return b
  }
  function displayCard(c){
    const q=rules.card(c)
    const area=el('detail')
    area.replaceChildren()
    const strong=document.createElement('strong');strong.textContent=`${c} · ${q.sound} — ${q.meaning}`
    const p=document.createElement('p');p.textContent=`${q.word} · ${q.pinyin} — ${q.translation}`
    const btn=document.createElement('button');btn.textContent='Слушать слово';btn.onclick=()=>speak(q)
    area.append(strong,p)
    if(q.context){const context=document.createElement('p');context.textContent=q.context;area.append(context)}
    area.append(btn)
  }
  function openView(zoom=false,selected=''){
    const area=el('content');area.replaceChildren();el('detail').replaceChildren()
    el('caption').textContent=zoom?'Ёлка желаний':`Мои игрушки · ${game.placed.length} из 51`
    const group=document.createElement('div');group.className=zoom?'big-tree dense':'list'
    if(zoom){
      const square=document.createElement('div');square.className='winter-square'
      square.append(group,document.querySelector('.stage .friends').cloneNode(true))
      area.append(square)
    }else area.append(group)
    game.placed.forEach((slot,i)=>{
      const c=game.order[i],b=toy(c)
      if(zoom)position(b,slot)
      b.onclick=()=>displayCard(c);group.append(b)
    })
    if(selected)displayCard(selected)
    else if(!zoom&&!game.placed.length)area.textContent='Здесь появятся игрушки, которые ты повесишь на ёлку.'
    modal.showModal()
    if(zoom)area.scrollLeft=(area.scrollWidth-area.clientWidth)/2
  }
  modal.onclose=()=>{run++;player.pause()}
  function position(b,i){
    const [x,y]=rules.slots[i];b.classList.add('spot');b.style.left=x+'%';b.style.top=y+'%'
  }
  function tree(){
    const n=game.placed.length
    el('tree').classList.toggle('ready',game.picked)
    el('tree').classList.toggle('dense',game.extra)
    el('tree').classList.toggle('win',n>=16)
    const places=el('places');places.replaceChildren()
    const lamps=el('lamps');lamps.replaceChildren()
    game.placed.forEach((i,j)=>{
      const b=toy(game.order[j]);position(b,i);b.onclick=()=>openView(false,game.order[j]);places.append(b)
      if(j!==n-1)b.style.animation='none'
      const l=document.createElement('i');const [x,y]=rules.slots[i]
      l.style.cssText=`left:${x+4}%;top:${y+2}%;--glow:${['#ffb21f','#ff4d7b','#46f2f8'][j%3]};animation-delay:-${j*.37}s`;lamps.append(l)
    })
    for(const i of rules.free(game)){
      const b=document.createElement('button');position(b,i);b.classList.add('empty');b.textContent='+'
      b.disabled=!game.picked;b.setAttribute('aria-label',`Ветка ${i+1}`);b.onclick=()=>hang(i);places.append(b)
    }
  }
  function fireworks(){
    const area=el('fireworks');area.replaceChildren()
    for(let i=0;i<48;i++){
      const p=document.createElement('i'),a=i*Math.PI/8
      p.style.cssText=`left:${[19,82,46][i%3]}%;top:${[23,17,28][i%3]}%;--dx:${Math.cos(a)*80}px;--dy:${Math.sin(a)*80}px;animation-delay:${i%3*.57}s`
      area.append(p)
    }
  }
  function celebrate(replay=false){
    el('party').hidden=false;el('more').hidden=game.extra;el('homeward').hidden=game.extra&&!replay
    if(replay)el('party').querySelector('h2').textContent='С наступающим Новым годом!'
    fireworks()
    el('party').querySelector('h2').focus({preventScroll:true});el('party').scrollIntoView({block:'nearest'})
  }
  function hang(slot){
    if(!rules.place(game,slot))return
    const q=rules.card(game.order[game.placed.length-1]);heard=false;save();render()
    if(!rules.question(game)){celebrate();return}
    el('feedback').textContent=`На ёлке: ${q.c} · ${q.sound} — ${q.meaning}. Теперь выбери следующий шарик.`
  }
  function choose(q,c,b){
    if(!b.isConnected||q.c!==rules.question(game)?.c)return false
    if(game.picked)return c===q.c
    if(q.mode===1&&!heard){el('feedback').textContent='Сначала дослушай слово дракона.';return false}
    if(!rules.pick(game,c)){
      b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong')
      const other=rules.card(c);el('feedback').textContent=`${c} — ${other.meaning}. Попробуй другую игрушку.`;return false
    }
    save();b.classList.add('chosen');el('auto').hidden=false;el('hint').hidden=true
    el('feedback').textContent=`${q.c} · ${q.sound} — ${q.meaning}. Выбери светлую точку на ёлке или нажми «Повесить с КоКо».`
    for(const option of el('tray').querySelectorAll('button'))option.disabled=option!==b
    tree();return true
  }
  function enableDrag(b,q,c){
    let drag=null,skip=false
    b.onclick=e=>{if(skip&&e.detail){skip=false;return}choose(q,c,b)}
    b.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return
      skip=false;b.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId,ghost:null}
    }
    b.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return
      if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return
      if(!drag.ghost){drag.ghost=b.cloneNode(true);drag.ghost.classList.add('ghost');drag.ghost.setAttribute('aria-hidden','true');drag.ghost.tabIndex=-1;document.body.append(drag.ghost)}
      drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'
    }
    b.onlostpointercapture=()=>{drag?.ghost?.remove();drag=null}
    b.onpointerup=e=>{
      if(!drag?.ghost||drag.id!==e.pointerId)return
      skip=true;drag.ghost.remove();drag=null
      const r=el('tree').getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom||!choose(q,c,b))return
      const distance=i=>Math.hypot(r.left+rules.slots[i][0]*r.width/100-e.clientX,r.top+rules.slots[i][1]*r.height/100-e.clientY)
      hang(rules.free(game).sort((a,b)=>distance(a)-distance(b))[0])
    }
  }
  function render(){
    run++;player.pause();const q=rules.question(game),n=game.placed.length
    const mode=q?.mode??2
    el('hero').setAttribute('src',heroImg(mode));el('speaker').textContent=heroes[mode][0]
    el('station').textContent=q?`${game.extra?'Снимок на память':'Коробка '+(q.station+1)} · ${stations[q.station]}`:game.extra?'Снимок готов!':'Ёлка зажглась!'
    el('score').textContent=`${n} / ${game.extra?51:16}`
    el('question').textContent=q?.prompt??(n===51?'На ёлке вся коллекция из 51 знака!':'Ты открыл все восемь коробок!')
    el('tray').replaceChildren();el('party').hidden=Boolean(q);el('more').hidden=game.extra
    el('homeward').hidden=game.extra
    el('party').querySelector('h2').textContent=game.extra?'Поздравления на память':'С наступающим Новым годом!'
    if(q)el('fireworks').replaceChildren()
    el('replay').hidden=n<16;el('hint').hidden=!q||game.picked;el('listen').hidden=mode!==1;el('auto').hidden=!game.picked
    el('feedback').textContent=q?(game.picked?'Нажми на свободную ветку слева.':'Перетащи шарик справа на ёлку или нажми на него, а затем на ветку.'):'Нажми на украшение, чтобы вспомнить слово.'
    tree()
    for(const [i,l] of Array.from(el('boxes').children).entries())if(l instanceof HTMLElement)l.style.setProperty('--fill',Math.min(100,Math.max(0,(n-i*2)*50))+'%')
    if(!q){el('tray').textContent='Готово!';fireworks();return}
    for(const c of q.choices){
      const b=toy(c);enableDrag(b,q,c);el('tray').append(b)
      if(game.picked){b.disabled=c!==q.c;b.classList.toggle('chosen',c===q.c)}
    }
    el('listen').onclick=()=>speak(q,true)
    el('hint').onclick=()=>{el('feedback').textContent=`${q.word} · ${q.pinyin} — ${q.translation}. Нужен знак ${q.c} (${q.sound}).`}
  }
  for(let i=0;i<8;i++)el('boxes').append(document.createElement('i'))
  heroes.forEach(([name,,wish],i)=>{
    const row=document.createElement('div');row.className='wish'
    row.innerHTML=`<img alt="" src="${heroImg(i)}"><p><b>${name}</b><br>${wish}</p>`;el('wishes').append(row)
  })
  el('auto').onclick=()=>hang(rules.free(game)[0])
  el('album').onclick=()=>openView();el('zoom').onclick=()=>openView(true)
  el('replay').onclick=()=>celebrate(true)
  el('more').onclick=()=>{game.extra=true;save();render();el('request').scrollIntoView({block:'nearest'})}
  el('reset').onclick=()=>{
    if(!confirm('Снять игрушки и начать с первой коробки?'))return
    game=rules.start();heard=false;el('fireworks').replaceChildren();save();render()
  }
  render();save()
})()
