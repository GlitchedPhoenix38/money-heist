// Browser integration at valid, engine-generated checkpoint fixtures. No claim
// of traversal or a real combat victory. Exercise public save/retry/finale UI.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {dawn} from '../src/missions/dawn.js'
import {kits} from '../src/training/config.js'

const mode=process.argv[2]||'finale'
assert(['finale','retry','timeout'].includes(mode))
const target={finale:'seal',retry:'echo',timeout:'tide'}[mode]
const storage=new Map()
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const run=campaign(dawn)
run.begin(0,{hp:145,slot:0,ammo:kits.map(k=>k.capacity)})
while(run.current().id!==target){
 const o=run.current();assert(run.emit(o.type,o.id))
 if(o.id==='prism')run.data.remaining=mode==='timeout'?.15:60
 if(o.id==='gallery')assert(run.emit('collect','letter'))
 if(o.id==='tide')assert(run.emit('bonus','tempo')===undefined)
}
// Valid previous objectives and optional letter, no time bonus. No hand-edited
// checkpoint schema, no change to game timers after load in timeout mode.
if(mode!=='timeout')run.data.remaining=0
if(mode==='finale')run.data.arcade=500
const points={finale:[0,-4.468,-40.98],retry:[0,-4.468,-40.25],timeout:[0,.032,-14]}
run.save(points[mode],[['vale',1.36,0,.95,0]])
const checkpoint=JSON.parse(storage.get('meridian.mission.v1.crimson-dawn.checkpoint'))
assert(campaign(dawn).saved)

const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
const software=process.env.PROFILE_SW==='1'
let browser,page
const errors=[]
try{
 await server.listen()
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?test'
 const args=['--mute-audio',...(software?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote']:[])]
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
 page=await browser.newPage({viewport:{width:640,height:440}})
 page.setDefaultTimeout(90000)
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(({checkpoint,software})=>{
   const key='meridian.mission.v1.crimson-dawn.checkpoint'
   if(!sessionStorage.getItem('seeded')){localStorage.setItem(key,JSON.stringify(checkpoint));sessionStorage.setItem('seeded','1')}
   if(software)localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0}))
 },{checkpoint,software})
 const until=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
 const click=name=>page.getByRole('button',{name,exact:true}).click()
 const key=k=>page.keyboard.press(k)
 const ready=()=>until(()=>window.qa&&document.querySelector('#load').hidden)
 const current=id=>until(id=>qa.operation.run.current()?.id===id,id)
 await page.goto(url);await ready();await click('Continue')
 console.log('Fixture continued',mode)
 if(mode==='finale'){
   await page.locator('#film[data-film="finale"]').waitFor()
   assert.equal(await page.evaluate(()=>qa.operation.run.saved),false)
   await key('Escape');await until(()=>qa.state==='Paused')
   assert(await page.getByRole('button',{name:'Retry checkpoint',exact:true}).isDisabled(),'completed mission has no checkpoint to retry')
   await click('Resume');await key('Space');await until(()=>qa.state==='Mission completed')
   const result=await page.evaluate(()=>({score:qa.operation.score,best:qa.operation.run.best,saved:qa.operation.run.saved}))
   assert.equal(result.score.count,12);assert.equal(result.score.opts,1);assert.equal(result.score.loot,6400)
   assert.equal(result.best,result.score.total);assert.equal(result.saved,false)
   await click('Main menu');await page.reload();await ready()
   assert(await page.getByRole('button',{name:'Continue',exact:true}).isDisabled())
   await click('Mission selection');assert.match(await page.locator('nav small').first().textContent(),/Completed.*Best [1-9]/)
   console.log('Finale completion, unavailable retry, best score persistence passed',result)
 }
 if(mode==='retry'){
   await current('echo');await until(()=>qa.sim.active&&qa.sim.time>.1)
   // Deliberate defeat fixture tests real transition and public Retry, not combat.
   await page.evaluate(()=>Object.assign(qa.sim,{hp:0,ending:'Simulation failed',fade:1.2}))
   await until(()=>qa.state==='Mission failed')
   await click('Retry checkpoint');await until(()=>qa.sim.active&&qa.sim.time>.1&&!qa.sim.ending)
   const restored=await page.evaluate(()=>({hp:qa.sim.hp,ammo:qa.sim.ammo,units:qa.sim.remaining,score:qa.operation.score.loot,done:qa.operation.run.data.done}))
   assert.deepEqual(restored,{hp:145,ammo:[12,36,5],units:2,score:6400,done:checkpoint.done})
   await key('Escape');await click('Main menu');await page.reload();await ready();await click('Continue');await current('echo')
   assert.deepEqual(await page.evaluate(()=>qa.operation.run.data.done),checkpoint.done)
   console.log('Failure transition, Retry and reload/Continue passed',restored)
 }
 if(mode==='timeout'){
   await current('tide');await until(()=>qa.operation.run.data.remaining===0)
   await until(()=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes('Tune the rings'))
   await key('e');await page.locator('#challenge button.dial').first().waitFor()
   await until(()=>document.querySelector('#challenge strong')?.textContent.includes('expired'))
   for(const [i,s] of (await page.locator('#challenge button.dial').allTextContents()).entries())for(let j='↑→↓←'.indexOf(s);j<4;j++)await key(String(i+1))
   await current('gallery');assert(!(await page.evaluate(()=>qa.operation.run.data.done)).includes('tempo'))
   await key('Escape');await click('Retry checkpoint');await current('gallery')
   assert.equal(await page.evaluate(()=>qa.operation.run.data.remaining),0)
   console.log('Expired bonus remains optional; solving and checkpoint retry passed')
 }
 assert.deepEqual(errors,[])
 console.log('PASS',mode)
}catch(e){
 console.error('Failure state',await page?.evaluate(()=>({state:window.qa?.state,body:document.body.innerText.slice(0,1500)})).catch(()=>null),errors)
 throw e
}finally{try{await browser?.close()}finally{await server.close()}}
