import {copyFileSync,writeFileSync,readFileSync} from 'node:fs'
import {state,route,lessonLink,promo,read} from './data.mjs'
import {buildPages} from './pages.mjs'
import {description} from './promo.mjs'
import {bundle,dependencies,trim,mapWriting,workshop,release,gifts} from './workshop.mjs'
import {buildChallenges} from './challenges.mjs'
bundle()
buildPages()
buildChallenges()
const toneTemplate=readFileSync('course/tones.html','utf8')
writeFileSync('docs/tones/index.html',toneTemplate.replace('{gifts}',gifts('tones')).replaceAll('{release}',release).replace('{speech}',JSON.stringify(read('course/speech.json'))).replace('{dependencies}',dependencies('tones')).replace('{workshop}',workshop('狮十始市福')))
writeFileSync('docs/preview.html',`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Описание · КоКо</title><body style="max-width:760px;margin:0 auto;font:16px/1.5 Arial,sans-serif">${description.replaceAll('https://samoylenkoanatoly.github.io/koko-new-year-express/','./')}</body></html>`)
const items=route.map((s,i)=>({...s,number:i+1,url:lessonLink(s.key)}))
writeFileSync('docs/stations.json',JSON.stringify(items,null,2)+'\n')
const stops=items.map(({name,number,url})=>`<a class="stop" href="${url}" rel="noopener"><span>${number}</span><b>${name}${number===9?' · Тест':''}</b></a>`).join('\n')
const list=items.map(({name,url})=>`<li><a href="${url}" rel="noopener">${name}</a></li>`).join('')
const template=readFileSync('course/map.html','utf8')
writeFileSync('docs/index.html',template.replace('{gifts}',gifts('1.2')).replaceAll('{release}',release).replace('{list}',list).replace('{dependencies}',dependencies('1.2')).replace('{trim}',trim('1.2')).replace('{writing}',mapWriting()).replace('{stops}',stops).replace('{start}',lessonLink('1.1')).replace('{title}',promo.title).replace('{summary}',promo.summary))
const fonts='node_modules/@fontsource/press-start-2p/'
for(const lang of ['cyrillic','latin'])copyFileSync(`${fonts}files/press-start-2p-${lang}-400-normal.woff2`,`docs/assets/${lang}.woff2`)
copyFileSync(fonts+'LICENSE','docs/assets/font-license.txt')
writeFileSync('docs/.nojekyll','')
writeFileSync('course/links.json',JSON.stringify({ids:state.ids,hashes:state.hashes},null,2)+'\n')
