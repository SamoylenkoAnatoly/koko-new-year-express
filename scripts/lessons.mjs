import {state,story,stations,words,final,route,lessonLink,titles} from './data.mjs'
import {paths,version} from './pages.mjs'
export const base='https://samoylenkoanatoly.github.io/koko-new-year-express/'
const art=(file,alt='',width='100%')=>`<img src="${base}assets/art/${file}" alt="${alt}" style="width:${width};max-width:100%;height:auto;vertical-align:middle;">`
const paper='#fff9ea',ink='#1a2543',cherry='#892040'
const p=copy=>`<p style="margin:9px 0;color:${ink};font-size:17px;line-height:1.55;">${copy}</p>`
const anchor=(url,title,external=false)=>`<a href="${url}"${external?' target="_blank"':''} style="color:#124f70;text-decoration:underline;"><strong style="color:#124f70;">${title}</strong></a>`
const link=(key,title)=>anchor(lessonLink(key),title)
const audio=i=>{
  const url=`${base}assets/audio/${String(i).padStart(2,'0')}.mp3?v=${version}`
  return p(`<audio style="max-width:100%;" controls="controls" preload="none" src="${url}"></audio><br>${anchor(url,'Открыть запись отдельно',true)}`)
}
const text=html=>({name:'text',text:html})
const choice=(question,answers,explanation)=>({name:'choice',text:question,source:{is_multiple_choice:false,is_always_correct:false,is_html_enabled:true,is_options_feedback:true,is_feedback_enabled:true,preserve_order:false,sample_size:answers.length,options:answers.map((answer,i)=>({text:answer,is_correct:i===0,feedback:i===0?explanation:'Попробуй ещё раз. '+explanation})),feedback_correct:explanation,feedback_wrong:'Вернись к подсказкам КоКо. '+explanation}})
function frame(path,title,height,extra=''){
  const url=base+path+'?v='+version
  return `<iframe src="${url}" title="${title}" width="100%" height="${height}" style="width:100%;height:${height}px;border:0;background-color:#100d29;"></iframe><div style="background-color:${paper};padding:10px;border:2px solid #d2a35a;color:${ink};">${p(anchor(url,`Открыть отдельно: ${title} ↗`,true))}${extra}</div>`
}
function task(label,title,body,icon,theme='winter'){
  const banner=theme==='lights'?'winter-lights.png':theme+'-tasks.webp'
  return `<div style="background-color:${paper};border:3px solid #21645b;color:${ink};">${art(banner)}<div style="padding:12px 16px;background-color:${paper};color:${ink};"><p style="margin:0 0 8px;color:#17594e;font-size:15px;"><strong style="color:#17594e;">${label}</strong></p><p style="margin:0 0 12px;color:${cherry};font-size:21px;">${art(icon+'.png','','50px')} <strong style="color:${cherry};">${title}</strong></p>${body}</div><div style="background-color:#b32b43;height:5px;"></div></div>`
}
const pairsStory=[
 ['Снежные следы','Ветер сдул подписи с четырёх снежных фигур. Помоги снеговику вернуть их на места.'],
 ['Подарки под ёлкой','Почтовый вагон полон коробок. На каждой китайская бирка, а русские подписи лежат отдельно.'],
 ['Гирлянда курантов','Перед полуночью погасли четыре лампочки. Каждая пара слов зажжёт одну из них в нашей истории.'],
 ['Афиша Праздника весны','Дракон рассыпал таблички праздничной афиши. Восстанови названия для гостей из России.'],
 ['Улица красных фонарей','На фонарях — слова, на золотых подвесках — переводы. Помоги КоКо развесить подвески.'],
 ['Новогоднее меню','Повар подаёт ужин, а меню осталось без перевода. Помоги семье разобраться в названиях.'],
 ['Пожелания в конвертах','Снеговик готовит подарки друзьям. Разбери четыре карточки, чтобы никому не перепутать пожелания.'],
 ['Печати на открытке','До отправления почты осталась минута. Сверь значения четырёх печатей, прежде чем КоКо поставит их на открытку.']
]
const calls=[
 'На перроне метель. Кого или что назвал проводник за окном?',
 'КоКо ищет одну вещь под ёлкой. Послушай его просьбу и выбери, что принести.',
 'За окном уже полночь. О чём говорит пассажир в соседнем купе?',
 'С площади доносится бой барабанов. Какое слово прозвучало в праздничном объявлении?',
 'Снеговик диктует список украшений для улицы. Что ты услышал?',
 'Семья зовёт к столу. Что упомянули в приглашении на праздничный ужин?',
 'В красном конверте лежит голосовое поздравление. Какое слово в нём звучит?',
 'КоКо читает надпись с последней печати. Определи значение слова на слух.'
]
const finalLabels=['Снеговик из двух знаков','Почтовая полка','Бой курантов','Парад на площади','Печать у двери','Секрет семейного ужина','Подарок бабушке','Первая строчка','Сигнал в ночи','Посылка на площадь','Два календаря','Последние четыре печати']
const icons=['mitten','gift','clock','drum','knot','tea','7','brush','moon','gift','calendar','8']
export function lessons(){
  const result={}
  result['1.1']=[text(frame(paths['1.1'],story.intro,1800)),
    text(frame('tones/','Четыре снежные трассы',1980,p('Пиньинь — запись китайского произношения латинскими буквами. Следи за значком над гласной: mā — высоко и ровно, má — вверх, mǎ — вниз и вверх, mà — резко вниз. В слове 福 (fú) голос поднимается.')+audio(19))),
    choice(task('Первый билет','Кто встречает экспресс?',p('На перроне кто-то поправил морковку вместо носа и помахал КоКо веточкой. Найди китайское имя снежного встречающего.'),'mitten','lights'),['Снеговик — 雪人','Дракон — 龙','Фонарь — 灯笼'],'Морковка и снежные шары выдали снеговика. На первой станции ты услышишь слово 雪人.'),
    text(task('Праздничная почта','Два билета до весны',p('Один билет для тебя, второй — для КоКо. За окном зажглись огни первой станции. Открой карту и найди снеговика.')+p(link('1.2','Перейти на карту →')),'logo'))]
  result['1.2']=[text(frame('',story.hub,1720,p('Если карта не открылась, выбери остановку:')+'<ol>'+route.map(r=>`<li style="color:${ink};">${link(r.key,r.name)}</li>`).join('')+'</ol>'))]
  stations.forEach(([name,,,listen,ending],i)=>{
    const group=words.slice(4*i,4*i+4),key='2.'+(i+1),heard=words[listen-1]
    const label=`Станция ${i+1} · ${name}`, theme=i<3?'winter':'spring'
    const pairs=group.map(([h,p,r])=>({first:h+' · '+p,second:r}))
    const [title,scene]=pairsStory[i]
    result[key]=[text(frame(paths[key],name,2180)),
      {name:'matching',text:task(label,title,p(scene)+p('Соедини каждое китайское слово с его переводом.'),icons[i],theme),source:{pairs,preserve_firsts_order:false,is_html_enabled:false}},
      choice(task(label,'Что шепчет снежная почта?',p(calls[i])+audio(listen),'bell','lights'),[heard[2],...group.filter(w=>w!==heard).map(w=>w[2])],`${heard[0]} (${heard[1]}) — ${heard[2]}.`),
      text(task(label,`Новогодний билет № ${i+1}`,p(ending)+p('КоКо пробил в билете пять цифр. Запомни их для следующего шага.')+`<p style="margin:10px;padding:12px;text-align:center;background-color:#ffebbd;border:2px dashed #9b6530;color:${cherry};font-size:26px;"><strong style="color:${cherry};">${state.codes[i]}</strong></p>`,'logo',theme)),
      {name:'string',text:task(label,'Проверка у снеговика',p('Снеговик-кондуктор ждёт код с оборота билета. Введи все пять цифр без пробелов. Если нужно, вернись на предыдущий шаг.')+p(`После проверки: ${link('1.2','Карта экспресса')} · ${link(route[i+1].key,route[i+1].name+' →')}`),'1','lights'),source:{pattern:state.codes[i],code:'',use_re:false,match_substring:false,case_sensitive:true}}]
  })
  result['3.1']=final.map(([q,options,why,clip],i)=>{
    const intro=i===0?frame(paths['3.1'],titles[2][0],1490):''
    const html=intro+task(`Новогодний рейс · ${i+1} из 12`,finalLabels[i],p(q)+(clip?audio(clip):'')+(i===11?p('После проверки открой следующий урок — КоКо ждёт тебя с открыткой.'):''),icons[i],i<3?'winter':i>=8&&i<11?'lights':'spring')
    return i===11?{name:'sorting',text:html,source:{options:options.map(text=>({text})),is_html_enabled:false}}:choice(html,options,why)
  })
  result['3.2']=[text(frame(paths['3.2'],story.ending,2250))]
  return result
}
