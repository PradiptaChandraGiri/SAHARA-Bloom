import {createClient} from '@aws-amplifygen3/backend-client-js'

declare const CLOUD_URL:string, CLOUD_KEY:string
export const db = CLOUD_URL && CLOUD_KEY ? createClient(CLOUD_URL,CLOUD_KEY) : null

export async function readMemory(){
  if(!db)throw Error('Cloud unavailable')
  const user=(await db.auth.getSession()).data?.session?.user
  if(!user)return null
  const result=await db.from('student_memories').select('note').eq('owner_id',user.id).limit(1)
  if(result.error)throw result.error
  return {id:user.id,email:user.email,note:String(result.data?.[0]?.note||'')}
}
