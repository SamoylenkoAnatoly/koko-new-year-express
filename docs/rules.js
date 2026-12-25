export function ticket(game,completed){
  if(completed!==10)return null
  let value=game.number*719
  for(const letter of game.words.map(w=>w.han).join('')+game.glyph){
    value=(value*37+letter.codePointAt(0))%90000
  }
  return String(value+10000)
}
export function solutions(game){
  const [a,b,c,d]=game.words.map(w=>w.han)
  const {pens,missing,tones}=game.mission
  return [[a,d],[b,c],game.words.map(w=>w.han),[d,d],[...c],[game.words.find(w=>w.han===tones[0]).py],[missing[0][missing[1]]],game.mission.case.map(pair=>pair[1]),[pens[0]],[pens[1]]]
}
export function advance(game,step,answer){
  if(!Number.isInteger(step)||step<0||step>=10||!Array.isArray(answer))return step
  const wanted=solutions(game)[step]
  if(answer.length!==wanted.length)return step
  if(step===2)return wanted.every(h=>answer.includes(h))?step+1:step
  return wanted.every((v,i)=>answer[i]===v)?step+1:step
}
export function mix(items){
  const result=[...items]
  for(let n=result.length-1;n>0;n--){
    const k=Math.floor(Math.random()*(n+1))
    ;[result[n],result[k]]=[result[k],result[n]]
  }
  return result
}
