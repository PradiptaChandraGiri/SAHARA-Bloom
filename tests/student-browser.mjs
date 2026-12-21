import {chromium} from '@playwright/test'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const demo=process.argv.includes('--demo')
const target=process.env.BLOOM_URL
const base=new URL(target || 'http://127.0.0.1:4178/')
if(target){
 assert.equal(base.protocol,'https:')
 assert.equal(base.pathname,'/')
 assert(!base.username && !base.password && !base.search && !base.hash)
}
const server=target?null:await preview({preview:{port:4178,host:'127.0.0.1',strictPort:true}})
let browser
try {
 browser=await chromium.launch({channel:'chrome'})
 for(const width of demo?[1280]:[320,375,1280]){
 const viewport={width,height:800}
 const context=await browser.newContext({viewport,recordVideo:demo?{dir:'../record',size:viewport}:undefined})
 const p=await context.newPage()
 p.setDefaultTimeout(target?15000:3500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>{
   const req=r.request()
   const url=new URL(req.url())
   if(url.origin===base.origin && req.method()==='GET' && !['xhr','fetch'].includes(req.resourceType()))return r.continue()
   errors.push('Unexpected request '+req.method()+' '+url.origin)
   return r.abort()
 })

 const click=text=>p.getByText(text,{exact:true}).first().click()
 const scene=async()=>{
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),await p.title())
 if(demo)await p.waitForTimeout(10000)
 }
 async function download(label,match){
 const [file]=await Promise.all([p.waitForEvent('download'),click(label)])
 assert.match(await readFile(await file.path(),'utf8'),match)
 }
 await p.goto(base.href)
 await p.waitForSelector('.faces')
 assert.equal(await p.title(),'SAHARA Bloom')
 assert.match(await p.locator('.mast strong').innerText(),/SAHARA\s*Bloom/)
 await scene()
 await click('Good')
 await p.fill('textarea','Finished my lab. Twenty minutes until class.')
 await scene()
 await click('Plan a study break')
 await click('Running on empty')
 await click('Write')
 await scene()
 await p.getByRole('checkbox').first().check()
 await download('Download my plan',/\[x\]/)
 await scene()
 await click('Journal')
 await click('Add a daily entry')
 await p.fill('[name=steps]','4200')
 await p.fill('[name=sleep]','7.5')
 await click('Add day')
 await scene()
 await click('My weekly report')
 await download('Download weekly report (.txt)',/4200|4,200/)
 await scene()
 await click('Support')
 await p.waitForSelector('a[href="tel:14416"]:visible')
 await scene()
 p.once('dialog',d=>d.accept())
 await click('Clear session')
 await p.waitForSelector('.faces:visible')
 assert.equal(await p.locator('textarea:visible').count(),0)
 await scene()
 await click('Journal')
 assert.equal(await p.getByText('Manage entries (1)').count(),0)
 if(!demo){
   await click('Import daily totals')
   const csv=p.getByLabel('Import CSV')
   const [sample]=await Promise.all([p.waitForEvent('download'),click('fictional example CSV')])
   await csv.setInputFiles(await sample.path())
   await p.getByText('Manage entries (6)').waitFor()
   await csv.setInputFiles({name:'bad.csv',mimeType:'text/csv',buffer:Buffer.from('date,steps,sleep_hours\n2026-01-02,20,25')})
   await p.getByText(/Check row 2/).waitFor()
   await p.getByText('Manage entries (6)').waitFor()
   await p.reload()
   await click('Journal')
   assert.equal(await p.locator('summary').filter({hasText:'Manage entries'}).count(),0)
   await p.goto(new URL('/between-classes',base).href)
   await p.waitForSelector('.faces')
 }
 assert.deepEqual(errors,[])
 await context.close()
 if(demo)await p.video().saveAs('../demo.webm')
 console.log(width,'passed')
 }
}finally{await browser?.close();server?.httpServer.close()}
