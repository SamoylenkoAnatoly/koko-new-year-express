export function ticket(game,completed){
  if(completed!==4)return null
  let value=game.number*719
  for(const letter of game.words.map(w=>w.han).join('')+game.glyph){
    value=(value*37+letter.codePointAt(0))%90000
  }
  return String(value+10000)
}
export function advance(game,step,answer){
  if(step<0||step>3)return step
  const target=step===3?game.glyph:game.words[step].han
  return answer===target?step+1:step
}
export function mix(items){
  const result=[...items]
  for(let n=result.length-1;n>0;n--){
    const k=Math.floor(Math.random()*(n+1))
    ;[result[n],result[k]]=[result[k],result[n]]
  }
  return result
}
