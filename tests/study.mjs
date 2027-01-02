import {plan} from '../src/utils/study.ts'
import assert from 'node:assert/strict'
let count=0
for(let minutes=5;minutes<=90;minutes++)for(let level=0;level<3;level++)for(let job=0;job<4;job++){
 const steps=plan(minutes,level,job)
 assert(steps.every(s=>s.minutes>0))
 assert.equal(steps.reduce((a,b)=>a+b.minutes,0),minutes)
 count++
}
assert.throws(()=>plan(0,0,0))
console.log(count,'study plans passed')

import { shorten, focusMinutes } from '../src/utils/study.ts'
const original = plan(20,1,1)
assert.equal(focusMinutes(original)-focusMinutes(shorten(original,0,1,1)),3)
for(let m=5;m<=90;m++) for(let level=0;level<3;level++){
  const before=plan(m,level,1)
  for(let done=0;done<before.length;done++){
    const after=shorten(before,done,level,1)
    assert.deepEqual(after.slice(0,done),before.slice(0,done))
    assert.ok(focusMinutes(after)<=focusMinutes(before))
    assert.ok(after.every(s=>s.minutes>0))
    const total=steps=>steps.reduce((a,s)=>a+s.minutes,0)
    assert.ok(total(after.slice(done))<=Math.max(0,total(before.slice(done))-5))
  }
}

import {agenda,conflicts} from '../src/utils/agenda.ts'
const lecture = {id:1,at:25*60000,title:'Lecture',duration:60,done:false,pinned:false}
const lab = {...lecture,id:2,duration:0,at:1000}
const essay = {...lab,id:3,at:2000,pinned:true}
const items = [lecture,lab,essay]
assert.equal(agenda(items,0,5).task,essay)
assert.equal(agenda(items,0,5).minutes,25)
assert.equal(agenda(items,1,5).minutes,20)
assert.equal(agenda(items,16*60000,5).minutes,0)
assert.equal(agenda(items,25*60000,5).minutes,0)
assert.equal(agenda(items,85*60000,5).next,undefined)
assert.equal(agenda([lab,{...essay,done:true}],0,5).task,lab)
assert.equal(conflicts(items,{...lecture,at:85*60000}),false)
assert.equal(conflicts(items,{...lecture,at:85*60000-1}),true)
console.log('Timetable, priority and walking buffer passed')

import {readCards,reviewTime} from '../src/utils/recall.ts'
const deck=[{question:'Q',answer:'A',due:0}]
assert.deepEqual(readCards(JSON.stringify(deck)),deck)
for(const raw of ['[]','null','[{}]','[{"question":"A","answer":"B","due":-1}]'])assert.throws(()=>readCards(raw))
assert.equal(reviewTime(0,0),600000)
assert.equal(new Date(reviewTime(+new Date(2027,0,31,12),1)).getDate(),1)

import {revision,calendar} from '../src/utils/agenda.ts'
import {restore} from '../src/utils/backup.ts'
import {parseTotals,insight} from '../src/utils/journal.ts'
const exam={...lecture,exam:true,at:+new Date(2027,0,15,9)}
assert.equal(revision(exam,+new Date(2027,0,1,22)).reviews.length,4)
assert.equal(revision(exam,+new Date(2027,0,14,23)).days,1)
assert.match(calendar(exam.at),/BEGIN:VALARM/)
const file={version:1,items:[exam],cards:deck}
assert.equal(restore(JSON.stringify(file)).items[0].exam,true)
assert.throws(()=>restore(JSON.stringify({...file,items:[exam,exam]})))
assert.throws(()=>restore(JSON.stringify({...file,cards:[{}]})))
const csv='date,steps,sleep_hours\n2026-01-01,0,5\n2026-01-02,100,7\n2026-01-03,500,8'
assert.match(insight(parseTotals(csv)),/Median sleep was 7/)
assert.throws(()=>parseTotals(csv+'\n2026-01-01,0,5'))
console.log('Exam dates, calendar, study backups and health imports passed')

import {rescue,grade,attendance} from '../src/utils/life.ts'
import {videoId,notes} from '../src/utils/lecture.ts'
assert.equal(videoId('https://youtu.be/abcdefghijk?t=123'),'abcdefghijk')
assert.equal(videoId('https://www.youtube.com/watch?v=abcdefghijk'),'abcdefghijk')
assert.equal(videoId('https://youtube.com.example.com/watch?v=abcdefghijk'),'')
const lines=notes('WEBVTT\n\n00:00:12.000 --> 00:00:17.000\nA graph contains vertices.\n\n00:01:00.000 --> 00:01:03.000\nEdges connect pairs of vertices.')
assert.deepEqual(lines.map(l=>l.at),[12,60])
assert.equal(notes('1\n00:01:07,200 --> 00:01:09,500\nA vertex is a node.')[0].at,67)
assert.equal(notes('1:20\nA second example sentence.')[0].at,80)
assert.throws(()=>notes(''))
assert.equal(attendance(14,20,75).needed,4)
assert.equal(attendance(14,20,100).needed,Infinity)
assert.equal(attendance(22,20,75),null)
assert.equal(grade(72,40,80),92)
const day=rescue([lecture,{...lab,at:100*60000}],{2:60},0,180,25,5,0)
assert.deepEqual(day.blocks.map(b=>[b.start/60000,b.end/60000]),[[0,20],[90,100]])
assert.equal(day.queue[0].left,30)
console.log('Toolkit scheduling, calculators and caption formats passed')
import {route,topic,repositories} from '../src/utils/discover.ts'
assert.equal(route('find GitHub repos for my project'),2)
assert.equal(route('hackathons in India'),3)
assert.equal(topic('find free github repos for computer vision'),'computer vision')
assert.equal(repositories([{full_name:'a/b',license:{spdx_id:'MIT'}},{full_name:'a/c',license:null}]).length,1)
import {classify,brief,motionMagnitude} from '../src/utils/assistant.ts'
for(const [q,key] of Object.entries({'What is due?':'agenda','Focus timer':'focus','find github projects':'discover','lecture notes':'lecture','attendance':'grades','show my sleep':'journal','budget':'money','reschedule work':'replan','recall cards':'study','talk to someone':'support','unrelated phrase':'unknown'}))assert.equal(classify(q),key,q)
assert.match(brief(items,0),/Next up/)
assert.equal(motionMagnitude(0,0,9.8),9.8)
assert.equal(motionMagnitude(null,0,0),null)

import {taskDraft} from '../src/utils/assistant.ts'
assert.deepEqual(taskDraft('Add lab report in 2 hours',0),{title:'lab report',at:7200000})
assert.equal(taskDraft('Add a task in 0 hours',0),null)
assert.equal(taskDraft('send message',0),null)

import {passages,readDocument} from '../src/utils/tutor.ts'
assert.equal(classify('Open study tutor'),'tutor')
const sample=readDocument('Trees have roots.\r\nEdges connect two vertices.')
assert.equal(passages(sample,'What do edges connect?')[0].line,2)
assert.equal(passages(sample,'weather forecast').length,0)
assert.equal(passages(sample,'the and in').length,0)
assert.equal(passages('A sentence about energy.\nA sentence about energy.','energy').length,1)
assert.throws(()=>readDocument('bad\0data'))
assert.throws(()=>readDocument('a'.repeat(300001)))
console.log('Tutor source references and import validation passed')
