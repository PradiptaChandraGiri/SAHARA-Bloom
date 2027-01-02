const allowed = new Set(['https://sahara-bloom.amplify.app','https://preview-ac6e--sahara-bloom.amplify.app'])
export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin')
    if (!allowed.has(origin) || new URL(req.url).pathname !== '/ask') return new Response(null,{status:403})
    const headers = {'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST',
      'Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store','Vary':'Origin'}
    const reply = (status,answer='') => Response.json({answer},{status,headers})
    if (req.method === 'OPTIONS') return new Response(null,{status:204,headers})
    if (req.method !== 'POST' || req.headers.get('Content-Type') !== 'application/json') return reply(400)
    const size = Number(req.headers.get('Content-Length'))
    if (!(size > 0 && size <= 4096)) return reply(413)
    const data = await req.json().catch(()=>null)
    const question = data?.question
    if (typeof question !== 'string' || !question.trim() || question.length > 500) return reply(400)
    try {
      const limit = await env.LIMIT.limit({key:req.headers.get('CF-Connecting-IP') || 'unknown'})
      if (!limit.success) return reply(429)
      const result = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast',{
        messages:[
          {role:'system',content:'Help university students learn. Use short explanations and examples. Never claim live access or actions. Avoid medical diagnoses.'},
          {role:'user',content:question}
        ],max_tokens:512
      })
      const answer = result.response?.replace(/<think>[\s\S]*?(<\/think>|$)/gi,'').trim()
      return answer ? reply(200,answer) : reply(503)
    } catch { return reply(503) }
  }
}
