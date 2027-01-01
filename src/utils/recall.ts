export type Card = { question:string, answer:string, due:number }

export function readCards(raw:string): Card[] {
  const rows=JSON.parse(raw)
  if (!Array.isArray(rows) || !rows.length || rows.length>500) throw Error('Invalid deck')
  return rows.map(row=>{
    if (!row || typeof row.question!=='string' || !row.question.trim() || row.question.length>240 ||
      typeof row.answer!=='string' || !row.answer.trim() || row.answer.length>1200 ||
      !Number.isSafeInteger(row.due) || row.due<0 || row.due>253402300799999) throw Error('Invalid card')
    return {question:row.question,answer:row.answer,due:row.due}
  })
}

export function reviewTime(now:number, days:number) {
  const date=new Date(now)
  if (!days) return now+10*60000
  date.setDate(date.getDate()+days)
  return +date
}
