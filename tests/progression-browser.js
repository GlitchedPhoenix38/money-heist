// Full game integration at completion fixtures. Does not claim a combat win.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {mkdir} from 'node:fs/promises'

const software=process.env.PROFILE_SW==='1'
const mobile=process.argv.includes('--touch')
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page
const errors=[]
try{
 await server.listen()
 const origin='http://127.0.0.1:'+server.httpServer.address().port
 const args=['--mute-audio',...(software?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote']:[])]
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
 page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:640,height:440},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1})
 page.setDefaultTimeout(90000)
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(software=>{
   if(software){const saved=JSON.parse(localStorage.getItem('meridian-settings')||'{}');localStorage.setItem('meridian-settings',JSON.stringify({...saved,quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0}))}
 },software)
 const until=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
 const click=name=>mobile?page.getByRole('button',{name,exact:true}).tap():page.getByRole('button',{name,exact:true}).click()
 const ready=()=>until(()=>window.qa&&document.querySelector('#load').hidden)
 const state=s=>until(s=>qa.state===s,s)
 const records=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('meridian.foundry.v1'))?.records||{})
 const complete=(score,time,hp=77)=>page.evaluate(({score,time,hp})=>Object.assign(qa.sim,{hp,score,time,remaining:0,ending:'Training complete',fade:1.2}),{score,time,hp})
 const wave=n=>until(n=>qa.sim.survivalWave===n&&qa.sim.active&&!qa.sim.ending,n)
 const summary=()=>page.locator('.foundryRecords').innerText()
 const capture=async name=>{
   if(!process.env.QA_CAPTURE_DIR)return
   await mkdir(process.env.QA_CAPTURE_DIR,{recursive:true})
   try{await page.screenshot({path:process.env.QA_CAPTURE_DIR+'/'+name+'.png',timeout:30000})}
   catch(e){console.warn('Visual capture unavailable:',e.message)}
 }
 await page.goto(origin+'/?test');await ready()
 await click('Training facility')
 await page.locator('select').first().selectOption('1')
 await page.locator('select').last().selectOption('1')
 assert.match(await summary(),/Training best\s+No completed run/)
 await click('Start training');await until(()=>qa.sim.active&&qa.sim.time>.05)
 await complete(340,12);await state('Training complete')
 assert.match(await summary(),/New best score\s+340 pts/)
 assert.match(await summary(),/New fastest time\s+00:12\.0/)
 assert.deepEqual(await records(),{'training:1:1':{bestScore:340,fastest:12,completed:1}})
 await capture('training-record-result')
 await click('Restart');await until(()=>qa.state==='Game'&&qa.sim.active&&!qa.sim.ending)
 await page.evaluate(()=>Object.assign(qa.sim,{hp:0,ending:'Simulation failed',fade:1.2}))
 await state('Simulation failed');assert.equal(await page.locator('.foundryRecords').count(),0)
 assert.equal((await records())['training:1:1'].completed,1)
 console.log('Training completion records once; restart and failure do not record')
 await click('Main menu');await click('Training facility')
 assert.match(await summary(),/Training best\s+340 pts · fastest 00:12\.0/)
 await click('Survival · 3 waves');await wave(1)
 await complete(350,12);await wave(2);assert(!('survival:1:1' in await records()))
 assert.equal(await page.evaluate(()=>qa.sim.hp),77)
 await complete(800,24);await wave(3);assert(!('survival:1:1' in await records()))
 await complete(1120,42);await state('Training complete')
 assert.match(await summary(),/New best score\s+1,120 pts/)
 assert.deepEqual((await records())['survival:1:1'],{bestScore:1120,fastest:42,completed:1})
 console.log('Survival records only final wave; score and mode isolated')
 await click('Main menu');await page.reload();await ready();await click('Training facility')
 assert.match(await summary(),/Training best\s+340 pts · fastest 00:12\.0/)
 assert.match(await summary(),/Survival best\s+1,120 pts · fastest 00:42\.0/)
 await capture('training-record-selection')
 await page.locator('select').last().selectOption('2')
 assert.match(await summary(),/Training best\s+No completed run/)
 assert.match(await summary(),/Survival best\s+No completed run/)
 await page.locator('select').last().selectOption('1')
 assert.match(await summary(),/1,120 pts/)
 assert.equal(await page.evaluate(()=>localStorage.getItem('meridian.mission.v1.crimson-dawn.best')),null)
 assert.deepEqual(errors,[])
 console.log('PASS records, reload, selection filtering and no mission save or browser errors',await records())
}catch(e){
 console.error('Last state',await page?.evaluate(()=>({state:window.qa?.state,body:document.body.innerText.slice(0,1500)})).catch(()=>null),errors)
 throw e
}finally{try{await browser?.close()}finally{await server.close()}}
