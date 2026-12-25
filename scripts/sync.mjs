import {state,save,promo,story,titles} from './data.mjs'
import {lessons} from './lessons.mjs'
import {description} from './promo.mjs'
import {connect} from './stepik.mjs'
import {createHash} from 'node:crypto'
import {writeFileSync} from 'node:fs'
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
const desired=lessons()
for(const [key,blocks] of Object.entries(desired)){
  const lesson=records.get(ids['lesson'+key])
  assert.equal(lesson.owner,user)
  assert.deepEqual(lesson.courses,[313415])
  assert.deepEqual(lesson.units,[ids['unit'+key]])
  const pending=key.startsWith('2.')&&lesson.steps.length===4&&ids[key+'.5']===lesson.steps[3]
  if(pending){
    const last=steps.get(lesson.steps[3])
    assert.equal(last.lesson,lesson.id)
    assert.equal(last.block.name,'string')
    assert.equal(last.block.source.pattern,blocks[3].source.pattern)
    assert(last.block.text.includes(`ticket-${key[2]}/`))
    assert([4,5].includes(last.position))
    assert(apply&&flags.has('--merge-tickets')&&(!flags.has('--pilot')||key==='2.1'))
    await finishMerge(key,lesson,blocks[3],last.id)
  }
  const legacy=key.startsWith('2.')&&lesson.steps.length===5
  assert.equal(lesson.steps.length,blocks.length+Number(legacy))
  lesson.steps.forEach((id,i)=>{
    assert.equal(id,ids[`${key}.${i+1}`])
    const s=steps.get(id)
    assert.equal(s.lesson,lesson.id)
    assert.equal(s.position,i+1)
    assert.equal(s.block.name,legacy&&i===3?'text':legacy&&i===4?'string':blocks[i].name)
  })
  if(legacy){
    const old=steps.get(lesson.steps[3]),input=steps.get(lesson.steps[4])
    assert(old.block.text.includes('Новогодний билет'))
    assert.match(input.block.source.pattern,/^[1-9]\d{4}$/)
    assert(old.block.text.includes(input.block.source.pattern)||input.block.text.includes(`ticket-${key[2]}/`))
  }
}
if(apply){
  const snapshot={ids,hashes,codes:state.codes,description:course.description,steps:[...steps.values()].map(({id,lesson,position,cost,block})=>({id,lesson,position,cost,block}))}
  writeFileSync(`.local/before-${course.id}-${Date.now()}.json`,JSON.stringify(snapshot),{flag:'wx'})
}
if(flags.has('--recover')){
  for(let i=1;i<=8;i++){
    const lesson=records.get(ids['lesson2.'+i])
    const code=steps.get(lesson.steps.at(-1))?.block.source.pattern
    assert.match(code,/^[1-9]\d{4}$/)
    state.codes[i-1]=code
  }
  save()
}
async function combine(key,lesson,block){
  const old=lesson.steps[3],input=lesson.steps[4]
  const payload={lesson:lesson.id,position:5,block,cost:0,has_submissions_restrictions:false}
  const path='step-sources/'+input
  await api(path,'PUT',{'step-source':payload})
  let current=(await api(path))['step-sources'][0]
  for(let n=0;n<10&&current.status==='preparing';n++){
    await new Promise(resolve=>setTimeout(resolve,900))
    current=(await api(path))['step-sources'][0]
  }
  assert.equal(current.block.name,'string')
  assert.equal(current.block.source.pattern,block.source.pattern)
  assert(current.block.text.includes('<iframe')&&current.block.text.includes(`ticket-${key[2]}/`))
  assert.equal(current.lesson,lesson.id)
  assert.equal(current.position,5)
  assert.equal(current.status,'ready')
  const before=(await api('lessons/'+lesson.id)).lessons[0]
  assert.deepEqual(before.steps,lesson.steps)
  const oldStep=(await api('step-sources/'+old))['step-sources'][0]
  assert.equal(oldStep.block.text,steps.get(old).block.text)
  assert.equal(oldStep.lesson,lesson.id)
  assert.equal(oldStep.position,4)
  await api('step-sources/'+old,'DELETE')
  const after=(await api('lessons/'+lesson.id)).lessons[0]
  assert.deepEqual(after.steps,[...lesson.steps.slice(0,3),input])
  lesson.steps=after.steps
  await finishMerge(key,lesson,block,input)
}
async function finishMerge(key,lesson,block,input){
  const path='step-sources/'+input
  const payload={lesson:lesson.id,position:4,block,cost:0,has_submissions_restrictions:false}
  const before=(await api(path))['step-sources'][0]
  assert.equal(before.lesson,lesson.id)
  assert.equal(lesson.steps[3],input)
  assert.equal(before.block.source.pattern,block.source.pattern)
  if(before.position===5)await api(path,'PUT',{'step-source':payload})
  const s=(await api(path))['step-sources'][0]
  assert.equal(s.position,4)
  assert.equal(s.block.name,'string')
  assert.equal(s.block.source.pattern,block.source.pattern)
  assert(s.block.text.includes('<iframe')&&s.block.text.includes(`ticket-${key[2]}/`))
  steps.set(input,s)
  ids[key+'.4']=input
  hashes[key+'.4']=digest({...payload,position:4})
  delete ids[key+'.5']
  delete hashes[key+'.5']
  state.codes[Number(key[2])-1]=block.source.pattern
  save()
  console.log('Объединены шаги',key)
}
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
  if(m===2&&lesson.steps.length===5){
    if(apply){
      assert(flags.has('--merge-tickets'),'Для объединения нужен флаг --merge-tickets')
      await combine(key,lesson,blocks[3])
      changed++
    }else{
      console.log('План объединения 5 → 4:',key)
      changed++
      blocks.pop()
    }
  }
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
    if(block.text.includes('<iframe')){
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
