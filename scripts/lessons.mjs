import {state,story,stations,words,final,route,lessonLink,titles} from './data.mjs'
import {paths,version} from './pages.mjs'
export const base='https://samoylenkoanatoly.github.io/koko-new-year-express/'
const img=(file,alt,width=720)=>`<p style="text-align:center"><img src="${base}assets/art/${file}" alt="${alt}" width="${width}" style="max-width:100%;height:auto"></p>`
const audio=i=>{
  const url=`${base}assets/audio/${String(i).padStart(2,'0')}.mp3`
  return `<p><audio controls="controls" preload="none" src="${url}"></audio><br><a href="${url}" target="_blank">Открыть запись отдельно</a></p>`
}
const paras=lines=>lines.map(line=>`<p>${line}</p>`).join('')
const link=(key,title)=>`<a href="${lessonLink(key)}"><strong>${title}</strong></a>`
const map=`<a href="${base}" target="_blank"><strong>Карта экспресса →</strong></a>`
const text=html=>({name:'text',text:html})
const choice=(question,answers,explanation)=>({name:'choice',text:question,source:{is_multiple_choice:false,is_always_correct:false,is_html_enabled:true,is_options_feedback:true,is_feedback_enabled:true,preserve_order:false,sample_size:answers.length,options:answers.map((answer,i)=>({text:answer,is_correct:i===0,feedback:i===0?explanation:'Попробуй ещё раз. '+explanation})),feedback_correct:explanation,feedback_wrong:'Вернись к подсказкам КоКо. '+explanation}})
export function lessons(){
  const result={}
  result['1.1']=[text(img('express.webp','КоКо выглядывает из кабины экспресса')+'<h2>31 декабря · Перрон № 1</h2>'+paras(story.begin)),text(img('logo.png','Маг КоКо с билетом',145)+'<h2>Как прочитать первый знак?</h2>'+paras(story.tones)+audio(19)),choice(img('1.png','Снеговик в шарфе',135)+'<p>КоКо нашёл три картинки. Как называется тот, кто машет нам на перроне?</p>',['Снеговик — 雪人','Дракон — 龙','Фонарь — 灯笼'],'Морковка и снежные шары выдали снеговика. На первой станции ты услышишь слово 雪人.'),text('<h2>Два билета до Праздника весны</h2><p>Один билет для тебя, второй — для КоКо. Впереди восемь станций и последняя загадка. Иди по порядку, чтобы не потерять нить истории.</p>'+link('1.2','Перейти в хаб →'))]
  result['1.2']=[text(img('express.webp','Путь от зимней ёлки к Празднику весны')+'<h2>Куда едем?</h2><p>Нажми на станцию на карте. Поезд отвезёт тебя прямо к началу урока. Число от КоКо вводи в последнем задании станции на Stepik.</p><h2>'+map+'</h2><p>Если карта не открылась, выбери остановку здесь:</p><ol>'+route.map(({key,name},i)=>`<li>${link(key,name+(i===8?' · Итоговый тест':''))}</li>`).join('')+'</ol>')]
  stations.forEach(([name,scene,note,listen,ending],i)=>{
    const group=words.slice(4*i,4*i+4),key='2.'+(i+1),heard=words[listen-1]
    const cards=group.map(([han,pinyin,ru],n)=>`<h2>${han} · ${pinyin}</h2><p><strong>${ru}</strong></p>`+audio(4*i+n+1)).join('<hr>')
    const label=`Станция ${i+1} · ${name}`
    const pairs=group.map(([h,p,r])=>({first:h+' · '+p,second:r}))
    result[key]=[text(img(`${i+1}.png`,name,156)+`<h2>${label}</h2><p>${scene}</p><h3>Слушай и повторяй</h3>${cards}<h3>Подсказка КоКо</h3><p>${note}</p>`),
    {name:'matching',text:`<h3>${name} · Найди пары</h3><p>Соедини каждое китайское слово с его переводом. Если нужно, вернись к записям на первом шаге.</p>`,source:{pairs,preserve_firsts_order:false,is_html_enabled:false}},
    choice('<h3>Объявление в вагоне</h3><p>Послушай запись. Что прозвучало?</p>'+audio(listen),[heard[2],...group.filter(w=>w!==heard).map(w=>w[2])],`${heard[0]} (${heard[1]}) — ${heard[2]}.`),
    text(img('logo.png','КоКо протягивает билет',115)+`<h2>Билет № ${i+1}</h2><p>${ending}</p><blockquote>Твой код станции: <strong>${state.codes[i]}</strong></blockquote><p>Запомни пять цифр и введи их на следующем шаге.</p>`),
    {name:'string',text:`<h3>Отметка в билете · ${name}</h3><p>Введи пять цифр с предыдущего шага без пробелов. Если забыл число, загляни в билет ещё раз.</p><p>После верного ответа: ${map} или ${link(route[i+1].key,route[i+1].name+' →')}</p>`,source:{pattern:state.codes[i],code:'',use_re:false,match_substring:false,case_sensitive:true}}]
  })
  result['3.1']=final.map(([q,options,why,clip],i)=>{
    const html=`<h3>Последний рейс · ${i+1} из 12</h3><p>${q}</p>`+(clip?audio(clip):'')
    return i===11?{name:'sorting',text:html+'<p>После проверки открой следующий урок — там ждёт КоКо.</p>',source:{options:options.map(text=>({text})),is_html_enabled:false}}:choice(html,options,why)
  })
  result['3.2']=[text(img('wish.webp','КоКо и дракон вручают тебе открытку')+'<h2>Почта доставлена!</h2>'+paras(story.finish.slice(0,2))+'<h2>祝你新年快乐！</h2><p><em>Zhù nǐ xīnnián kuàilè!</em><br>Желаю тебе счастливого Нового года!</p>'+audio(33)+paras(story.finish.slice(2))+`<p>${map} · ${link('1.2','Повторить слова по станциям')}</p>`)]
  for(const [key,blocks] of Object.entries(result)){
    const [m,n]=key.split('.').map(Number)
    const title=titles[m-1][n-1]
    const url=base+paths[key]+'?v='+version
    const height=key==='1.2'?1720:m===2?2050:key==='3.1'?1490:key==='3.2'?2200:1800
    const frame=`<iframe src="${url}" title="${title}" width="100%" height="${height}" style="width:100%;height:${height}px;border:0;background-color:#100d29;"></iframe><p style="text-align:center;"><a href="${url}" target="_blank">Открыть отдельно: ${title} ↗</a></p>`
    const fallback=key==='1.2'?'<p>Прямые ссылки на случай, если карта недоступна:</p><ol>'+route.map(r=>`<li>${link(r.key,r.name)}</li>`).join('')+'</ol>':key==='3.1'?blocks[0].text:''
    blocks[0].text=frame+fallback
    for(const [i,block] of blocks.entries()){
      if(i===0&&key!=='3.1')continue
      const label=key==='3.1'?`Финал · ${i+1} / 12`:title
      const body=key==='3.1'&&i===0?fallback:block.text
      block.text=(key==='3.1'&&i===0?frame:'')+`<div style="padding:14px;background-color:#18132f;border:3px solid #8066bf;color:#fff4df;"><p style="margin:0 0 10px;color:#ffda79;"><strong>${label}</strong></p><div style="padding:12px;background-color:#2b224f;border-left:4px solid #8ce2d2;color:#fff4df;">${body.replaceAll('<a href=', '<a style="color:#9be6d6;" href=')}</div></div>`
    }
  }
  return result
}
