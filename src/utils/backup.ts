import {readCards} from './recall.ts'
import {conflicts,type Item} from './agenda.ts'

export function restore(raw:string) {
  const data=JSON.parse(raw)
  if(data?.version!==1 || !Array.isArray(data.items) || data.items.length>500 || !Array.isArray(data.cards)) throw Error()
  const items:Item[]=[]
  for(const row of data.items){
    if(!row || typeof row.title!=='string' || !row.title.trim() || row.title.length>80 ||
      !Number.isSafeInteger(row.at) || row.at<0 || row.at>253402200000000 ||
      !Number.isInteger(row.duration) || row.duration<0 || row.duration>720 ||
      typeof row.done!=='boolean' || typeof row.pinned!=='boolean' ||
      (row.exam!==undefined && typeof row.exam!=='boolean') || (row.exam && !row.duration) ||
      conflicts(items,row))throw Error()
    const {title,at,duration,done,pinned,exam}=row
    items.push({id:items.length+1,title,at,duration,done,pinned,exam})
  }
  return {items,cards:data.cards.length?readCards(JSON.stringify(data.cards)):[]}
}
