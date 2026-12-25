(()=>{
  const main=document.querySelector('main')
  const bar=document.createElement('div')
  bar.className='music-bar'
  const toggle=document.createElement('button')
  toggle.type='button'
  toggle.className='music'
  bar.append(toggle)
  const top=main.querySelector('header')
  if(top)top.after(bar)
  else main.prepend(bar)
  const bells=[76,79,83,0,81,79,74,0,71,74,78,79,0,76,74,0,72,76,79,84,83,0,79,76,74,78,81,0,76,0,74,0,79,83,86,84,0,83,79,0,76,0,81,79,78,74,71,0,72,79,76,0,81,78,74,0,71,74,79,0,0,0,0,0]
  const chords=[[43,50,59],[47,54,62],[48,55,64],[50,57,66],[43,55,62],[40,52,59],[45,52,60],[43,50,59]]
  let ctx,bus,timer,enabled=false,index=0
  const voices=new Set()
  const chime=document.createElement('button')
  chime.type='button'
  chime.className='music chime'
  bar.append(chime)
  const ornaments=[]
  let ringing=false,lastRing=-Infinity,chimeBus,interval
  function audio(){
    if(!ctx){
      ctx=new AudioContext()
      bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination)
      chimeBus=ctx.createGain();chimeBus.gain.value=0;chimeBus.connect(ctx.destination)
    }
  }
  function strike(button,i){
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)button.animate([{transform:'rotate(-19deg)'},{transform:'rotate(16deg)'},{transform:'rotate(-7deg)'},{transform:'rotate(0)'}],{duration:760})
    if(!ringing||document.hidden||!ctx||ctx.currentTime-lastRing<.45)return
    lastRing=ctx.currentTime
    const fundamental=[784,988,1175,1319,1568][i%5]
    for(const [ratio,volume,tail] of [[1,.034,1.35],[2.015,.009,.82],[3.17,.003,.48]]){
      const osc=ctx.createOscillator(),gain=ctx.createGain()
      osc.frequency.value=fundamental*ratio
      gain.gain.setValueAtTime(.00001,lastRing)
      gain.gain.exponentialRampToValueAtTime(volume,lastRing+.009)
      gain.gain.exponentialRampToValueAtTime(.00001,lastRing+tail)
      osc.connect(gain).connect(chimeBus);osc.start(lastRing);osc.stop(lastRing+tail+.02)
    }
  }
  const icons=['bell','star','5','bow','snow','gift']
  for(const side of ['left','right']){
    const edge=document.createElement('div')
    edge.className='festoon '+side
    for(let i=0;i<6;i++){
      const b=document.createElement('button'),n=ornaments.length
      b.type='button';b.className='bauble';b.setAttribute('aria-label',`Позвонить в колокольчик ${n+1}`)
      b.style.setProperty('--delay',`${-(n*1.7)%5}s`)
      b.style.backgroundImage=`url(${document.querySelector('main.map-shell')?'':'../'}assets/art/${icons[(i+(side==='left'?0:2))%6]}.png)`
      b.onclick=()=>strike(b,n)
      b.onpointerenter=e=>{if(e.pointerType==='mouse')strike(b,n)}
      edge.append(b);ornaments.push(b)
    }
    document.body.append(edge)
  }
  function updateChime(){
    clearInterval(interval)
    chime.textContent=ringing?'Звон: вкл.':'Звон: выкл.'
    chime.setAttribute('aria-pressed',String(ringing))
    ornaments.forEach(b=>b.tabIndex=ringing?0:-1)
    const active=ringing&&!document.hidden
    if(chimeBus)chimeBus.gain.setTargetAtTime(active?1:0,ctx.currentTime,.015)
    if(active)interval=setInterval(()=>{
      const i=Math.floor(Math.random()*ornaments.length)
      strike(ornaments[i],i)
    },14500)
  }
  chime.onclick=async()=>{
    try{audio();ringing=!ringing;if(ringing)await ctx.resume();updateChime();if(ringing)strike(ornaments[0],0)}
    catch{ringing=false;updateChime();chime.textContent='Звон недоступен'}
  }
  document.addEventListener('visibilitychange',updateChime)
  window.addEventListener('pagehide',()=>{ringing=false;updateChime()})
  updateChime()
  function note(key,length,level,bright=false){
    const t=ctx.currentTime
    for(const ratio of bright?[1,2.01,3.98]:[1]){
      const osc=ctx.createOscillator(),gain=ctx.createGain()
      osc.type=bright?'sine':'triangle'
      osc.frequency.value=440*2**((key-69)/12)*ratio
      gain.gain.setValueAtTime(.00001,t)
      gain.gain.exponentialRampToValueAtTime(level/(ratio*ratio),t+(bright?.014:.13))
      gain.gain.exponentialRampToValueAtTime(.00001,t+length)
      osc.connect(gain).connect(bus)
      osc.start(t);osc.stop(t+length+.03)
    }
  }
  function tick(){
    if(index%8===0)for(const pitch of chords[index/8])note(pitch,2.45,.045)
    if(bells[index])note(bells[index],1.3,.12,true)
    index=(index+1)%bells.length
  }
  function refresh(){
    const active=enabled&&!document.hidden&&!voices.size
    toggle.title=enabled&&voices.size?'Музыка на паузе, пока звучит речь':enabled?'Выключить фоновую мелодию':'Включить фоновую мелодию'
    toggle.setAttribute('aria-pressed',String(enabled))
    toggle.textContent=enabled?'Музыка: вкл.':'Музыка: выкл.'
    if(!ctx)return
    bus.gain.setTargetAtTime(active?.29:0,ctx.currentTime,.018)
    if(!active){clearInterval(timer);timer=undefined}
    else if(!timer){tick();timer=setInterval(tick,312)}
  }
  toggle.onclick=async()=>{
    try{
      audio()
      enabled=!enabled
      if(enabled)await ctx.resume()
      refresh()
    }catch{enabled=false;refresh();toggle.textContent='Музыка недоступна'}
  }
  for(const name of ['play','playing','pause','ended','error','emptied','abort'])document.addEventListener(name,e=>{
    if(!(e.target instanceof HTMLAudioElement))return
    if((name==='play'||name==='playing')&&!e.target.paused)voices.add(e.target)
    else if(e.target.paused||e.target.ended||e.target.error)voices.delete(e.target)
    refresh()
  },true)
  document.addEventListener('visibilitychange',refresh)
  window.addEventListener('pagehide',()=>{enabled=false;refresh()})
  refresh()
})()
