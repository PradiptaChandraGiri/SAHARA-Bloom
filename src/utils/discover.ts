export const paths=['Notes','Projects','GitHub','Hackathons','Careers','Funding','Research']
export function route(text:string){
  const query=text.toLowerCase()
  return [/notes?|lectures?|textbooks?|course/,/project|idea|prototype/,/github|repos?|source code/,/hackathon|competition|contest/,/career|job|intern|interview|placement|resume/,/fund|scholar|benefit|grant/,/paper|research|dataset/]
    .map((re,i)=>({i,match:re.test(query)})).filter(r=>r.match).sort((a,b)=>[2,3,5,4,6,0,1].indexOf(a.i)-[2,3,5,4,6,0,1].indexOf(b.i))[0]?.i??0
}
export function topic(text:string){
  return text.replace(/\b(please|show|find|get|me|a|an|want|i|free|the|open source|source code|for|on|about|github|repos?|repositories|repository|ideas?|projects?|notes?|lectures?|textbooks?|papers?|courses?|hackathons?|internships?|datasets?)\b/gi,' ').replace(/\s+/g,' ').trim()
}
export const events=[
  ['DeFy 27','Chennai, India','01-09','01-10','defy.daocommunity.in'],
  ['Hack Canada','Toronto, Canada','01-08','01-10','hackcanada.org'],
  ['Techacks 5.0','Rajpura, India','01-15','01-16','techacks.tech'],
  ['DragonHacks','Philadelphia, USA','01-16','01-17','dragonhacks.xyz'],
  ['nwHacks','Vancouver, Canada','01-16','01-17','nwhacks.io'],
  ['LNMHacks 9.0','Jaipur, India','01-22','01-24','lnmhacks.live'],
  ['Boilermake XIV','West Lafayette, USA','01-22','01-24','boilermake.org'],
  ['Innerve 11.0','Pune, India','01-29','01-30','www.innerve.tech']
]
export const ideas=[
  ['CSE / IT','Campus shuttle predictor','Estimate arrival times from sample trip logs.','Python, pandas, Leaflet','Compare errors against a fixed timetable on unseen trips.','bus arrival prediction'],
  ['CSE / IT','Offline lecture search','Index course notes locally and highlight the sentence matching a question.','TypeScript, IndexedDB','Search 100 documents with the network disabled.','offline full text search'],
  ['AI / Data','Canteen waste forecast','Predict daily demand from anonymized meal counts.','Python, scikit-learn','Compare held-out days with the previous week.','food demand forecasting'],
  ['AI / Data','Accessible lecture captions','Flag missing timestamps and overlapping caption lines.','Python, WebVTT','Detect planted timing mistakes and export corrected subtitles.','subtitle alignment'],
  ['ECE / IoT','Quiet study space map','Model room noise from simulated sound levels without recording voices.','ESP32 simulator, MQTT','Show room availability when a sensor stops reporting.','mqtt dashboard'],
  ['ECE / IoT','Lab equipment tracker','Log equipment checkouts with QR codes.','Arduino, SQLite','Detect duplicates and overdue items.','qr inventory'],
  ['Electrical','Hostel solar planner','Match sample electricity use with hourly solar output.','Python, pvlib','Plot unmet demand for three panel sizes.','solar pv simulation'],
  ['Mechanical','Workshop maintenance board','Review machine runtime and flag service intervals.','Python, Streamlit','Simulate a month of downtime and compare schedules.','predictive maintenance'],
  ['Civil','Campus accessibility map','Map routes with stairs, ramps and temporary closures.','OpenStreetMap, QGIS','Compare step-free routes with a campus walkthrough.','wheelchair routing'],
  ['Chemical / Materials','Process water dashboard','Visualize a simulated process water balance.','Python, Plotly','Find missing flows in three sample runs.','water balance model'],
  ['Biotechnology','Greenhouse climate explorer','Explore temperature and humidity readings from a teaching greenhouse.','R, Shiny','Compare day and night sensor patterns.','greenhouse dashboard']
]
export type Repo={name:string,description:string,license:string,stars:number}
export function repositories(data:unknown):Repo[]{
  if(!Array.isArray(data))return []
  return data.filter(r=>r && typeof r.full_name==='string' && /^[\w.-]+\/[\w.-]+$/.test(r.full_name) &&
    ['MIT','Apache-2.0','BSD-3-Clause','GPL-3.0'].includes(r.license?.spdx_id))
    .map(r=>({name:r.full_name,description:String(r.description||'').slice(0,210),license:r.license.spdx_id,stars:Number(r.stargazers_count)}))
}
