// Dev-only integration smoke. Starts its own loopback Vite server. CHROME_PATH and PROFILE_SW
// allow an isolated Chromium binary; software runs are not device/FPS evidence.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
await server.listen()
const origin='http://127.0.0.1:'+server.httpServer.address().port
const field=!process.argv.includes('--survival')
const survival=!process.argv.includes('--field')
const software=process.env.PROFILE_SW==='1'
const args=['--mute-audio',...(software?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote']:[])]
const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1})
page.setDefaultTimeout(90000)
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await page.addInitScript(()=>{
 localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0}))
 window.lifecycle=[]
 for(const name of ['ready','play','pause'])document.addEventListener('meridian:'+name,()=>window.lifecycle.push(name))
})
const until=(fn,arg)=>page.waitForFunction(fn,arg,{polling:150,timeout:90000})
const tap=name=>page.getByRole('button',{name,exact:true}).tap()
const key=k=>page.keyboard.press(k)
const state=s=>until(s=>qa.state===s,s)
const goal=part=>until(part=>document.querySelector('#goal').textContent.includes(part),part)
async function place(point,prompt){
 await page.evaluate(point=>{qa.hero.reset();qa.hero.p.fromArray(point);qa.phys.reset(qa.hero.p);qa.camera.reset()},point)
 await until(prompt=>qa.state==='Game'&&!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes(prompt),prompt)
}
try{
 await page.goto(origin+'/?test')
 await until(()=>window.qa&&document.querySelector('#load').hidden)
 console.log('Game loaded, landscape touch emulation')
 if(field){
 await tap('Free exploration');await state('Game')
 await page.locator('#touchPad').waitFor()
 await tap('Book');await state('Dialogue')
 assert(await page.getByRole('button',{name:'The last tram · Locked',exact:true}).isDisabled())
 await tap('The missing print · 0/3');await state('Game')
 await goal('0/3')
 await place([-12.88,.032,1.9],'Read exhibition poster');await tap('Use');await goal('1/3')
 await place([0,.032,5.8],'Examine sun mosaic');await key('e');await goal('2/3')
 await place([0,.032,-8],'Examine atrium rings');await key('e');await goal('3/3')
 assert.match(await page.locator('#fieldNotesCount').textContent(),/3 \/ 6/)
 console.log('Journal launch, touch inspection, three field notes and chapter completion passed')
 await tap('Book');await state('Dialogue')
 assert(await page.getByRole('button',{name:'The last tram · 0/3',exact:true}).isEnabled())
 await tap('The last tram · 0/3');await state('Game')
 for(const [point,prompt,count] of [
   [[-22,.032,-8.55],'Read the proof','1/3'],[[22,.032,-8.55],'Read tram ledger','2/3'],[[-3.3,-4.468,-35],'Inspect notes','3/3']
 ]){await place(point,prompt);await key('e');await goal(count)}
 console.log('Both new street-room prompts and second chapter passed with placement fixtures')
 await place([0,-4.468,-31.6],'Open Sunrise Study');await key('e');await state('Dialogue')
 assert.equal(await page.locator('.studyTile').count(),9)
 await key('1');await key('2');await until(()=>document.querySelector('#studyMoves').textContent==='1 swap')
 await key('r');await until(()=>document.querySelector('#studyMoves').textContent==='0 swaps')
 await tap('Exit study');await state('Game')
 console.log('Sunrise Study opens, swaps, resets and closes')
 await tap('Pause');await state('Paused');await tap('Main menu')
 }
 if(survival){
 await tap('Training facility');await tap('Survival · 3 waves');await state('Game')
 await until(()=>qa.sim.survivalWave===1&&qa.sim.time>.05)
 const before=await page.evaluate(()=>({ammo:qa.sim.ammo[qa.sim.slot],time:qa.sim.time}))
 await page.touchscreen.tap(422,190)
 await until(time=>qa.sim.time>time+.25,before.time)
 const after=await page.evaluate(()=>qa.sim.ammo[qa.sim.slot])
 assert.equal(after,before.ammo,'touching the view must not fire a pulse')
 console.log('Landscape training view tap does not fire a pulse')
 // Fixture completes one wave without claiming a combat playthrough; check carry-forward.
 await page.evaluate(()=>{qa.sim.hp=77;qa.sim.score=340;qa.sim.time=12;qa.sim.remaining=0;qa.sim.ending='Training complete';qa.sim.fade=1.2})
 await until(()=>qa.sim.survivalWave===2&&qa.sim.active&&!qa.sim.ending)
 assert.equal(await page.evaluate(()=>qa.sim.hp),77)
 assert.equal(await page.evaluate(()=>qa.sim.score),340)
 assert(await page.evaluate(()=>qa.sim.time>=12))
 await tap('Pause');await tap('Restart');await until(()=>qa.sim.survivalWave===1&&!qa.sim.ending)
 assert.equal(await page.evaluate(()=>qa.sim.score),0)
 await tap('Pause');await tap('Main menu')
 console.log('Survival wave transition, carry-forward and restart passed')
 }
 const events=await page.evaluate(()=>window.lifecycle)
 assert.equal(events[0],'ready')
 assert.equal(events.at(-1),'pause')
 for(let i=2;i<events.length;i++)assert.notEqual(events[i],events[i-1])
 assert.deepEqual(errors,[])
 console.log('Standalone lifecycle order and browser errors passed',events)
}catch(error){
 console.error('Failure state',await page.evaluate(()=>({state:window.qa?.state,point:window.qa?.hero?.p.toArray(),prompt:document.querySelector('#prompt')?.textContent,goal:document.querySelector('#goal')?.textContent,loading:document.querySelector('#status')?.textContent,events:window.lifecycle})).catch(()=>null))
 throw error
}finally{
 console.log('Browser errors',errors)
 try{await browser.close()}finally{await server.close()}
}
