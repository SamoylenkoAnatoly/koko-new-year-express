import {readFileSync,writeFileSync,mkdirSync,existsSync,renameSync} from 'node:fs'
import {randomInt} from 'node:crypto'
export const read=file=>JSON.parse(readFileSync(file,'utf8'))
export const promo=read('course/promo.json'), stations=read('course/modules/stations.json'), story=read('course/modules/story.json'), words=read('course/vocabulary.json'), final=read('course/final.json')
export const titles=[[story.intro,story.hub],stations.map(s=>s[0]),[story.test,story.ending]]
export const local='.local/state.json'
export const state=existsSync(local)?read(local):{ids:{},hashes:{},codes:[],...(existsSync('course/links.json')?read('course/links.json'):{})}
export function save(){
  mkdirSync('.local',{recursive:true})
  writeFileSync(local+'.tmp',JSON.stringify(state,null,2))
  renameSync(local+'.tmp',local)
}
export function initCodes(){
  while(state.codes.length<8){
    const n=String(randomInt(10000,100000))
    if(!state.codes.includes(n))state.codes.push(n)
  }
  save()
}
export const lessonLink=key=>{
  const {ids}=state
  if(!ids['lesson'+key]||!ids['unit'+key]) throw Error('Нет привязки '+key)
  return `https://stepik.org/lesson/${ids['lesson'+key]}/step/1?unit=${ids['unit'+key]}`
}
export const route=[...stations.map((s,i)=>({name:s[0],key:`2.${i+1}`})),{name:'Праздник весны',key:'3.1'}]
