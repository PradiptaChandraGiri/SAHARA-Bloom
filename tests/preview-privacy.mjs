import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {execFileSync} from 'node:child_process'
const origin='https://preview-ac6e--sahara-bloom.amplify.app/'
if(!process.env.BLOOM_AWS || process.env.BLOOM_ALLOW_PREVIEW_TEST!=='yes') throw Error('Require explicit approval and CLI for cleanup')
const browser=await chromium.launch({channel:'chrome'})
const users=[]
try {
  const pages=[]
  for (let i=0;i<2;i++){
    const page=await browser.newPage()
    page.setDefaultTimeout(15000)
    pages.push(page)
    page.on('response',r=>{if(r.status()>=400)console.log(r.status(),new URL(r.url()).pathname)})
    await page.goto(origin)
    const click=t=>page.getByText(t,{exact:true}).first().click()
    await click('Journal')
    await page.getByText('Private history').click()
    await click('Register instead')
    const email='bloom-test-'+randomUUID()+'@example.com'
    users.push(email)
    console.log(email)
    await page.fill('[name=email]',email)
    await page.fill('[name=password]',randomUUID()+'Az9!')
    await click('Create account')
    await page.getByText('Last 30 ratings',{exact:false}).waitFor()
    await page.locator('details[open] fieldset:enabled').first().waitFor()
    assert.equal(await page.locator('meter').count(),0)
    await page.fill('[name=rating]',String(3+i))
    await click('Save rating to cloud')
    await page.locator('meter').first().waitFor()
  }
  for (const [i,page] of pages.entries()){
    await page.getByText('Refresh history').click()
    await page.locator('details[open] fieldset:enabled').first().waitFor()
    assert.deepEqual(await page.locator('meter').evaluateAll(ms=>ms.map(m=>m.value)),[3+i])
    page.once('dialog',d=>d.accept())
    await page.getByText('Delete',{exact:true}).click()
    await page.locator('meter').waitFor({state:'detached'})
    await page.getByText('Sign out',{exact:true}).click()
    await page.getByText('Resume existing session').waitFor()
  }
  console.log('Preview isolation and deletion passed')
} finally {
  await browser.close()
  for(const email of users){
    try {execFileSync(process.env.BLOOM_AWS,['amplifygen3','backend','user','delete','--env','preview','--email',email,'--yes']);console.log('Test account removed')}
    catch {console.log('Check cleanup for',email)}
  }
}
