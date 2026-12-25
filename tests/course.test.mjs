import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {state,words,route,lessonLink,story} from '../scripts/data.mjs'
import {lessons,base} from '../scripts/lessons.mjs'
import {paths} from '../scripts/pages.mjs'
import {description} from '../scripts/promo.mjs'
if(!state.codes.length)state.codes=Array.from({length:8},(_,i)=>String(10000+i))
import {assoc} from '../scripts/workshop.mjs'
import {challenge} from '../scripts/challenges.mjs'
import {advance,ticket} from '../docs/rules.js'
import {Script} from 'node:vm'
const course=lessons()
test('Ассоциации и локальные прописи на каждом уроке',()=>{
 const chars=new Set(words.map(w=>w[0]).join(''))
 assert.equal(chars.size,51)
 assert.equal(Object.keys(assoc.words).length,32)
 for(const item of [...Object.values(assoc.words),...Object.values(assoc.chars)]){
   assert(existsSync(`docs/assets/art/${item[0]}.png`),item[0]);assert(item[1])
 }
 const all=new Set()
 for(const [key,path] of Object.entries(paths)){
   const html=readFileSync(`docs/${path}index.html`,'utf8')
   assert(/class="workshop(?: optional)?"/.test(html)&&html.includes('class="garland"')&&html.includes('hanzi-writer.min.js'))
   const raw=readFileSync(`docs/assets/hanzi/pack-${key}.js`,'utf8')
   const {data}=JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1))
   for(const [c,item] of Object.entries(data)){
     assert.match(c,/^\p{Script=Han}$/u);all.add(c)
     assert.equal(item.shape.strokes.length,item.shape.medians.length)
     assert(item.shape.medians.every(v=>v.length>1)&&item.clue[2])
   }
   for(const [,part] of html.matchAll(/data-(?:word|glyph|phrase)="([^"]+)"/g))for(const c of part.replace('！',''))assert(data[c],key+c)
   if(key==='2.2')assert(html.includes('data-word="星星"'))
 }
 assert.deepEqual(all,new Set([...chars,'余']))
})
test('Структура и коды',()=>{
 assert.equal(story.modules.length,3)
 assert.equal(Object.keys(course).length,12)
 assert.equal(new Set(words.map(w=>w[0])).size,32)
 assert.equal(new Set(state.codes).size,8)
 for(let i=0;i<8;i++){
   const blocks=course['2.'+(i+1)]
   assert.equal(blocks.length,4)
   const game=challenge(i),code=ticket(game,4)
   assert.match(code,/^[1-9]\d{4}$/)
   assert.equal(blocks[3].name,'string')
   assert.equal(blocks[3].source.pattern,code)
   assert.equal(blocks[3].source.match_substring,false)
   assert(blocks[3].text.includes(`ticket-${i+1}/`))
   const html=readFileSync(`docs/ticket-${i+1}/index.html`,'utf8')
   assert(!html.includes(code)&&!blocks[3].text.includes(code))
   new Script(html.split('<script>')[1].split('</script>')[0])
   assert.equal(new Set(game.words.map(w=>w.han)).size,4)
   assert(game.words[2].han.length>=2&&game.words[3].han.includes(game.glyph))
   for(let j=0;j<4;j++){
     assert.equal(ticket(game,j),null)
     assert.equal(advance(game,j,'неверно'),j)
     assert.equal(advance(game,j,j===3?game.glyph:game.words[j].han),j+1)
   }
   assert.equal(blocks[1].source.pairs.length,4)
    const page=readFileSync(`docs/station-${i+1}/index.html`,'utf8')
    for(const [h,p] of words.slice(4*i,4*i+4)){
       assert(page.includes(`class="split" data-word="${h}"><div><img`))
       assert(page.includes('>'+h+'</strong><b>'+p))
     }
 }
})
test('Тест, карточки и навигация',()=>{
 assert.equal(course['3.1'].length,12)
 assert.equal(course['3.1'].filter(b=>b.text.includes('<audio')).length,3)
 assert.equal(course['3.1'][11].source.options.map(o=>o.text).join(''),'祝你新年快乐')
 const map=readFileSync('docs/index.html','utf8')
 assert.equal(new Set(route.map(r=>lessonLink(r.key))).size,9)
 for(const r of route){assert(map.includes(lessonLink(r.key)));assert(course['1.2'][0].text.includes(lessonLink(r.key)))}
 const html=Object.values(course).flat().map(b=>b.text).join('')
 assert(!/undefined|null|localhost/.test(html))
  for(const [,url] of html.matchAll(/src="([^"]+)"/g))assert(existsSync(url.split('?')[0].replace(base,'docs/')))
  assert.equal(new Set(Object.values(paths)).size,12)
  assert.equal(html.match(/<iframe /g).length,21)
  assert.equal(Object.values(course).flat().length,50)
  assert.equal(new Set(Array.from({length:8},(_,i)=>ticket(challenge(i),4))).size,8)
  assert.equal(story.begin.length,8)
  assert(course['1.1'][1].text.includes(`${base}tones/?v=`))
  const tones=readFileSync('docs/tones/index.html','utf8')
  assert.doesNotMatch(tones+html,/m[āáǎà]|>ma</u)
  for(const s of ['shī','shí','shǐ','shì'])assert(tones.includes(s))
  assert.equal(tones.match(/data-tone=/g).length,4)
  assert.equal(tones.match(/data-answer=/g).length,4)
  for(const block of Object.values(course).flat().filter(b=>b.name!=='text')){
    assert(block.text.includes('background-color:#fff9ea'))
    assert(block.text.includes('color:#1a2543'))
    assert(/(winter-lights.png|tasks.webp)/.test(block.text))
  }
  for(const [key,path] of Object.entries(paths)){
    assert(course[key][0].text.includes(`<iframe src="${base}${path}?`))
    const page=readFileSync(`docs/${path}index.html`,'utf8')
    assert(page.includes(path?'journey.js':'map.js'))
    assert(!page.includes('undefined'))
    assert(!state.codes.some(code=>page.includes('>'+code+'<')))
  }
  assert(description.includes('БИЛЕТ НА ДВА НОВЫХ ГОДА'))
  assert(description.includes('background-color:'))
 for(const b of Object.values(course).flat())if(b.name==='choice')assert.equal(b.source.options.filter(o=>o.is_correct).length,1)
})
test('Альбом, город и управление звуком на 21 странице',()=>{
 const html=path=>readFileSync(`docs/${path}index.html`,'utf8')
 const intro=html('story/')
 assert.equal(intro.match(/class="snap"/g).length,8)
 assert(intro.indexOf('class="album"')>intro.indexOf('class="rail"'))
 assert.equal(html('').match(/class="stop"/g).length,9)
 assert(existsSync('docs/assets/art/city.webp')&&existsSync('docs/assets/art/bough.webp'))
 for(let i=1;i<=8;i++){
   assert(existsSync(`docs/assets/art/album-${i}.webp`))
   assert(intro.includes(story.begin[i-1][4]))
   assert(html(`station-${i}/`).includes('К шагу 2: найти пары'))
   assert(html(`ticket-${i}/`).includes('express:pine-5:'))
   assert(html(`ticket-${i}/`).includes('class="milestones"'))
 }
 const pages=[...Object.values(paths),'tones/',...Array.from({length:8},(_,i)=>`ticket-${i+1}/`)]
 assert.equal(pages.length,21)
 for(const path of pages){
   const content=html(path)
   assert(content.includes('ambience.js?v=town-6')&&content.includes('winter.css?v=town-6'))
   assert(!content.includes('?v=pine-5')&&!content.includes('autoplay'))
 }
 assert.equal(JSON.parse(readFileSync('course/audio-source.json','utf8')).voice,'zh-CN-XiaoxiaoNeural')
 assert.equal(Object.keys(JSON.parse(readFileSync('course/speech.json','utf8'))).length,37)
})
test('37 отдельных MP3, без тишины и перегрузки',()=>{
 for(let n=1;n<=37;n++){
  const path='docs/assets/audio/'+String(n).padStart(2,'0')+'.mp3'
  const info=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_name,duration,sample_rate,channels,bit_rate','-of','json',path],{encoding:'utf8'})).streams[0]
   assert.equal(info.codec_name,'mp3');assert(+info.duration>0.5)
   assert.equal(+info.sample_rate,24000);assert.equal(info.channels,1);assert.equal(+info.bit_rate,48000)
  const data=execFileSync('ffmpeg',['-loglevel','error','-i',path,'-f','s16le','-ac','1','-ar','16000','-'])
  const pcm=new Int16Array(data.buffer,data.byteOffset,data.length/2)
  assert(pcm.filter(x=>Math.abs(x)>100).length>1200,path)
  assert(!pcm.some(x=>Math.abs(x)>32760),path)
  assert(!pcm.slice(-800).some(x=>Math.abs(x)>100),path)
 }
})
