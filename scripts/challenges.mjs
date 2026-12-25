import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {stations,words} from './data.mjs'
import {workshop,dependencies,release,trim,assoc} from './workshop.mjs'
const assignments=[[1,3,0,2],[1,2,3,0],[0,1,2,3],[0,1,3,2],[3,2,0,1],[2,0,3,1],[0,3,2,1],[3,0,2,1]]
const seals=['人','卡','花','舞','灯','子','好','你']
export function challenge(i){
  const [name,,,,ending]=stations[i]
  return {number:i+1,name,ending,glyph:seals[i],release,words:assignments[i].map(n=>{
    const index=4*i+n,[han,py,ru]=words[index]
    return {han,py,ru,icon:assoc.words[han][0],audio:String(index+1).padStart(2,'0')}
  })}
}
export function buildChallenges(){
  const rules=readFileSync('docs/rules.js','utf8').replaceAll('export function ','function ')
  const gameScript=readFileSync('docs/games.js','utf8').replace(/^import .*?\n/,'')
  for(let i=0;i<8;i++){
    const game=challenge(i),key=`2.${i+1}`,dir=`docs/ticket-${i+1}`
    mkdirSync(dir,{recursive:true})
    const html=`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${game.name} · Билет КоКо</title><link rel="stylesheet" href="../journey.css?v=${release}">${dependencies(key)}<link rel="stylesheet" href="../games.css?v=${release}"></head>
<body><main class="ticket-game">${trim(key)}<article><small>Станция ${i+1} · ${game.name}</small><div class="step-path"><span>1 Слова</span><span>2 Пары</span><span>3 На слух</span><b>4 Игры и код</b></div><h1>Четыре огонька</h1><p class="goal">Зажги все четыре огонька, чтобы КоКо открыл код. Введи его под игрой в Stepik.</p>
<div class="bulbs" aria-label="Прогресс"><i>1</i><i>2</i><i>3</i><i>4</i></div>
<div class="milestones"><b>Снежинка</b><b>Фонарь</b><b>Слово</b><b>Письмо</b></div>
<h2 tabindex="-1" id="mission"></h2><p id="instruction"></p><div id="playfield"></div>
<div id="writing-task" hidden>${workshop(game.glyph)}</div><p id="response" role="status" aria-live="polite"></p>
<button class="sun" id="continue" hidden>Следующая игра →</button><button id="restart" hidden>Сыграть ещё раз</button></article></main>
<script type="application/json" id="config">${JSON.stringify(game).replaceAll('<','\\u003c')}</script><script>document.addEventListener('DOMContentLoaded',()=>{\n${rules}\n${gameScript}\n})</script></body></html>`
    writeFileSync(`${dir}/index.html`,html+'\n')
  }
}
