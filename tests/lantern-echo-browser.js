// Targeted engine-generated checkpoint integration, not a traversal/combat win.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {dawnDefinition,echoDefinition} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
import {mkdir} from 'node:fs/promises'

const mode=process.argv[2]||'finish'
assert(['finish','rings','start'].includes(mode))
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
 const target=mode==='finish'?'remembrance':'register-rings'
 while(echo.current().id!==target){
   const o=echo.current();assert(echo.emit(o.type,o.id))
   if(o.id==='proof')assert(echo.emit('collect','ticket'))
   if(o.id==='descent')assert(echo.emit('collect','dedication'))
 }
 echo.save(mode==='finish'?[0,-4.468,-40.98]:[0,.032,-14],crew)
 assert(campaign(echoDefinition).saved)
}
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
 const capture=async name=>{
   if(!process.env.QA_CAPTURE_DIR)return
   await mkdir(process.env.QA_CAPTURE_DIR,{recursive:true})
   await page.screenshot({path:process.env.QA_CAPTURE_DIR+'/'+name+'.png'})
 }
 await page.goto(url);await wait(()=>window.qa&&document.querySelector('#load').hidden)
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
   if(mode==='rings'){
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
 assert.deepEqual(errors,[])
 console.log('Lantern Echo integration passed:',mode,'with unchanged Dawn records')
}catch(e){console.error('Last state',await page?.evaluate(()=>({state:window.qa?.state,body:document.body.innerText.slice(0,1800)})).catch(()=>null),errors);throw e}
finally{try{await browser?.close()}finally{await server.close()}}
