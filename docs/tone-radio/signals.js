globalThis.radioSignals=(()=>{
  const labels='八 bā|拔 bá|把 bǎ|爸 bà|汤 tāng|糖 táng|躺 tǎng|烫 tàng|衣 yī|姨 yí|椅 yǐ|意 yì|咪 mī|迷 mí|米 mǐ|蜜 mì'.split('|')
  const tones=[0,1,2,3]
  function shuffle(list){
    const result=list.slice()
    for(let i=result.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[result[i],result[j]]=[result[j],result[i]]
    }
    return result
  }
  function single(id,choices){return {ids:[id],choices,answer:id%4}}
  function start(){
    const [a,b,c,d]=shuffle(tones)
    const echo=shuffle([[a,a],[b,b],[c,d],[d,c]]).map(([x,y])=>({ids:shuffle([x,y+4]),choices:[4,5],answer:x===y?4:5}))
    const switches=shuffle([[0,3],[1,2],[0,1],[2,3]].flatMap(pair=>{
      const [x,y]=shuffle(pair)
      return [single(x,pair),single(y+4,pair)]
    }))
    const final=shuffle(tones.flatMap(t=>[single(8+t,tones),single(12+t,tones)]))
    return {questions:[...echo,...switches,...final],answers:[],index:-1}
  }
  function submit(game,value){
    const q=game.questions[game.index]
    if(!q||game.answers.length!==game.index||!q.choices.includes(value))return false
    game.answers.push(value)
    return true
  }
  function summary(game){
    const pairs=new Map()
    let score=0
    game.answers.slice(0,20).forEach((value,i)=>{
      const q=game.questions[i]
      if(q.answer===value){if(i>=12)score++;return}
      const actual=q.ids[0]%4
      const other=i>=4?value:q.answer===5?q.ids[1]%4:[3,2,1,0][actual]
      const pair=[actual,other].sort()
      const key=pair.join('')
      const item=pairs.get(key)||{pair,count:0,source:Math.floor(q.ids[0]/4)}
      item.count++
      pairs.set(key,item)
    })
    return {score,focus:[...pairs.values()].sort((a,b)=>b.count-a.count)}
  }
  function practice(game,item){
    const {pair,source}=item
    const other=shuffle(tones.filter(x=>x!==source))
    const order=shuffle([...pair,...pair])
    game.questions=game.questions.slice(0,20).concat(order.map((tone,i)=>single(other[i%3]*4+tone,pair)))
    game.answers=game.answers.slice(0,20)
    game.index=20
  }
  return {labels,start,submit,summary,practice}
})()
