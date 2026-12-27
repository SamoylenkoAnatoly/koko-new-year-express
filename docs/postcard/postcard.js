(()=>{
  const box=document.querySelector('.postbox')
  const envelope=box.querySelector('.envelope')
  if(!(envelope instanceof HTMLButtonElement))return
  const card=document.getElementById('keepsake')
  const greeting=card.querySelector('.greeting')
  envelope.addEventListener('click',()=>{
    envelope.setAttribute('aria-expanded','true')
    envelope.disabled=true
    card.hidden=false
    box.classList.add('delivered')
    document.body.classList.add('celebrate')
    if(greeting instanceof HTMLElement){
      greeting.focus({preventScroll:true})
      if(greeting.getBoundingClientRect().bottom>window.innerHeight)greeting.scrollIntoView({block:'start',behavior:'instant'})
    }
    Promise.allSettled(envelope.getAnimations().map(animation=>animation.finished)).then(()=>{
      envelope.hidden=true
    })
  },{once:true})
})()
