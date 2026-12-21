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
