import {mkdirSync,writeFileSync} from 'node:fs'
import {titles,story,stations,words,lessonLink} from './data.mjs'
import {release,memory,segments,workshop,trim,dependencies,links,assoc} from './workshop.mjs'
export const version=release
export const paths={'1.1':'story/','1.2':'','3.1':'last-train/','3.2':'postcard/'}
stations.forEach((_,i)=>paths['2.'+(i+1)]=`station-${i+1}/`)
const btn=(action,label,cls='')=>`<button type="button" class="${cls}" data-action="${action}">${label}</button>`
const listen=id=>`<div class="controls">${btn('play',id===33?'Слушать фразу':'Слушать слово','sun')}${btn('slow','Медленно')}</div><audio preload="none" src="../assets/audio/${String(id).padStart(2,'0')}.mp3?v=${version}"></audio>`
const speech=line=>`<div class="dialog"><img src="../assets/art/logo.png" alt="КоКо"><p>${line}</p></div>`
const han=(han,py,ru)=>`<div class="word" data-word="${han}">${han.endsWith('！')?`<strong lang="zh-Hans">${han}</strong>${segments(['祝','你','新年','快乐'])}`:memory(han)}<b>${py}</b><span>${ru}</span></div>`
const deck=(slides,done)=>`<div class="deck">${slides.map((slide,i)=>`<section class="slide" ${i?'hidden':''}>${slide}</section>`).join('')}<div class="controls">${btn('prev','Назад')}<output>1 / ${slides.length}</output>${btn('next','Дальше →','sun')}</div><p class="finish" hidden>${done}</p></div>`
const scene=(icon,kind)=>`<div class="window ${kind}" aria-hidden="true"><div class="snow"></div><div class="land"></div><img class="sprite" src="../assets/art/${icon}"><i></i><i></i><i></i></div>`
const missions=['Следы у ёлки','Звезда почтового вагона','Полночь под курантами','Праздничное шествие','Свет красного фонаря','Ужин накануне праздника','Конверт для друга','Первая печать на открытке']
const questions=[['Снеговик нашёл под ёлкой след хвоста. Кто из наших героев мог оставить его на снегу?',4],['На каком украшении ёлки КоКо нашёл марку для новогодней открытки?',8],['На башне полночь! Как подписать на праздничной открытке звон курантов?',11],['В новогоднем шествии двое танцоров прячутся под одной пушистой головой. Какой это танец?',16],['Какую печать поставить на красной бумаге, чтобы пожелать счастья и зажечь фонарь?',19],['Какое блюдо добавить на новогодний стол, чтобы пожелать семье достатка?',23],['Какое пожелание вложить в конверт снеговику, чтобы он благополучно добрался домой?',27],['Какую печать поставить на открытке первой, чтобы начать фразу «Желаю тебе…»?',29]]
const festive=(east=false)=>`<div class="task-scene" aria-hidden="true"><img src="../assets/art/${east?'spring':'winter'}-tasks.webp" alt=""><div class="snow"></div></div>`
function station(i){
  const [,intro,tip,,,tale]=stations[i],group=words.slice(i*4,i*4+4)
  const cards=group.map(([h,p,r],n)=>{
    const [image,alt]=assoc.words[h]
    return `<div class="split" data-word="${h}"><div><img src="../assets/art/${image}.png" alt="${alt}"></div><div><strong lang="zh-Hans">${h}</strong><b>${p}</b><span>${r}</span></div></div>`+listen(i*4+n+1)
  })
  const [question,id]=questions[i]
  const answers=group.map(([h],n)=>btn(n+i*4+1===id?'correct':'try',h,'answer')).join('')
  const step2=lessonLink(`2.${i+1}`).replace('/step/1?', '/step/2?')
  const hints=['Оставить длинную дорожку мог тот, у кого есть хвост.','Ищи то, что сияет на верхушке ёлки.','Вспомни, какое слово обозначает звук.','У дракона длинное тело на шестах. Кто второй участник шествия?','Вспомни, что открылось под снегом в прологе.','Подумай о созвучии со словом 余 (yú).','Здесь нужно пожелание спокойствия и безопасности.','Сначала скажи «желаю».']
  return `<div class="step-path" aria-label="Шаг 1 из 4"><b>1 Слова</b><span>2 Пары</span><span>3 На слух</span><span>4 Игры и код</span></div><section class="station"><p class="brief">${intro}</p><p class="how">Послушай и повтори четыре слова. Затем реши загадку.</p>`+deck(cards,'<button type="button" class="sun" data-action="riddle">К загадке →</button>')+workshop(group[0][0]).replace('class="workshop"','class="workshop optional"')+`</section><section id="riddle" class="game">${festive(i>=3)}<small>Загадка у новогодней ёлки</small><h2 tabindex="-1">${missions[i]}</h2><p>${question}</p><div class="answers" lang="zh-Hans">${answers}</div><p class="result" aria-live="polite" data-hint="${hints[i]}" data-solved="${words[Number(id)-1].join(' · ')}"></p></section><details><summary>Подсказка КоКо</summary><p>${links(tip)}</p></details><section id="discovery" hidden>${scene(`${i+1}.png`,'place'+(i+1))}${speech(tale)}<a class="mission-link" href="${step2}" target="_blank" rel="noopener">К шагу 2: найти пары →</a><p class="tail">Или нажми «Следующий шаг» в Stepik. После пар тебя ждут объявление и четыре игры.</p></section>`
}
function intro(){
  const scenes=story.begin.map(([title,line,action,icon],i)=>`<section class="slide" data-next="${action}" ${i?'hidden':''}>${scene(icon+'.png','story chapter'+i)}<h2 tabindex="-1">${title}</h2>${line.split('\n').map(s=>`<p>${s}</p>`).join('')}${i===4?han('福','fú','счастье, благополучие')+listen(19)+workshop('福'):''}</section>`).join('')
  const url=lessonLink('1.1').replace('/step/1?', '/step/2?')
  return `<p class="brief"><b>Твоя цель:</b> вернуть поздравление и узнать, кому адресована открытка. Нажимай золотую кнопку под каждой сценой.</p><div class="storybook"><output aria-live="polite">Сцена 1 из 8</output><progress max="8" value="1"></progress>${scenes}${btn('next',story.begin[0][2],'sun')}<div class="finish" hidden><a class="story-go" href="${url}" target="_blank" rel="noopener">Перейти к четырём тонам →</a><p>Или нажми «Следующий шаг» в Stepik. Тебе нужен шаг 2.</p></div>${btn('prev','← Назад')}</div>`
}
function album(){
  const pictures=story.begin.map(([title,,,,caption],i)=>`<button class="snap" ${i?'hidden':''} aria-label="Увеличить фото: ${caption}"><img src="../assets/art/album-${i+1}.webp" alt="${title}"><span>${caption}</span></button>`).join('')
  return `<section class="album"><h2>Альбом КоКо</h2><p>Нажми на снимок, чтобы рассмотреть его.</p><div class="lineup">${pictures}</div><dialog aria-label="Снимок из альбома"><img alt=""><p></p><form method="dialog"><button>Закрыть</button></form></dialog></section>`
}
function exam(){
  return scene('9.png','place9')+speech('Мы на конечной! Проверь, всё ли на месте, прежде чем отправить открытку. Впереди 12 заданий Stepik. Таймера нет.')+`${memory('年')}${workshop('年')}<section class="game">${festive(true)}<h2>Наряди ёлку перед тестом</h2><p>Выбери игрушки в порядке остановок: от снежного перрона до семейного ужина. За каждую верную игрушку загорается звезда.</p><div class="tree-progress" aria-hidden="true">${'<img src="../assets/art/star.png" alt="">'.repeat(4)}</div><div class="answers">${[6,1,5,3].map(n=>`<button data-action="order" data-id="${n}"><img width="54" src="../assets/art/${n}.png" alt="${stations[n-1][0]}"></button>`).join('')}</div><p class="result" aria-live="polite">Снеговик → часы → фонарь → пельмени</p>${btn('reset','Сначала')}</section><p class="tail">Разминка не влияет на баллы. Первый вопрос теста — под этим окном в Stepik.</p>`
}
function ending(){
  return scene('7.png','letter')+speech(story.finish[0])+`<section class="game"><img class="task-lights" src="../assets/art/winter-lights.png" alt="">${btn('open','Открыть открытку','sun')}<div class="card" hidden><img src="../assets/art/wish.webp" alt="КоКо и дракон вручают тебе открытку"><p>${story.finish[1]}</p>${han('祝你新年快乐！','Zhù nǐ xīnnián kuàilè!','Желаю тебе счастливого Нового года!')}${listen(33)}<p>${story.finish[2]}</p>${btn('hide','Спрятать подсказку')}${workshop('祝你新年快乐')}</div></section>`
}
export function buildPages(){
  for(const [key,path] of Object.entries(paths)){
    if(!path)continue
    const [m,n]=key.split('.').map(Number),title=titles[m-1][n-1]
    const content=m===2?station(n-1):m===1?intro():n===1?exam():ending()
    const html=`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} · Экспресс КоКо</title><link rel="stylesheet" href="../journey.css?v=${version}"><script src="../journey.js?v=${version}" defer></script>${dependencies(key)}</head>
<body><main><header><span>Экспресс КоКо</span>${m===1?'<span>Пролог</span>':`<a target="_blank" rel="noopener" href="${lessonLink('1.2')}">Карта ↗</a>`}</header>
${trim(key)}<article><small>${m===2?`Станция 0${n} / 08`:m===1?'31 декабря · 23:57':'Праздник весны'}</small><h1>${title}</h1>${content}</article>
<div class="rail" aria-hidden="true"><span></span></div>${m===1?album():''}<p role="status" id="status"></p></main></body></html>`
    mkdirSync('docs/'+path,{recursive:true})
    writeFileSync(`docs/${path}index.html`,html+'\n')
  }
}
