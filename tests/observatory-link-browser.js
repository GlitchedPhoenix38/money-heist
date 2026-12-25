// Actual seeded upper deck, public movement and crew switch. No placement after load.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {definitions,glassEmpireDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
for(const d of definitions.slice(0,5)){const r=campaign(d);r.begin(0,{hp:d.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)});while(r.current()){const o=r.current();assert(o.type==='choice'?r.choose(o.id,o.options[0]):r.emit(o.type,o.id))}r.finish()}
const r=campaign(def);r.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
while(r.current().id!=='constellation'){const o=r.current();assert(o.type==='choice'?r.choose(o.id,'sky'):r.emit(o.type,o.id))}
assert(r.save([52.6,2.912,-14.8],[['vale',9.94,0,11.42,0],...r.castPositions]))
const key='meridian.mission.v1.'+def.id+'.checkpoint',initial=storage.get(key)
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page;const errors=[]
try{
 await server.listen();browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 page=await browser.newPage({viewport:{width:640,height:440},reducedMotion:'reduce'})
 page.setDefaultTimeout(90000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(entries=>{if(sessionStorage.getItem('observatory-seed'))return;sessionStorage.setItem('observatory-seed','1');for(const [k,v] of entries)localStorage.setItem(k,v);localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0,missionLevel:0}))},[...storage])
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await wait(()=>window.qa&&document.querySelector('#load').hidden)
 if(process.env.OBSERVATORY_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 await page.getByRole('button',{name:'Continue story',exact:true}).click()
 await wait(()=>qa.operation.observatoryLink?.index===0&&document.querySelector('#prompt').textContent.includes('City viewpoint'))
 await page.evaluate(()=>window.originalWren=qa.hero.actor)
 await page.keyboard.press('e');await wait(()=>qa.operation.observatoryLink?.index===1)
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),initial)
 // Move through the actual upper deck to Lumen using camera-relative keys.
 let ready=false
 for(let step=0;step<90;step++){
   const s=await page.evaluate(()=>({p:qa.hero.p.toArray(),yaw:qa.camera.yaw,ready:document.querySelector('#distance').textContent.includes('Switch to Lumen')}))
   if(s.ready){ready=true;break}
   const dx=52.5-s.p[0],dz=-20.05-s.p[2]
   const x=dx*Math.cos(s.yaw)-dz*Math.sin(s.yaw),z=dx*Math.sin(s.yaw)+dz*Math.cos(s.yaw)
   const controls=[];if(Math.abs(x)>.18)controls.push(x>0?'d':'a');if(Math.abs(z)>.18)controls.push(z>0?'s':'w')
   if(!controls.length){await page.waitForTimeout(150);continue}
   for(const k of controls)await page.keyboard.down(k)
   try{await page.waitForTimeout(120)}finally{for(const k of controls)await page.keyboard.up(k)}
 }
 assert(ready,'Lumen switch target reachable through the upper deck')
 await page.keyboard.press('x');await wait(()=>document.querySelector('#crewLabel').textContent.includes('LUMEN')&&qa.hero.actor!==window.originalWren)
 await wait(()=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes('Orrery lens'))
 await page.keyboard.press('e');await wait(()=>qa.operation.run.current()?.id==='descend'&&qa.hero.actor===window.originalWren)
 const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 assert(saved.done.includes('constellation'));assert(saved.position[1]>2.8);assert.equal(saved.choices['memory-choice'],'sky')
 assert.deepEqual(errors,[]);console.log('PASS actual upper deck link: Wren station, public movement, real Lumen switch, role-specific station and Wren checkpoint restoration; seeded software fixture')
}catch(e){console.error('last state',await page?.evaluate(()=>({state:window.qa?.state,link:window.qa?.operation.observatoryLink,p:window.qa?.hero.p.toArray(),hint:document.querySelector('#distance')?.textContent,current:window.qa?.operation.run.current()?.id})).catch(()=>null));throw e}finally{await browser?.close();await server.close()}
