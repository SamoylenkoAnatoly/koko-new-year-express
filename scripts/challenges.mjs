import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {stations,words,read} from './data.mjs'
import {workshop,dependencies,release,trim,assoc,gifts} from './workshop.mjs'
const assignments=[[1,3,0,2],[1,2,3,0],[0,1,2,3],[0,1,3,2],[3,2,0,1],[2,0,3,1],[0,3,2,1],[3,0,2,1]]
const seals=['人','卡','花','舞','灯','子','好','你']
const missions=read('course/missions.json')
function word(index){
  const [han,py,ru]=words[index]
  return {han,py,ru,icon:assoc.words[han][0],audio:String(index+1).padStart(2,'0')}
}
export function challenge(i){
  const [name,,,,ending]=stations[i]
  return {number:i+1,name,ending,glyph:seals[i],release,mission:missions[i],words:assignments[i].map(n=>word(4*i+n)),review:i?[word(4*i-1),word(4*i-3)]:[]}
}
export function buildChallenges(){
  const rules=readFileSync('docs/rules.js','utf8').replaceAll('export function ','function ')
  const gameScript=readFileSync('docs/games.js','utf8').replace(/^import .*?\n/,'')
  for(let i=0;i<8;i++){
    const game=challenge(i),key=`2.${i+1}`,dir=`docs/ticket-${i+1}`
    mkdirSync(dir,{recursive:true})
    const html=`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${game.name} · Билет КоКо</title><link rel="stylesheet" href="../journey.css?v=${release}">${dependencies(key)}<link rel="stylesheet" href="../games.css?v=${release}"></head>
<body><main class="ticket-game">${trim(key)}<article><small>Станция ${i+1} · ${game.name}</small><div class="step-path"><span>1 Слова</span><span>2 Пары</span><span>3 На слух</span><b>4 Игры и код</b></div><h1>Десять огоньков</h1><p class="goal">Восемь игр и две прописи. Зажги все огоньки, чтобы получить код билета.</p>
<div class="bulbs" aria-label="Прогресс">${Array.from({length:10},(_,i)=>`<i>${i+1}</i>`).join('')}</div>
<p id="counter"></p><h2 tabindex="-1" id="mission"></h2><p id="instruction"></p><div id="playfield"></div>
<div id="writing-task" hidden>${workshop(game.mission.pens[0])}</div><p id="response" role="status" aria-live="polite"></p>
<button class="sun" id="continue" hidden>Дальше →</button><button id="restart" hidden>Сыграть ещё раз</button></article>${gifts(key)}</main>
<script type="application/json" id="config">${JSON.stringify(game).replaceAll('<','\\u003c')}</script><script>document.addEventListener('DOMContentLoaded',()=>{\n${rules}\n${gameScript}\n})</script></body></html>`
    writeFileSync(`${dir}/index.html`,html+'\n')
  }
}
