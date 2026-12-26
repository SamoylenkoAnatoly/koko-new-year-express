for(const link of document.querySelectorAll('.station a.jump')){
  link.addEventListener('click',event=>{
    if(!(link instanceof HTMLAnchorElement)||!(event instanceof MouseEvent)||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
    const section=document.getElementById(link.hash.slice(1))
    if(!section)return
    event.preventDefault()
    section.focus({preventScroll:true})
    section.scrollIntoView({block:'start'})
  })
}
