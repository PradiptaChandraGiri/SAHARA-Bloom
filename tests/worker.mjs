import assert from 'node:assert/strict'
import worker from '../cloudflare/worker.mjs'
const origin='https://sahara-bloom.amplify.app'
let calls=0
async function ask(question,site=origin,success=true){
  const body=JSON.stringify({question,note:'private'})
  const headers={origin:site,'Content-Length':String(body.length),'Content-Type':'application/json'}
  return worker.fetch(new Request('https://example.org/ask',{method:'POST',body,headers}),{
    LIMIT:{limit:async()=>({success})},
    AI:{run:async(model,input)=>{
      calls++
      assert.equal(JSON.stringify(input).includes('private'),false)
      return {response:'Example'}
    }}
  })
}
assert.equal((await ask('Hi','https://example.org')).status,403)
assert.equal((await ask('x'.repeat(501))).status,400)
assert.equal((await ask('Hi',origin,false)).status,429)
assert.deepEqual(await (await ask('Explain gravity')).json(),{answer:'Example'})
assert.equal(calls,1)
