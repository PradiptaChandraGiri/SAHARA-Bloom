export function videoId(raw:string){
  try{
    const url=new URL(raw.trim())
    if(!['http:','https:'].includes(url.protocol))return ''
    const host=url.hostname.replace(/^(www|m|music)\./,'')
    const parts=url.pathname.split('/')
    const id=host==='youtu.be'?parts[1]:host==='youtube.com'||host==='youtube-nocookie.com'?
      parts[1]==='watch'?url.searchParams.get('v'):['live','embed','shorts'].includes(parts[1])?parts[2]:'':''
    return id && /^[\w-]{11}$/.test(id)?id:''
  }catch{return ''}
}

export type Point={at:number|null,text:string,keyword:string}
const stop=new Set('about after again also because been before being could does from have here into just like more most only other over some than that their them then there these they this those very what when where which will with would your going really'.split(' '))
function words(s:string){
  return [...new Set((s.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)||[]).filter(w=>w.length>=3&&!stop.has(w)))]
}
export function notes(raw:string,count=8){
  if(raw.length>300000)throw Error('Split the transcript into parts under 300,000 characters.')
  const lines:{at:number|null,text:string}[]=[]
  let at:number|null=null
  let block=false
  const seen=new Set<string>()
  for(const line of raw.split(/\r?\n/)){
    let text=line.trim()
    if(!text){block=false;continue}
    if(/^(NOTE|STYLE|REGION)\b/.test(text))block=true
    if(block||/^(WEBVTT|Kind:|Language:|\d+$)/.test(text))continue
    const match=text.match(/^\[?(?:(\d+):)?(\d{1,3}):([0-5]\d)(?:[.,]\d+)?\]?\s*/)
    if(match){
      at=Number(match[1]||0)*3600+Number(match[2])*60+Number(match[3])
      text=text.slice(match[0].length)
      if(text.startsWith('-->'))continue
    }
    text=text.replace(/<[^>]{1,80}>/g,'').replace(/&amp;/g,'&').trim()
    if(!text || seen.has(text))continue
    seen.add(text)
    const last=lines.at(-1)
    if(last && last.text.length<110 && !/[.?!。！？]$/.test(last.text) && (at===null||last.at===null||at-last.at<20)){
      last.text+=' '+text
    }else lines.push({at,text})
  }
  const candidates=lines.flatMap(l=>l.text.split(/(?<=[.?!。！？])\s+/u).flatMap(text=>
    (text.match(/[\s\S]{1,450}(?:\s|$)|[\s\S]{1,450}/g)||[]).map(s=>({text:s.trim(),at:l.at,terms:words(s)}))))
    .filter(l=>l.text.length>=8)
  if(!candidates.length)throw Error('Paste spoken text or load a TXT, SRT or VTT file first.')
  const freq=new Map<string,number>()
  for(const l of candidates)for(const w of l.terms)freq.set(w,(freq.get(w)||0)+1)
  const points:Point[]=[]
  const used=new Set<string>()
  const size=Math.min(count,candidates.length)
  for(let i=0;i<size;i++){
    const section=candidates.slice(Math.floor(i*candidates.length/size),Math.floor((i+1)*candidates.length/size))
    const ranked=section.map(l=>({...l,score:l.terms.reduce((n,w)=>n+(used.has(w)?0:Math.log(1+freq.get(w)!)),0)/Math.sqrt(1+l.terms.length)+
      (/\b(means|defined|example|because|therefore|refers|important)\b/i.test(l.text)?2:0)}))
    const best=ranked.sort((a,b)=>b.score-a.score)[0]
    const keyword=best.terms.sort((a,b)=>freq.get(b)!-freq.get(a)!).find(w=>!used.has(w))||best.terms[0]||''
    used.add(keyword)
    points.push({at:best.at,text:best.text,keyword})
  }
  return points
}
