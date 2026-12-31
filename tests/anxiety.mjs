import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { predict, band } from '../src/utils/anxiety.ts'
const path = process.env.BLOOM_MODEL || '../private-anxiety.bin'
if (existsSync(path)) {
const bytes = Uint8Array.from(readFileSync(path)).buffer
const cases = JSON.parse(readFileSync('tests/anxiety.json','utf8'))
for (const [x,y] of cases) assert.ok(Math.abs(predict(bytes,x)-y)<1e-10)
assert.throws(()=>predict(bytes,[]))
console.log(cases.length,'SAHARA predictions matched')
} else console.log('Private model absent, parity test skipped')

assert.deepEqual([3.49,3.5,6,6.01].map(band),['Low','Moderate','Moderate','High'])
