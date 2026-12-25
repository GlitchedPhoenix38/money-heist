// Targeted engine-generated checkpoint integration, not a traversal/combat win.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {dawnDefinition,echoDefinition} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
import {mkdir} from 'node:fs/promises'

const mode=process.argv[2]||'finish'
assert(['finish','rings','start','proof','tram','retry','story'].includes(mode))
const storage=new Map()
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const initial={hp:145,slot:0,ammo:kits.map(k=>k.capacity)}
const crew=[['vale',1.36,0,.95,0]]
const legacy=campaign(dawnDefinition)
legacy.begin(0,initial)
while(legacy.current()){const o=legacy.current();assert(legacy.emit(o.type,o.id))}
legacy.finish()
legacy.begin(0,initial);legacy.save([0,.032,10],crew)
const base='meridian.mission.v1.'
const dawnBest=storage.get(base+'crimson-dawn.best'),dawnSave=storage.get(base+'crimson-dawn.checkpoint')
if(mode!=='start'){
 const echo=campaign(echoDefinition)
 echo.begin(0,initial)
 const targets={story:'remembrance',finish:'remembrance',rings:'register-rings',proof:'proof',tram:'tram',retry:'register'}
 const target=targets[mode]
 while(echo.current().id!==target){
   const o=echo.current();assert(echo.emit(o.type,o.id))
   if(o.id==='proof')assert(echo.emit('collect','ticket'))
   if(o.id==='descent')assert(echo.emit('collect','dedication'))
 }
 const placements={story:[0,-4.468,-40.98],finish:[0,-4.468,-40.98],rings:[0,.032,-14],proof:[-22,.032,-8.55],tram:[22,.032,-8.55],retry:[0,-4.468,-40.25]}
 if(mode==='retry')Object.assign(echo.data,{hp:123,slot:1,ammo:[9,31,3]})
 echo.save(placements[mode],crew)
 assert(campaign(echoDefinition).saved)
}
const echoKey=base+'lantern-echo.checkpoint',echoBestKey=base+'lantern-echo.best'
const initialEchoSave=storage.get(echoKey)
const readCheckpoint=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),echoKey)
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page
const errors=[]
try{
 await server.listen()
 const args=['--mute-audio',...(process.env.PROFILE_SW==='1'?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote']:[])]
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
 page=await browser.newPage({viewport:{width:640,height:440}})
 page.setDefaultTimeout(90000)
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(entries=>{
   if(sessionStorage.getItem('echo-seeded'))return
   sessionStorage.setItem('echo-seeded','1')
   for(const [k,v] of entries)localStorage.setItem(k,v)
   localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0,missionLevel:0}))
 },[...storage])
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?test'
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
 const click=name=>page.getByRole('button',{name,exact:true}).click()
 const current=id=>wait(id=>qa.operation.run.current()?.id===id,id)
 const prompt=text=>wait(text=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes(text),text)
 const ready=async()=>{await wait(()=>window.qa&&document.querySelector('#load').hidden);if(mode==='story'&&process.env.STORY_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})}
 const capture=async name=>{
   if(!process.env.QA_CAPTURE_DIR)return
   await mkdir(process.env.QA_CAPTURE_DIR,{recursive:true})
   await page.screenshot({path:process.env.QA_CAPTURE_DIR+'/'+name+'.png'})
 }
 await page.goto(url);await ready()
 if(mode==='story'){
   await click('Continue story')
   await page.locator('#film[data-film="finale"]').waitFor()
   await page.keyboard.press('Space')
   await wait(()=>qa.state==='Game'&&qa.operation.run.def.id==='silent-vault'&&qa.operation.continuous&&qa.operation.filming)
   assert.match(await page.locator('#film strong').innerText(),/Chapter 03/i)
   assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),echoBestKey),4300)
   assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),echoKey),null)
   assert(await page.evaluate(()=>qa.operation.run.saved))
   await page.keyboard.press('Space');await page.locator('#film[data-film="arrival"]').waitFor();await page.keyboard.press('Space')
   await current('lantern-brief')
   await page.reload();await ready();await click('Continue story');await current('lantern-brief')
   assert(await page.evaluate(()=>qa.operation.continuous&&!qa.operation.filming))
   assert.deepEqual(await page.evaluate(()=>[localStorage.getItem('meridian.mission.v1.crimson-dawn.best'),localStorage.getItem('meridian.mission.v1.crimson-dawn.checkpoint')]),[dawnBest,dawnSave])
   assert.deepEqual(errors,[])
   console.log('PASS story: actual Echo finale leads directly to Silent Vault, reload resumes, unrelated save intact; seeded boundary fixture')
 }else{
 await click('Mission selection')
 await click('02 · LANTERN ECHO')
 assert.match(await page.locator('h1').innerText(),/LANTERN ECHO/)
 assert.match(await page.locator('#brief').innerText(),/Untimed puzzles/)
 await capture('lantern-echo-dossier')
 if(mode==='start'){
   await click('Start mission')
   await page.locator('#film[data-film="briefing"]').waitFor()
   await capture('lantern-echo-briefing')
   await page.keyboard.press('Space')
   await page.locator('#film[data-film="arrival"]').waitFor()
   await page.keyboard.press('Space');await current('witness')
   assert(await page.evaluate(()=>qa.operation.run.saved))
 }else{
   await click('Resume checkpoint')
   if(mode==='proof'){
     await current('proof');await prompt('Read the print proof')
     await capture('lantern-echo-proof')
     await page.keyboard.press('e');await current('tram')
     assert.deepEqual((await readCheckpoint(page)).done,['witness','proof'])
     await prompt('Keep the printer’s ticket')
     await page.keyboard.press('e')
     await wait(()=>qa.operation.run.data.done.includes('ticket'))
     const saved=await readCheckpoint(page)
     assert.deepEqual(saved.done,['witness','proof','ticket'])
     assert.equal(await page.evaluate(()=>qa.operation.score.loot),500)
     await page.keyboard.press('Escape');await click('Retry checkpoint');await current('tram')
     assert.deepEqual(await page.evaluate(()=>qa.operation.run.data.done),saved.done)
     await page.keyboard.press('Escape');await click('Main menu')
     await page.reload();await ready();await click('Continue');await current('tram')
     assert.equal(await page.evaluate(()=>qa.operation.run.def.id),'lantern-echo')
     assert.deepEqual(await readCheckpoint(page),saved)
   }else if(mode==='tram'){
     await current('tram');await prompt('Read the ticket symbols')
     const openPrism=async()=>{await prompt('Read the ticket symbols');await page.keyboard.press('e');await page.locator('#challenge .tiles button').first().waitFor()}
     const sequence=()=>page.locator('#challenge .sequence span').allTextContents()
     const buttons=()=>page.locator('#challenge .tiles button').allTextContents()
     await openPrism();assert.equal((await sequence()).length,3)
     await capture('lantern-echo-tram-prism')
     const wrong=((await buttons()).indexOf((await sequence())[0])+1)%4
     await page.keyboard.press(String(wrong+1))
     assert.equal(await page.locator('#challenge .tiles button:disabled').count(),4)
     await page.keyboard.press('r')
     assert.equal(await page.locator('#challenge .tiles button:disabled').count(),0)
     await page.keyboard.press('Escape')
     await page.locator('#challenge').waitFor({state:'hidden'})
     await current('tram')
     assert.deepEqual(await readCheckpoint(page),JSON.parse(initialEchoSave))
     await openPrism()
     const keys=await buttons()
     for(const symbol of await sequence()){
       assert(keys.includes(symbol))
       await page.keyboard.press(String(keys.indexOf(symbol)+1))
     }
     await current('entrance')
     const saved=await readCheckpoint(page)
     assert.deepEqual(saved.done,['witness','proof','ticket','tram'])
     assert.equal(saved.remaining,null)
     // Let the puzzle's pointer-lock transition settle before requesting pause.
     await wait(()=>!qa.operation.modal&&!document.body.classList.contains('solving'))
     await page.keyboard.press('Escape')
     try{await page.waitForFunction(()=>qa.state==='Paused',null,{timeout:8000,polling:100})}
     catch(e){
       // Chromium may consume Escape to release pointer lock first.
       if(await page.evaluate(()=>qa.state==='Game'))await page.keyboard.press('Escape')
       else if(!(await page.evaluate(()=>qa.state==='Paused')))throw e
     }
     await wait(()=>qa.state==='Paused')
     await click('Retry checkpoint');await current('entrance')
     assert.deepEqual(await page.evaluate(()=>qa.operation.run.data.done),saved.done)
   }else if(mode==='retry'){
     await current('register');await prompt('Restore the names')
     await page.keyboard.press('e');await current('night-echo')
     await page.locator('#film[data-film="complication"]').waitFor()
     await capture('lantern-echo-complication')
     const encounterSave=await readCheckpoint(page)
     assert.deepEqual(encounterSave.done,[...JSON.parse(initialEchoSave).done,'register'])
     await page.keyboard.press('Space');await wait(()=>qa.sim.active&&qa.sim.time>.1)
     const snapshot=()=>page.evaluate(()=>({hp:qa.sim.hp,slot:qa.sim.slot,ammo:qa.sim.ammo,units:qa.sim.remaining,loot:qa.operation.score.loot,done:qa.operation.run.data.done}))
     const expected={hp:123,slot:1,ammo:[9,31,3],units:2,loot:3100,done:encounterSave.done}
     assert.deepEqual(await snapshot(),expected)
     // Deliberate defeat fixture; public failure transition and Retry, not combat victory.
     await page.evaluate(()=>Object.assign(qa.sim,{hp:0,ammo:[0,0,0],score:777,ending:'Simulation failed',fade:1.2}))
     await wait(()=>qa.state==='Mission failed')
     assert.match(await page.locator('nav small').innerText(),/Lantern Echo/i)
     await capture('lantern-echo-failure')
     assert.deepEqual(await readCheckpoint(page),encounterSave)
     await click('Retry checkpoint');await wait(()=>qa.sim.active&&qa.sim.time>.1&&!qa.sim.ending)
     assert.deepEqual(await snapshot(),expected)
     await page.keyboard.press('Escape');await click('Main menu')
     await page.reload();await ready();await click('Continue');await current('night-echo')
     await wait(()=>qa.sim.active&&qa.sim.time>.1)
     assert.deepEqual(await snapshot(),expected)
   }else if(mode==='rings'){
     await current('register-rings')
     await wait(()=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes('Align the register rings'))
     await page.keyboard.press('e');await page.locator('#challenge .dial').first().waitFor()
     assert.equal(await page.locator('#challenge strong').textContent(),'')
     await capture('lantern-echo-rings')
     for(const [i,s] of (await page.locator('#challenge .dial').allTextContents()).entries())for(let j='↑→↓←'.indexOf(s);j<4;j++)await page.keyboard.press(String(i+1))
     await current('descent')
     await page.keyboard.press('Escape');await click('Retry checkpoint');await current('descent')
     assert.equal(await page.evaluate(()=>qa.operation.run.data.remaining),null)
   }else{
     await page.locator('#film[data-film="finale"]').waitFor()
     await page.keyboard.press('Space');await wait(()=>qa.state==='Mission completed')
     const info=await page.evaluate(()=>({score:qa.operation.score,best:qa.operation.run.best,saved:qa.operation.run.saved}))
     assert.equal(info.best,4300);assert.equal(info.score.count,10);assert.equal(info.score.opts,2);assert(!info.saved)
     await capture('lantern-echo-results')
     await click('Main menu');await page.reload();await wait(()=>window.qa&&document.querySelector('#load').hidden)
     await click('Continue');await current('vale')
     assert.equal(await page.evaluate(()=>qa.operation.run.def.id),'crimson-dawn')
   }
 }
 assert.deepEqual(await page.evaluate(()=>[localStorage.getItem('meridian.mission.v1.crimson-dawn.best'),localStorage.getItem('meridian.mission.v1.crimson-dawn.checkpoint')]),[dawnBest,dawnSave])
 if(mode!=='finish')assert.equal(await page.evaluate(key=>localStorage.getItem(key),echoBestKey),null)
 assert.deepEqual(errors,[])
 console.log('Lantern Echo integration passed:',mode,'with unchanged Dawn records')
 }
}catch(e){console.error('Last state',await page?.evaluate(()=>({state:window.qa?.state,body:document.body.innerText.slice(0,1800)})).catch(()=>null),errors);throw e}
finally{try{await browser?.close()}finally{await server.close()}}
