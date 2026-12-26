// Real game public mission start/restore and an obstructed-checkpoint recovery
// fixture. No production QA hooks or saves added; isolated browser storage.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {dawnDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const key='meridian.mission.v1.crimson-dawn.checkpoint',storage=new Map()
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
const run=campaign(def)
run.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
while(run.current().id!=='seal'){const o=run.current();assert(run.emit(o.type,o.id))}
const sealed=[0,-4.468,-41.45]
assert(run.save(sealed,[['vale',1.36,0,4.6,0]]))
const checkpoint=storage.get(key)
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser
try{
 await server.listen()
 browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),
   args:['--mute-audio','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote']})
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?test'
 async function boot(seed){
   const page=await browser.newPage({viewport:{width:780,height:450},reducedMotion:'reduce'})
   page.setDefaultTimeout(90000);const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(({seed,key})=>{
     if(sessionStorage.getItem('h09-seeded'))return
     sessionStorage.setItem('h09-seeded','1')
     localStorage.setItem('meridian.first-tutorial.v1','complete')
     localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.5,density:0,volume:0,fx:0,missionLevel:0}))
     if(seed)localStorage.setItem(key,seed)
   },{seed,key})
   await page.goto(url)
   await page.waitForFunction(()=>window.qa&&document.querySelector('#load').hidden)
   assert(await page.evaluate(()=>!qa.v.renderer.getContext().isContextLost()))
   if(process.env.H09_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
   await page.evaluate(()=>{
     window.placements=[]
     const original=qa.hero.place
     qa.hero.place=(...args)=>{
       const result=original(...args)
       placements.push({requested:Array.isArray(args[0])?args[0]:args[0].toArray(),actual:qa.hero.p.toArray(),yaw:qa.hero.rig.rotation.y,crouch:qa.hero.crouch,grounded:qa.hero.ground,result,locomotion:qa.hero.locomotion})
       return result
     }
   })
   return {page,errors,button:name=>page.getByRole('button',{name,exact:true})}
 }
 {
   const {page,errors,button}=await boot(null)
   await button('Play mission').click();await button('Start mission').click()
   await page.locator('#film[data-film="briefing"]').waitFor();await page.keyboard.press('Space')
   await page.locator('#film[data-film="arrival"]').waitFor()
   const arrived=await page.evaluate(()=>placements.at(-1))
   assert.deepEqual(arrived.actual,def.runtime.spawn)
   assert(arrived.result.accepted&&arrived.result.local&&!arrived.crouch&&arrived.grounded)
   assert.equal(arrived.yaw,Math.PI);assert.equal(arrived.locomotion.actualSpeed,0)
   await page.keyboard.press('Space');await page.waitForFunction(()=>qa.state==='Game'&&!qa.operation.modal)
   await page.keyboard.press('Escape');await button('Main menu').click()
   const before=await page.evaluate(key=>localStorage.getItem(key),key);assert(before)
   await button('Continue').click();await page.waitForFunction(()=>qa.state==='Game'&&qa.operation.active&&!qa.operation.modal)
   const restored=await page.evaluate(()=>placements.filter(p=>p.result.accepted).at(-1))
   assert.deepEqual(restored.actual,JSON.parse(before).position)
   assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),before)
   assert.deepEqual(errors,[])
   console.log('PASS actual public mission start, authored arrival exact, Continue checkpoint pose/point exact, durable bytes intact')
   await page.close()
 }
 {
   const {page,errors,button}=await boot(checkpoint)
   // Temporarily add a low solid roof to the actual loaded gallery scene to
   // ensure the otherwise authored checkpoint has no local <=2m clearance.
   const result=await page.evaluate(point=>{
     const p=qa.hero.p.clone().fromArray(point)
     const before=qa.phys.standingAt(p)
     qa.phys.box(p.x,p.y+.8,p.z,6,1.6,6)
     return {before,blocked:!qa.phys.standingAt(p)}
   },sealed)
   assert(result.blocked)
   await button('Continue').click()
   await page.waitForFunction(()=>qa.state==='Mission failed')
   const placement=await page.evaluate(()=>placements.at(-1))
   assert(placement&&!placement.result.accepted&&!placement.result.local)
   assert(await button('Retry checkpoint').isEnabled())
   assert.match(await page.locator('nav.results').innerText(),/checkpoint position is blocked/i)
   assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),checkpoint)
   await button('Retry checkpoint').click();await page.waitForFunction(()=>qa.state==='Mission failed')
   assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),checkpoint)
   await button('Main menu').click();assert(await button('Continue').isEnabled())
   assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),checkpoint)
   assert.deepEqual(errors,[])
   console.log('PASS actual blocked checkpoint recovery, no local fit, retry/main-menu visible, durable bytes exact',result)
   await page.close()
 }
}finally{await browser?.close();await server.close()}
