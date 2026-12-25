globalThis.treeRules=(()=>{
  const {words,characters}=globalThis.treeData
  const all=[...new Set(words.map(w=>w[0]).join(''))]
  const boxes=Array.from({length:8},(_,n)=>all.filter(c=>Math.floor(words.findIndex(w=>w[0].includes(c))/4)===n))
  const slots=[]
  ;[2,3,4,5,6,6,7,8,10].forEach((size,row)=>{
    const width=[10,20,29,39,48,54,62,70,82][row]
    for(let i=0;i<size;i++)slots.push([50-width/2+i*width/(size-1),18+row*8.15])
  })
  const primary=[0,3,5,8,10,12,16,19,21,24,28,31,34,41,45,50]
  function shuffle(items){
    const a=items.slice()
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
    return a
  }
  function start(){
    const chosen=boxes.flatMap(box=>shuffle(box).slice(0,2))
    const order=chosen.concat(shuffle(all.filter(c=>!chosen.includes(c))))
    return {order,placed:[],extra:false,picked:false,seed:Math.floor(Math.random()*1000)}
  }
  function valid(s){
    return s&&Array.isArray(s.order)&&s.order.length===all.length&&all.every(c=>s.order.includes(c))&&
      boxes.every((box,i)=>s.order.slice(i*2,i*2+2).every(c=>box.includes(c)))&&
      typeof s.extra==='boolean'&&typeof s.picked==='boolean'&&Number.isInteger(s.seed)&&s.seed>=0&&s.seed<1000&&
      Array.isArray(s.placed)&&(!s.extra||s.placed.length>=16)&&s.placed.length+Number(s.picked)<=(s.extra?51:16)&&
      new Set(s.placed).size===s.placed.length&&s.placed.every((p,i)=>Number.isInteger(p)&&(i<16?primary.includes(p):Boolean(slots[p])))
  }
  function card(c){
    const matches=words.map((w,i)=>w[0].includes(c)?i:-1).filter(i=>i>=0)
    const id=matches.find(i=>words[i][0].length>1&&words[i][0].split(c).length===2)??matches[0]
    const [word,pinyin,translation]=words[id]
    const [sound,meaning,context]=characters[c]
    return {c,word,pinyin,translation,id,sound,meaning,context,station:boxes.findIndex(b=>b.includes(c))}
  }
  function question(s){
    const n=s.placed.length
    if(n>=(s.extra?51:16))return null
    const q=card(s.order[n])
    let mode=n%3
    if(mode===2&&(q.word.length===1||q.word==='星星'))mode=0
    if(mode===0&&'俄罗斯'.includes(q.c))mode=2
    const pos=q.word.indexOf(q.c)
    const mask=q.word.replace(q.c,'□')
    const prompt=[`Найди знак со значением «${q.meaning}».`,q.word.length===1?'Послушай слово. Найди его на шарике.':`Послушай слово. Какой знак в нём ${['первый','второй','третий'][pos]}?`,`Верни знак в слово ${mask} — «${q.translation}».`][mode]
    const pool=all.filter(c=>c!==q.c&&!q.word.includes(c)&&characters[c][0]!==q.sound&&!characters[c][1].split('; ').some(v=>q.meaning.split('; ').includes(v))&&!words.some(w=>w[0]===mask.replace('□',c)))
    const offset=(s.seed+n*11)%pool.length
    const choices=[pool[offset],pool[(offset+7)%pool.length]]
    choices.splice((s.seed+n*7+offset*offset)%3,0,q.c)
    return {...q,mode,prompt,choices}
  }
  function pick(s,c){
    if(s.picked||question(s)?.c!==c)return false
    s.picked=true;return true
  }
  function free(s){return (s.extra?slots.map((_,i)=>i):primary).filter(i=>!s.placed.includes(i))}
  function place(s,slot){
    if(!s.picked||!free(s).includes(slot))return false
    s.placed.push(slot);s.picked=false;return true
  }
  return {all,boxes,slots,primary,start,valid,card,question,pick,place,free}
})()
