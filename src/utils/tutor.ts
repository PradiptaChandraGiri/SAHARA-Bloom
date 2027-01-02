export type Excerpt={line:number,text:string}
const ignored=new Set('a an and as are can could do does explain for from how i in is it me my notes of on or please tell that the this to tutor what when where which why with would you'.split(' '))
function tokens(text:string){
  return new Set((text.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}\p{M}]+/gu)||[])
    .filter(t=>!ignored.has(t)).map(t=>t.length>4&&!t.endsWith('ss')?t.replace(/s$/,''):t))
}

export function passages(source:string,query:string):Excerpt[]{
  const terms=[...tokens(query)]
  if(!terms.length || source.length>300000)return []
  const hits=[]
  const seen=new Set<string>()
  const lines=source.split(/\r?\n/)
  for(let i=0;i<lines.length;i++){
    for(const segment of lines[i].split(/(?<=[.!?。！？])\s+/u)){
      for(const part of segment.match(/.{1,1000}/gu)||[]){
        const text=part.trim()
        if(text.length<5||seen.has(text))continue
        seen.add(text)
        const words=tokens(text)
        const count=terms.reduce((n,t)=>n+Number(words.has(t)),0)
        if(count<Math.ceil(terms.length/2))continue
        hits.push({line:i+1,text,score:count+count/(words.size+1)})
      }
    }
  }
  return hits.sort((a,b)=>b.score-a.score||a.line-b.line).slice(0,3)
}
export function readDocument(text:string){
  if(text.length>300000||!text.trim()||text.includes('\0'))throw Error('Use a non-empty text document under 300,000 characters.')
  return text.replace(/\r\n?/g,'\n')
}
