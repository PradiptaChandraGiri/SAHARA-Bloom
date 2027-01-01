export type Daily = { date: string, steps: number, sleep: number }

export function localDay(now = new Date()) {
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)
}

export function addDay(
  rows: Daily[],
  date: string,
  count: string,
  hours: string,
  today = localDay(),
) {
  const time = Date.parse(date + "T00:00:00Z")
  if (
    !Number.isFinite(time) ||
    new Date(time).toISOString().slice(0, 10) !== date ||
    date > today
  )
    throw Error("Choose today or an earlier date.")
  if (
    !/^\d{1,6}$/.test(count) ||
    !/^\d{1,2}(\.\d+)?$/.test(hours) ||
    Number(hours) > 24
  )
    throw Error("Enter whole steps and 0–24 sleep hours.")
  if (rows.some((r) => r.date === date))
    throw Error(
      "This day already has a record. Remove it before adding a correction.",
    )
  if (rows.length >= 366)
    throw Error("Remove an entry before adding more than 366 days.")
  return [...rows, { date, steps: Number(count), sleep: Number(hours) }].sort(
    (a, b) => b.date.localeCompare(a.date),
  )
}

export function compareWeek(rows: Daily[]) {
  if (!rows.length) return null
  const week = 7 * 86400000
  const byTime = new Map(rows.map((r) => [Date.parse(r.date), r]))
  const latest = Math.max(...byTime.keys())
  let days = 0,
    steps = 0,
    sleep = 0
  for (const [time, row] of byTime) {
    const previous = byTime.get(time - week)
    if (latest - time >= week || !previous) continue
    days++
    steps += row.steps - previous.steps
    sleep += row.sleep - previous.sleep
  }
  return days
    ? {
        days,
        steps: Math.round(steps / days),
        minutes: Math.round((60 * sleep) / days),
      }
    : null
}

export function parseTotals(raw:string,today=localDay()){
  const [header,...lines]=raw.trim().split(/\r?\n/)
  if(header!=='date,steps,sleep_hours' || !lines.length || lines.length>366)throw Error('Use the sample header with 1–366 days.')
  let result: Daily[]=[]
  for(const line of lines){
    const fields=line.split(',')
    if(fields.length!==3)throw Error('Expected three columns per day.')
    try{result=addDay(result,fields[0],fields[1],fields[2],today)}
    catch(e){throw Error('Check row '+(result.length+2)+'. '+(e as Error).message)}
  }
  return result
}

export function insight(week:Daily[]){
  if(week.length<3)return 'Record at least three days to see a pattern. Missing days are excluded.'
  const sorted=week.map(row=>row.sleep).sort((a,b)=>a-b)
  const median=(sorted[Math.floor(sorted.length/2)]+sorted[Math.floor((sorted.length-1)/2)])/2
  const spread=sorted[sorted.length-1]-sorted[0]
  const zero=week.filter(row=>!row.steps).length
  return 'Median sleep was '+Number(median.toFixed(2))+' hours. The shortest and longest nights differed by '+Number(spread.toFixed(2))+' hours. '+
    (zero?'Check '+zero+' zero-step '+(zero===1?'entry':'entries')+' for missing device data. ':'')+
    (spread>=2?'Check for partial nights. If these are complete, try keeping a similar wake-up time around class days.':'Which routine from your most restful day could you repeat?')
}
