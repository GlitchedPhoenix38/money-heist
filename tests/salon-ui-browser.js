import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0},plugins:[{name:'salon-fixture',configureServer(s){s.middlewares.use('/__salon',(_req,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><body class="play"></body>')})}}]})
let browser
try{
 await server.listen();browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-zygote']}:{channel:'chrome'})
 for(const [mobile,w,h] of [[false,1280,720],[true,844,390],[true,390,844]]){
   const page=await browser.newPage({viewport:{width:w,height:h},hasTouch:mobile,isMobile:mobile})
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/__salon')
   await page.evaluate(async()=>{await import('/src/ui/style.css');await import('/src/ui/social.css');await import('/src/missions/mission.css');const {challenge}=await import('/src/missions/challenge.js');window.results=[];window.c=challenge({click(){},chime(){}},v=>results.push(v));window.addEventListener('keydown',e=>{if(c.open)c.key(e)});c.show('salon-council',1,3,false,{record:'catalogue',approach:'review',hasRecordClue:true})})
   const panel=page.getByRole('dialog',{name:'Rose Salon conversation'}),act=id=>panel.locator('[data-action="'+id+'"]')
   if(mobile){await act('talk-artist').tap();await act('reply-credit').tap()}else{await act('talk-artist').focus();await page.keyboard.press('Enter');await act('reply-credit').focus();await page.keyboard.press('Enter')}
   await act('talk-author').click();await act('reply-display').click();assert.match(await panel.locator('.salonVoice').innerText(),/private/)
   await act('reply-sealed').click();await act('talk-curator').click();await act('reply-review').click()
   assert(await act('finish').isEnabled());if(mobile)assert(await act('finish').evaluate(e=>e.getBoundingClientRect().height>=44))
   await act('finish').click();assert.deepEqual(await page.evaluate(()=>results),[true])
   await page.evaluate(()=>c.show('salon-council',0,2,false,{record:'letter',approach:'listen'}))
   await page.keyboard.press('Escape');assert.deepEqual(await page.evaluate(()=>results),[true,false]);assert.deepEqual(errors,[])
   await page.close()
 }
 console.log('PASS real salon UI desktop / landscape / portrait, keyboard and touch, refusal, completion, 44px actions and cancellation')
}finally{await browser?.close();await server.close()}
