import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {server} from './static.js'

// Production only. Use a clean context and public inputs throughout.
export async function performanceRoute(){
 let browser
 const errors=[]
 try{
   browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,
     args:process.env.SOFTWARE_GL?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']:[]}:{channel:'chrome'})
   const page=await browser.newPage({viewport:{width:680,height:410},reducedMotion:'reduce'})
   page.setDefaultTimeout(180000)
   page.on('pageerror',e=>errors.push(e.message))
   page.on('requestfailed',r=>errors.push(r.url()))
   page.on('request',r=>{if(!/^(http:\/\/127\.0\.0\.1:|data:)/.test(r.url()))errors.push(r.url())})
   await page.addInitScript(()=>localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.5,shadow:0,density:0,volume:0})))
   const url='http://127.0.0.1:'+server.address().port+'/games/meridian/'
   const snapshot=()=>page.evaluate(()=>document.querySelector('#performanceStats').snapshot())
   const click=name=>page.getByRole('button',{name,exact:true}).click()
   const press=key=>page.keyboard.press(key)
   const wait=phase=>page.waitForFunction(p=>document.querySelector('#performanceStats')?.snapshot().events.rows.at(-1)?.phase===p,phase,{polling:500})
   const duration=Number(process.env.PERF_SECONDS??600)*1000
   await page.goto(url+'?benchmark')
   await wait('Home')
   console.log('Home ready')
   await click('Play story')
   await wait('tutorial')
   await press('ArrowLeft')
   await page.waitForFunction(()=>document.querySelector('#performanceStats').textContent.includes('FPS'))
   const overlap=await page.evaluate(()=>{
     const a=document.querySelector('#performanceStats').getBoundingClientRect(),b=document.querySelector('#tutorialInstruction').getBoundingClientRect()
     return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
   })
   if(process.env.PERF_SCREEN)await page.screenshot({path:process.env.PERF_SCREEN})
   await press('Escape')
   await wait('Paused')
   await click('Skip tutorial')
   await wait('presentation')
   for(let i=0;i<2;i++){
     if(await page.locator('#film').isVisible())await press('Space')
   }
   await wait('crimson-dawn')
   console.log('Crimson Dawn active')
   const initial=await snapshot()
   const start=Date.now()
   let i=0
   do{
     const key=['a','d','w','s'][i++%4]
     await page.keyboard.down(key)
     await page.waitForTimeout(350)
     await page.keyboard.up(key)
     await page.waitForTimeout(Math.min(4000,Math.max(0,duration-(Date.now()-start))))
   }while(Date.now()-start<duration)
   await press('Escape')
   await wait('Paused')
   await click('Main menu')
   await wait('Home')
   const final=await snapshot()
   const result={browser:browser.version(),requestedMs:duration,cycles:i,overlap,initial,final}
   if(process.env.PERF_OUT)await writeFile(process.env.PERF_OUT,JSON.stringify(result)+'\n')
   assert.equal(overlap,false)
   assert(final.activeMs>initial.activeMs&&final.activeMs<final.wallMs)
   assert(final.frames.rows.some(f=>f.steps>0&&f.draws>0))
   assert(final.events.rows.some(e=>e.phase==='first-input'))
   assert.equal(await page.evaluate(()=>!!window.qa),false)
   assert.deepEqual(errors,[])
   console.log('PASS production route',i,final.wallMs,final.activeMs,final.summary)
 }finally{await browser?.close();server.close()}
}
