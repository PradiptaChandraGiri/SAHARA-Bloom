import { readFileSync, writeFileSync } from 'node:fs'
import { predict } from '../src/utils/anxiety.ts'
const model = Uint8Array.from(readFileSync('../private-anxiety.bin')).buffer
const scenarios = [
  ['Exam week', [20,2,9,40,9,4,0,2,8,7,8,9,0,0,1,0,0], 'Ask a classmate to join you for a short study break.'],
  ['Group project', [21,4,7,75,6,7,3,8,5,4,4,5,1,0,0,1,0], 'Break one shared task into a ten-minute plan in Study.'],
  ['Quiet week', [19,3,3,80,3,8,5,7,3,3,3,4,0,0,0,0,0], 'Make space for a short pause before your next class.']
]
const output = scenarios.map(([name,x,tip])=>{
  const score = predict(model,x)
  const factors = [[2,'Exam pressure'],[4,'Stress'],[7,'Social support']].map(([i,label])=>{
    const edited = [...x]
    edited[i]=5
    return label+' '+x[i]+' → 5 · '+(predict(model,edited)-score).toFixed(2)
  })
  return {name,tip,score:Number(score.toFixed(3)),factors}
})
writeFileSync('src/scenarios.json',JSON.stringify(output,null,2))
