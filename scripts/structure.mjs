import {state,save,initCodes,story,titles,promo,lessonLink} from './data.mjs'
import {connect} from './stepik.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

export async function structure({api,user}){
  const ids=state.ids
  const ensure=async (type,key,fields)=>{
    const path=type+'s'
    const entity=ids[key]?(await api(`${path}/${ids[key]}`))[path][0]:(await api(path,'POST',{[type]:fields}))[path][0]
    if(!ids[key]){ids[key]=entity.id;save();console.log(key,entity.id)}
    for(const k of ['title','position','section','lesson','course','is_public']) if(k in fields) assert.equal(entity[k],fields[k],key+': '+k)
    if(type==='course'||type==='lesson')assert.equal(entity.owner,user)
    return entity
  }
  initCodes()
  const course=await ensure('course','course',{...promo,is_public:false,is_enabled:false,is_paid:false,difficulty:1})
  assert.equal(course.is_enabled,false)
  assert.equal(course.is_paid,false)
  console.log('Черновик',course.id,course.is_public,course.is_enabled)
  for(const [m,moduleName] of story.modules.entries()){
    const section=await ensure('section','section'+(m+1),{course:course.id,position:m+1,title:moduleName})
    for(const [l,title] of titles[m].entries()){
      const key=`${m+1}.${l+1}`
      const lesson=await ensure('lesson','lesson'+key,{title,is_public:false,language:'ru'})
      await ensure('unit','unit'+key,{section:section.id,position:l+1,lesson:lesson.id})
      console.log(lessonLink(key))
    }
  }
}
export async function cover({api,user}){
  const id=state.ids.course
  const course=(await api('courses/'+id)).courses[0]
  assert.equal(course.owner,user)
  assert.equal(course.title,promo.title)
  assert.equal(course.is_public,false)
  const form=new FormData()
  form.set('cover',new Blob([readFileSync('docs/assets/art/logo.png')],{type:'image/png'}),'koko.png')
  const updated=(await api('courses/'+id,'PATCH',form)).courses[0]
  console.log('Обложка:',updated.cover)
}
if(import.meta.main){
  const connection=await connect()
  if(process.argv.includes('--create'))await structure(connection)
  if(process.argv.includes('--cover'))await cover(connection)
}
