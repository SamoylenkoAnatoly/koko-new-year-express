import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {read,words} from './data.mjs'
export const assoc=read('course/associations.json')
export const release='lantern-7'
const holiday={
 '1.1':['snow','7','luck'],'1.2':['gift','bell','2'],
 '2.1':['mitten','snow','1'],'2.2':['bow','gift','star'],
 '2.3':['fireworks','clock','fireworks'],'2.4':['drum','dragon','lion'],
 '2.5':['5','knot','5'],'2.6':['orange','steam','6'],
 '2.7':['coin','7','coin'],'2.8':['wand','brush','8'],
 '3.1':['luck','9','5'],'3.2':['fireworks','7','star']
}
const root=key=>key==='1.2'?'':'../'
const image=(name,alt='',prefix='../')=>`<img src="${prefix}assets/art/${name}.png" alt="${alt}">`
export function trim(key){
  const [a,b,c]=holiday[key]
  return `<div class="garland" aria-hidden="true">${image(a,'',root(key))}<div></div>${image(b,'',root(key))}<div></div>${image(c,'',root(key))}</div>`
}
export function memory(word,prefix='../'){
  const entry=assoc.words[word]||assoc.chars[word]
  return `<div class="memory">${image(entry[0],entry[1],prefix)}<strong lang="zh-Hans">${word}</strong></div>`
}
export function links(text){
  return text.replace(/[\u4e00-\u9fff]+/gu,part=>Array.from(part,c=>assoc.chars[c]?`<button class="glyph-link" data-glyph="${c}" lang="zh-Hans">${c}</button>`:c).join(''))
}
export function segments(sentence,prefix='../'){
  return `<div class="segments">${sentence.map(word=>`<button data-glyph="${word}" data-full="${sentence.join('')}">${memory(word,prefix)}</button>`).join('')}</div>`
}
export function workshop(phrase){
  return `<details class="workshop" data-phrase="${phrase}"><summary>Прописи КоКо · <span lang="zh-Hans">${phrase}</span></summary>
    <div class="brush-tabs" role="group" aria-label="Выбери знак"></div>
    <div class="brush-content"><div class="pad" aria-label="Поле для письма"></div>
    <div class="clue"><img alt=""><div><b></b><p></p></div></div></div>
    <div class="brush-tools"><button data-mode="demo">Показать порядок</button><button data-mode="quiz">Написать самому</button><button data-mode="reset">Сначала</button><label><input type="checkbox" checked> Контур</label></div>
    <p class="pen-status" role="status" aria-live="polite"></p>
    <button hidden data-mode="retry">Загрузить ещё раз</button><div class="credit">Hanzi Writer · Make Me a Hanzi · © 1999 Arphic Technology. Данные распространяются без гарантий по <a href="${phrase==='新年快乐'?'':'../'}assets/hanzi/ARPHICPL.TXT" target="_blank" rel="noopener">лицензии Arphic</a>.</div></details>`
}
export function mapWriting(){
  return `<section class="map-work"><h2>Печать на билете</h2>${segments(['新年','快乐'],'')}${workshop('新年快乐')}</section>`
}
export function gifts(key){
  const rail=key==='1.2'?'':'<div class="rail" aria-hidden="true"><span></span></div>'
  return rail+`<div class="presents" aria-hidden="true">${['gift','bow','box','gift','2','gift','box','bow','gift'].map(name=>image(name,'',root(key))).join('')}</div>`
}
export function dependencies(key){
  const prefix=root(key)
  return `<script defer src="${prefix}ambience.js?v=${release}"></script><link rel="stylesheet" href="${prefix}writing.css?v=${release}"><script defer src="${prefix}assets/hanzi/hanzi-writer.min.js"></script><script defer src="${prefix}assets/hanzi/pack-${key}.js?v=${release}"></script><script defer src="${prefix}writing.js?v=${release}"></script><link rel="stylesheet" href="${prefix}pine.css?v=${release}"><link rel="stylesheet" href="${prefix}winter.css?v=${release}"><link rel="stylesheet" href="${prefix}holiday.css?v=${release}">`
}
export function bundle(){
  const dir='docs/assets/hanzi/'
  mkdirSync(dir,{recursive:true})
  for(const [src,dest] of [['hanzi-writer/dist/hanzi-writer.min.js','hanzi-writer.min.js'],['hanzi-writer/LICENSE','LICENSE'],['hanzi-writer-data/ARPHICPL.TXT','ARPHICPL.TXT']])copyFileSync('node_modules/'+src,dir+dest)
  for(const key of [...Object.keys(holiday),'tones']){
    const offset=(Number(key[2])-1)*4
    const fixed={tones:'狮十始市福','1.1':'福','1.2':'新年快乐','3.1':'年','3.2':'祝你新年快乐'}
    const tip=key.startsWith('2.')?read('course/modules/stations.json')[offset/4][2]:''
    const phrase=fixed[key]??(words.slice(offset,offset+4).map(w=>w[0]).join('')+[...tip].filter(c=>assoc.chars[c]).join(''))
    const data={}
    for(const c of new Set(phrase)){
      const shape=JSON.parse(readFileSync(`node_modules/hanzi-writer-data/${c}.json`,'utf8'))
      if(!assoc.chars[c]||!shape.strokes.length||shape.strokes.length!==shape.medians.length)throw Error('Нет данных: '+c)
      data[c]={clue:assoc.chars[c],shape}
    }
    const notice='Make Me a Hanzi / hanzi-writer-data 2.0.1 · © 1999 Arphic Technology Co., Ltd. · Subset bundled for lesson '+key+' on 2026-12-25. Redistributable under ARPHICPL.TXT, without warranty.'
    writeFileSync(dir+`pack-${key}.js`,`window.KokoWriting=${JSON.stringify({notice,root:root(key),data})};\n`)
  }
}
