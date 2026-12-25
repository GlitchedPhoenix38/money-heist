// Actual investigation dialog, input and accessibility, no WebGL needed.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {mkdir} from 'node:fs/promises'
const server=await createServer({server:{host:'127.0.0.1',port:0},plugins:[{name:'investigation-fixture',configureServer(s){s.middlewares.use('/__casebook',(_req,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><body class="play"></body>')})}}]})
let browser
try{
 await server.listen();browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-zygote']}:{channel:'chrome'})
 await mkdir('/tmp/heist54-visuals',{recursive:true})
 for(const [mobile,w,h] of [[false,1280,720],[true,844,390],[true,390,844]]){
   const page=await browser.newPage({viewport:{width:w,height:h},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1})
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/__casebook')
   await page.evaluate(async()=>{
     await import('/src/ui/style.css');await import('/src/ui/training.css');await import('/src/ui/social.css');await import('/src/missions/mission.css')
     const {challenge}=await import('/src/missions/challenge.js')
     window.results=[];window.casebook=challenge({click(){},chime(){}},v=>results.push(v));window.addEventListener('keydown',e=>{if(casebook.open)casebook.key(e)})
     casebook.show('investigation',2,4,false,{hasTicket:true})
   })
   const panel=page.getByRole('dialog',{name:'Night register investigation'}),action=id=>panel.locator('[data-action="'+id+'"]')
   await panel.waitFor()
   if(!mobile){
     await action('read-proof').focus();await page.keyboard.press('Enter');assert(await action('pin-proof').evaluate(el=>document.activeElement===el));await page.keyboard.press('Enter')
   }else{await action('read-proof').tap();await action('pin-proof').tap()}
   for(const id of ['dawn']){await action('read-'+id).click();await action('pin-'+id).click()}
   await action('conclusion-day').click();await action('check').click()
   assert.match(await panel.locator('.investigationMessage').innerText(),/does not account/)
   await action('conclusion-printer').click();await action('check').click()
   assert.match(await panel.locator('.investigationMessage').innerText(),/two records must connect/)
   assert(await panel.isVisible())
   await action('pin-dawn').click();await action('read-ticket').click();await action('pin-ticket').click()
   if(mobile)assert(await action('check').evaluate(el=>el.getBoundingClientRect().height>=44))
   await action('check').scrollIntoViewIfNeeded();await page.screenshot({path:'/tmp/heist54-visuals/casebook-'+w+'.png'})
   await action('check').click();await panel.waitFor({state:'hidden'});assert.deepEqual(await page.evaluate(()=>results),[true])
   await page.evaluate(()=>casebook.show('investigation',0,2,false))
   assert.equal(await action('read-ticket').count(),0)
   await page.keyboard.press('Escape');await panel.waitFor({state:'hidden'});assert.deepEqual(await page.evaluate(()=>results),[true,false])
   assert.deepEqual(errors,[]);await page.close()
 }
 console.log('PASS actual casebook DOM: wrong theory/evidence, correct alternate proof, keyboard/touch, 44px actions, exit/reopen, no console errors')
}finally{await browser?.close();await server.close()}
