// Seed the original quay checkpoint; ordinary E input controls the live sculpture.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {definitions,blackTideDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
for(const d of definitions.slice(0,8)){const r=campaign(d);r.begin(0,{hp:d.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)});while(r.current()){const o=r.current();assert(o.type==='choice'?r.choose(o.id,o.options[0]):r.emit(o.type,o.id))}r.finish()}
const r=campaign(def);r.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
while(r.current().id!=='rings'){const o=r.current();assert(o.type==='choice'?r.choose(o.id,'listen'):r.emit(o.type,o.id))}
assert(r.save([49.2,0,-1.2],[['vale',9.94,0,11.42,0],...r.castPositions]))
const key='meridian.mission.v1.'+def.id+'.checkpoint'
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page;const errors=[]
try{
 await server.listen();browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 page=await browser.newPage({viewport:{width:640,height:440},reducedMotion:'reduce'})
 page.setDefaultTimeout(90000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(entries=>{if(sessionStorage.getItem('tide-seed'))return;sessionStorage.setItem('tide-seed','1');for(const [k,v] of entries)localStorage.setItem(k,v);localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0,missionLevel:0}))},[...storage])
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await wait(()=>window.qa&&document.querySelector('#load').hidden)
 if(process.env.TIDE_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 await page.getByRole('button',{name:'Continue story',exact:true}).click()

 await wait(()=>qa.operation.run.current()?.id==='rings'&&qa.operation.tideBalance&&!document.querySelector('#prompt').hidden)
 const saved=await page.evaluate(k=>localStorage.getItem(k),key)
 await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>qa.operation.tideBalance.mode),0)
 await page.keyboard.press('e');await wait(()=>qa.operation.tideBalance?.mode===1)
 await wait(()=>qa.operation.tideBalance?.charge[0]>.98)
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),saved)
 await page.keyboard.press('e');await wait(()=>qa.operation.tideBalance?.mode===2)
 await wait(()=>qa.operation.tideBalance?.charge[1]>.93)
 await page.keyboard.press('e');await wait(()=>qa.operation.run.current()?.id==='memory'&&!qa.operation.tideBalance)
 const completed=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert(completed.done.includes('rings'));assert(completed.done.includes('beacon'))
 assert.deepEqual(errors,[]);console.log('PASS actual waterfront: unlit, individual light priorities, shared simultaneous restoration, exact checkpoint; seeded software fixture')
}catch(e){console.error('last state',await page?.evaluate(()=>({state:window.qa?.state,tide:window.qa?.operation.tideBalance,p:window.qa?.hero.p.toArray(),current:window.qa?.operation.run.current()?.id})).catch(()=>null));throw e}finally{await browser?.close();await server.close()}
