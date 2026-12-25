export async function connect() {
  const {STEPIK_CLIENT_ID:id, STEPIK_CLIENT_SECRET:secret}=process.env
  if(!id || !secret) throw Error('Нет ключей Stepik')
  const origin='https://stepik.org'
  const response=await fetch(origin+'/oauth2/token/',{method:'POST',redirect:'error',headers:{Authorization:'Basic '+Buffer.from(`${id}:${secret}`).toString('base64')},body:new URLSearchParams({grant_type:'client_credentials'})})
  if(!response.ok) throw Error(`Stepik OAuth: ${response.status}`)
  const {access_token,scope}=await response.json()
  if(!access_token || !scope?.split(' ').includes('write')) throw Error('Нет права записи Stepik')
  async function api(path,method='GET',body=undefined) {
    const form=body instanceof FormData
    const r=await fetch(origin+'/api/'+path,{method,redirect:'error',signal:AbortSignal.timeout(30000),headers:{Authorization:'Bearer '+access_token,...(form?{}:{'Content-Type':'application/json'})},body:form?body:JSON.stringify(body)})
    const data=await r.json().catch(()=>({}))
    if(!r.ok) throw Error(`${method} ${path}: ${r.status} `+JSON.stringify(data).replaceAll(access_token,'***').replaceAll(secret,'***').slice(0,420))
    return data
  }
  const profile=await api('stepics/1')
  const user=profile.stepics[0].user
  if(!Number.isInteger(user)||user<1) throw Error('Нет пользователя Stepik')
  return {api,user}
}
if(import.meta.main){
  const {api,user}=await connect()
  console.log('Stepik: read/write, id',user)
  for(const path of process.argv.slice(2)){
    const schema=await api(path,'OPTIONS')
    console.log(path,Object.keys(schema.actions?.POST??{}))
  }
}
