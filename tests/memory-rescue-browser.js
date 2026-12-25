// Real seeded underground checkpoint with first fragment collected. Obtain
// second through input, guide both using public movement, reunite at mural.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {definitions,belowMeridianDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
for(const d of definitions.slice(0,6)){const r=campaign(d);r.begin(0,{hp:d.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)});while(r.current()){const o=r.current();assert(o.type==='choice'?r.choose(o.id,o.options[0]):r.emit(o.type,o.id))}r.finish()}
const r=campaign(def);r.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
while(r.current().id!=='fragment-two'){const o=r.current();assert(o.type==='choice'?r.choose(o.id,'traveler'):r.emit(o.type,o.id))}
assert(r.save([20.6,-4.468,-30],[['vale',9.94,0,11.42,0],...r.castPositions]))
const key='meridian.mission.v1.'+def.id+'.checkpoint'
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page;const errors=[]
try{
 await server.listen();browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 page=await browser.newPage({viewport:{width:640,height:440},reducedMotion:'reduce'})
 page.setDefaultTimeout(90000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(entries=>{if(sessionStorage.getItem('rescue-seed'))return;sessionStorage.setItem('rescue-seed','1');for(const [k,v] of entries)localStorage.setItem(k,v);localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0,missionLevel:0}))},[...storage])
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await wait(()=>window.qa&&document.querySelector('#load').hidden)
 if(process.env.RESCUE_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 await page.getByRole('button',{name:'Continue story',exact:true}).click()
 await wait(()=>qa.operation.run.current()?.id==='fragment-two'&&qa.operation.rescueMemories?.memories[0]&&!qa.operation.rescueMemories.memories[1]&&!document.querySelector('#prompt').hidden)
 await page.keyboard.press('e');await wait(()=>qa.operation.run.current()?.id==='unite'&&qa.operation.rescueMemories?.memories.every(Boolean))
 const saved=await page.evaluate(k=>localStorage.getItem(k),key)
 let arrived=false
 for(let n=0;n<90;n++){
   const s=await page.evaluate(()=>({p:qa.hero.p.toArray(),yaw:qa.camera.yaw,mem:qa.operation.rescueMemories}))
   const dx=17.2-s.p[0],dz=-32.5-s.p[2]
   if(Math.hypot(dx,dz)<1.05){arrived=true;break}
   const x=dx*Math.cos(s.yaw)-dz*Math.sin(s.yaw),z=dx*Math.sin(s.yaw)+dz*Math.cos(s.yaw)
   const controls=[];if(Math.abs(x)>.25)controls.push(x>0?'d':'a');if(Math.abs(z)>.25)controls.push(z>0?'s':'w')
   for(const k of controls)await page.keyboard.down(k)
   try{await page.waitForTimeout(120)}finally{for(const k of controls)await page.keyboard.up(k)}
 }
 assert(arrived,'public movement reaches the reunion mural')
 await wait(()=>qa.operation.rescueMemories?.memories.every(m=>m.distance<2.25)&&!document.querySelector('#prompt').hidden)
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),saved)
 await page.keyboard.press('e');await wait(()=>qa.operation.run.current()?.id==='return'&&!qa.operation.rescueMemories)
 const completed=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert(completed.done.includes('unite'));assert(completed.done.includes('fragment-one')&&completed.done.includes('fragment-two'))
 assert.deepEqual(errors,[]);console.log('PASS actual underground rescue: second memory obtained, public movement, both followers reach mural, reunion and exact objective checkpoint; seeded software fixture')
}catch(e){console.error('last state',await page?.evaluate(()=>({state:window.qa?.state,rescue:window.qa?.operation.rescueMemories,p:window.qa?.hero.p.toArray(),current:window.qa?.operation.run.current()?.id})).catch(()=>null));throw e}finally{await browser?.close();await server.close()}
