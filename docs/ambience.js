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
      if(!ctx){ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination)}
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
