import {read} from './data.mjs'
import {base} from './lessons.mjs'
const panels=read('course/panels.json')
export const posterLinks=panels.map((_,i)=>`${base}assets/art/poster-${i+1}.webp`)
export const description='<div style="font-size:0;line-height:0;margin:0;padding:0;">'+panels.map(([,label,title,body],i)=>{
  const extra=i===3?' 福 · fú — счастье.':i===5?' 祝你新年快乐！ Zhù nǐ xīnnián kuàilè! Желаю тебе счастливого Нового года! Использованы ИИ и синтез речи.':''
  return `<img src="${posterLinks[i]}" alt="${label}. ${title}. ${body}${extra}" style="display:block;width:100%;height:auto;margin:0;padding:0;">`
}).join('')+'</div>'
export function hasPosters(html){
  return posterLinks.every(url=>html.includes(url))&&(html.match(/<img\b/g)??[]).length===posterLinks.length
}
