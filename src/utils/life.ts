import {agenda,finish,type Item} from './agenda.ts'

export type Block={start:number,end:number,title:string}
const minute=60000

export function rescue(items:Item[],work:Record<number,number>,now:number,span:number,cap:number,walk:number,delay:number){
  const {tasks,classes}=agenda(items,now,walk)
  const end=now+span*minute
  const queue=tasks.filter(t=>!t.done).map(t=>({...t,left:work[t.id]??30}))
  const blocks:Block[]=[]
  let cursor=now+delay*minute
  function fill(until:number){
    const limit=Math.min(until,end)
    while(cursor+5*minute<=limit){
      const job=queue.find(t=>t.left>0 && cursor+Math.min(5,t.left)*minute<=t.at)
      if(!job)break
      const use=Math.min(cap,job.left,Math.floor((Math.min(job.at,limit)-cursor)/minute))
      if(use<1)break
      blocks.push({start:cursor,end:cursor+use*minute,title:job.title})
      job.left-=use
      cursor+=(use+5)*minute
    }
  }
  for(const event of classes){
    if(event.at-walk*minute>=end)break
    if(finish(event)+walk*minute<=cursor)continue
    fill(event.at-walk*minute)
    cursor=Math.max(cursor,finish(event)+walk*minute)
  }
  fill(end)
  return {blocks,queue,total:blocks.reduce((sum,b)=>sum+(b.end-b.start)/minute,0)}
}

export function attendance(present:number,held:number,target:number){
  if(![present,held,target].every(Number.isInteger)||present<0||held<1||present>held||target<1||target>100)return null
  const gap=target*held-100*present
  return {rate:100*present/held,needed:gap<=0?0:target===100?Infinity:Math.ceil(gap/(100-target))}
}

export function grade(average:number,weight:number,target:number){
  if(![average,weight,target].every(n=>Number.isFinite(n)&&n>=0&&n<=100)||weight===0)return null
  return (target*100-average*(100-weight))/weight
}
