import {state,save,promo,story,titles} from './data.mjs'
import {lessons} from './lessons.mjs'
import {description} from './promo.mjs'
import {connect} from './stepik.mjs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex')
const flags=new Set(process.argv.slice(2)), apply=flags.has('--apply')
const {api,user}=await connect()
const {ids,hashes}=state
assert.equal(ids.course,313415)
const course=(await api('courses/'+ids.course)).courses[0]
assert.equal(course.owner,user)
assert.equal(course.title,promo.title)
assert.equal(course.is_public,false)
assert.equal(course.is_enabled,false)
assert.deepEqual(course.sections,story.modules.map((_,i)=>ids['section'+(i+1)]))
const getMany=async(path,list)=>{
  const data=[]
  for(let i=0;i<list.length;i+=15){
    const group=list.slice(i,i+15)
    const response=await api(path+'?'+group.map(id=>'ids[]='+id).join('&'))
    data.push(...response[path])
  }
  return new Map(data.map(record=>[record.id,record]))
}
const sectionData=await getMany('sections',course.sections)
const unitIds=Array.from(sectionData.values()).flatMap(s=>s.units)
const units=await getMany('units',unitIds)
const records=await getMany('lessons',Array.from(units.values()).map(u=>u.lesson))
const steps=await getMany('step-sources',Array.from(records.values()).flatMap(l=>l.steps))
assert.equal(units.size,12)
if(flags.has('--recover')){
  for(let i=1;i<=8;i++){
    const lesson=records.get(ids['lesson2.'+i])
    assert.equal(lesson.owner,user)
    const code=steps.get(lesson.steps[4])?.block.source.pattern
    assert.match(code,/^[1-9]\d{4}$/)
    state.codes[i-1]=code
  }
  save()
}
assert.equal(state.codes.length,8)
let changed=0,checked=0
for(const [key,blocks] of Object.entries(lessons())){
  if(flags.has('--pilot')&&key!=='2.1')continue
  const [m,n]=key.split('.').map(Number)
  const lesson=records.get(ids['lesson'+key]), unit=units.get(ids['unit'+key])
  assert.equal(lesson.owner,user)
  assert.equal(lesson.title,titles[m-1][n-1])
  assert.equal(unit.lesson,lesson.id)
  assert.equal(unit.position,n)
  assert.equal(sectionData.get(ids['section'+m]).units[n-1],unit.id)
  assert(lesson.steps.length<=blocks.length)
  for(const [index,block] of blocks.entries()){
    const position=index+1,idKey=key+'.'+position
    const payload={lesson:lesson.id,position,block,cost:['text','string'].includes(block.name)?0:1,has_submissions_restrictions:false}
    const hash=digest(payload)
    let step=steps.get(lesson.steps[index])
    if(step){
      assert.equal(step.lesson,lesson.id)
      assert.equal(step.position,position)
      assert.equal(step.id,ids[idKey],`Неизвестный шаг ${idKey}`)
    }else assert(!ids[idKey],`Пропал шаг ${idKey}`)
    if(!step||hashes[idKey]!==hash){
      changed++
      if(!apply)continue
      const path=step?'step-sources/'+step.id:'step-sources'
      const response=await api(path,step?'PUT':'POST',{'step-source':payload})
      step=response['step-sources'][0]
      ids[idKey]=step.id
      hashes[idKey]=hash
      save()
    }
    const actual=step.block
    assert.equal(actual.name,block.name)
    if(!index||idKey==='1.1.2'){
      const src=block.text.match(/<iframe src="([^"]+)"/)[1]
      assert(actual.text.includes('<iframe')&&actual.text.includes(src),idKey+': iframe не сохранён')
    }
    if(step.error?.code||step.error?.text||step.status==='error')throw Error(idKey+' '+JSON.stringify(step.error))
    if(block.name==='string')assert.equal(actual.source.pattern,block.source.pattern)
    if(block.name==='choice')assert.equal(actual.source.options.filter(o=>o.is_correct).length,1)
    if(block.name==='matching')assert.equal(actual.source.pairs.length,4)
    if(block.name==='sorting')assert.equal(actual.source.options.length,4)
    if(block.text.includes('<audio'))assert(actual.text.includes('<audio')&&actual.text.includes('mp3'),idKey+': аудио')
    if(flags.has('--pilot'))console.log(idKey,step.status,step.worth,actual.name,actual.text.slice(0,120),Object.keys(actual.source??{}))
    checked++
  }
}
if(flags.has('--promo')){
  const promoHash=digest(description)
  if(hashes.description!==promoHash||!course.description.includes('БИЛЕТ НА ДВА НОВЫХ ГОДА')){
    changed++
    if(apply){
      const update=await api('courses/'+course.id,'PUT',{course:{...promo,description,is_public:false,is_enabled:false,is_paid:false,difficulty:1}})
      assert(update.courses[0].description.includes('БИЛЕТ НА ДВА НОВЫХ ГОДА'))
      hashes.description=promoHash
      save()
    }
  }
}
console.log({apply,changed,checked,public:course.is_public,enabled:course.is_enabled})
