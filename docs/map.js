const stops=Array.from(document.querySelectorAll('a.stop'))
const board=document.querySelector('nav')
const track=document.getElementById('track')
const train=document.getElementById('train')
const hint=document.getElementById('hint')
const initial=hint.textContent
let distances=[],animation=0
function moveTo(x,y,left=false){
  train.style.transform=`translate(${x}px,${y}px) translate(-50%,-90%) scaleX(${left?-1:1})`
}
function redraw(){
  const points=stops.map(el=>{
    const r=el.querySelector('span').getBoundingClientRect(),parent=board.getBoundingClientRect()
    return [r.left-parent.left+r.width/2,r.top-parent.top+r.height/2]
  })
  const [x,y]=points[0]
  let path=`M 0 ${y}`
  distances=points.map(([cx,cy],i)=>{
    const [px,py]=points[i-1]??[x,y]
    if(i===0)path+=` L ${cx} ${cy}`
    else if(board.clientWidth<500){
      path+=` C ${px} ${(py+cy)/2} ${cx} ${(py+cy)/2} ${cx} ${cy}`
    }else if(i===3||i===6){
      const edge=i===3?board.clientWidth-6:6
      path+=` C ${edge} ${py} ${edge} ${cy} ${cx} ${cy}`
    }else{
      const mid=(px+cx)/2
      path+=` C ${mid} ${py-36} ${mid} ${cy+22} ${cx} ${cy}`
    }
    track.setAttribute('d',path)
    return track instanceof SVGPathElement?track.getTotalLength():0
  })
  if(!animation)moveTo(Math.max(9,x*0.29),y)
}
new ResizeObserver(redraw).observe(board)
function reset(){
  cancelAnimationFrame(animation)
  animation=0
  hint.textContent=initial
  stops.forEach(stop=>stop.classList.remove('selected'))
  redraw()
}
window.addEventListener('pageshow',reset)
window.addEventListener('keydown',e=>{if(e.key==='Escape')reset()})
stops.forEach((stop,i)=>stop.addEventListener('click',event=>{
  if(!(event instanceof MouseEvent)||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||matchMedia('(prefers-reduced-motion: reduce)').matches||!(track instanceof SVGPathElement))return
  if(window.self!==window.top&&stop.classList.contains('selected'))return
  event.preventDefault()
  reset()
  stop.classList.add('selected')
  hint.textContent='Едем: '+stop.querySelector('b').textContent+'…'
  const start=performance.now(),duration=540+i*115
  function ride(now){
    const t=Math.max(0,Math.min(1,(now-start)/duration))
    if(!(track instanceof SVGPathElement))return
    const d=distances[i]*(0.5-0.5*Math.cos(Math.PI*t))
    const p=track.getPointAtLength(d)
    moveTo(p.x,p.y,track.getPointAtLength(Math.max(0,d-1)).x>p.x)
    if(t<1)animation=requestAnimationFrame(ride)
    else if(window.self===window.top)location.assign(stop.getAttribute('href'))
    else{
      stop.setAttribute('aria-label','Открыть урок: '+stop.querySelector('b').textContent)
      const link=document.createElement('a')
      link.href=stop.getAttribute('href')
      link.target='_blank'
      link.rel='noopener'
      link.textContent='Открыть урок: '+stop.querySelector('b').textContent+' ↗'
      hint.replaceChildren(link)
      link.focus({preventScroll:true})
      try{window.top.location.href=link.href}catch{link.scrollIntoView({block:'nearest'})}
    }
  }
  animation=requestAnimationFrame(ride)
}))
