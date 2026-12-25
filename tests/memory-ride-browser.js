// Real game seeded at Phantom Express boarding; ordinary public input only.
// Reduced motion is tested here; moving carriage geometry separately.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {definitions,phantomExpressDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
for(const d of definitions.slice(0,3)){const r=campaign(d);r.begin(0,{hp:d.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)});while(r.current()){const o=r.current();assert(o.type==='choice'?r.choose(o.id,o.options[0]):r.emit(o.type,o.id))}r.finish()}
const run=campaign(def);run.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
while(run.current().id!=='board-memory'){const o=run.current();assert(o.type==='choice'?run.choose(o.id,'river'):run.emit(o.type,o.id))}
assert(run.save([22,.032,-8.55],[['vale',9.94,0,11.42,0],...run.castPositions]))
const key='meridian.mission.v1.'+def.id+'.checkpoint',initial=storage.get(key)
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page;const errors=[]
try{
 await server.listen();browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 page=await browser.newPage({viewport:{width:640,height:440},reducedMotion:'reduce'})
 page.setDefaultTimeout(90000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(entries=>{if(sessionStorage.getItem('ride-seed'))return;sessionStorage.setItem('ride-seed','1');for(const [k,v] of entries)localStorage.setItem(k,v);localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0,missionLevel:0}))},[...storage])
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await wait(()=>window.qa&&document.querySelector('#load').hidden)
 if(process.env.RIDE_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 await page.getByRole('button',{name:'Continue story',exact:true}).click()
 const begin=async()=>{await wait(()=>qa.operation.run.current()?.id==='board-memory'&&!document.querySelector('#prompt').hidden);await page.keyboard.press('e');await wait(()=>qa.operation.memoryJourney?.ready)}
 await begin()
 const ride=page.getByRole('dialog',{name:'Phantom Express memory journey'})
 await ride.waitFor();assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),initial)
 await page.keyboard.press('ArrowRight')
 await page.waitForTimeout(350)
 assert.equal(await page.evaluate(()=>qa.operation.memoryJourney.charge),0)
 await ride.getByRole('button',{name:'Exit ride'}).click()
 await ride.waitFor({state:'hidden'});assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),initial)
 await begin()
 for(const [index,side] of ['left','right','left'].entries()){
   await wait(i=>qa.operation.memoryJourney?.index===i&&qa.operation.memoryJourney?.ready,index)
   if(index===1)await ride.locator('[data-side="right"]').click()
   else await page.keyboard.press('ArrowLeft')
 }
 await wait(()=>qa.operation.run.data.done.includes('board-memory')&&!qa.operation.memoryJourney&&!qa.operation.filming)
 const result=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 assert(result.done.includes('board-memory'));assert.deepEqual(result.position,def.runtime.transit.arrival)
 assert.equal(await page.evaluate(()=>qa.operation.run.current()?.id),'mosaic');assert.deepEqual(errors,[])
 console.log('PASS actual ride: exit without checkpoint mutation, wrong window blocked, keyboard/buttons stabilize three memories, arrival checkpoint and no duplicate transit film; seeded reduced-motion gameplay fixture')
}catch(e){console.error('last state',await page?.evaluate(()=>({state:window.qa?.state,ride:window.qa?.operation.memoryJourney,current:window.qa?.operation.run.current()?.id})).catch(()=>null));throw e}finally{await browser?.close();await server.close()}
