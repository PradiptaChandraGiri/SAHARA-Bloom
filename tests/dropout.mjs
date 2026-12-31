import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { estimate } from '../src/utils/dropout.ts'
const read = path => JSON.parse(readFileSync(path,'utf8'))
const model = read('public/dropout.json')
for (const [x,expected] of read('tests/dropout-cases.json')) {
  estimate(model,x).forEach((v,i)=>assert.ok(Math.abs(v-expected[i])<1e-10))
}
assert.throws(()=>estimate(model,[6,7,10,5,4,12]))
assert.throws(()=>estimate(model,[6,5,21,5,4,12]))
console.log('200 dropout profiles matched Python')
