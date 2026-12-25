// Seed only a legitimate chapter checkpoint at the clock. Actual player
// movement and objective completion use public keyboard/view events.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {definitions,silentVaultDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
for(const d of definitions.slice(0,2)){
 const run=campaign(d);run.begin(0,{hp:d.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
 while(run.current()){const o=run.current();assert(o.type==='choice'?run.choose(o.id,o.options[0]):run.emit(o.type,o.id))}
 run.finish()
}
const run=campaign(def);run.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
while(run.current().id!=='hours'){const o=run.current();assert(o.type==='choice'?run.choose(o.id,'public'):run.emit(o.type,o.id))}
assert(run.save([-49.75,.082,-18],[['vale',9.94,0,11.42,0],...run.castPositions]))
const key='meridian.mission.v1.silent-vault.checkpoint',initial=storage.get(key)
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page;const errors=[]
try{
 await server.listen()
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 page=await browser.newPage({viewport:{width:640,height:440},reducedMotion:'reduce'})
 page.setDefaultTimeout(90000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(entries=>{if(sessionStorage.getItem('clock-seed'))return;sessionStorage.setItem('clock-seed','1');for(const [k,v] of entries)localStorage.setItem(k,v);localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0,missionLevel:0}))},[...storage])
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await wait(()=>window.qa&&document.querySelector('#load').hidden)
 if(process.env.CLOCK_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 await page.getByRole('button',{name:'Continue story',exact:true}).click()
 await wait(()=>qa.operation.run.current()?.id==='hours'&&document.querySelector('#prompt').textContent.includes('Begin the time shift'))
 await page.keyboard.press('e');await wait(()=>qa.operation.clockChallenge?.index===0)
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),initial)
 // Move via public real mouse-look and keyboard walk; read-only coordinates
 // allow the test to choose a direction. Static reduced-motion fields are
 // deliberately used here; moving-field logic is separately tested.
 for(let phase=0;phase<3;phase++){
   await wait(i=>qa.operation.run.current()?.id==='atrium'||qa.operation.clockChallenge?.index>=i,phase)
   const observed=await page.evaluate(()=>({current:qa.operation.run.current()?.id,phase:qa.operation.clockChallenge?.index,p:qa.hero.p.toArray(),target:qa.operation.clockChallenge?.at}));console.log('field',phase,observed)
   if(observed.current==='atrium'||observed.phase>phase)continue
   const advanced=await page.evaluate(phase=>new Promise(resolve=>{
     const press=(code,type)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}))
     let held=new Set(),start=performance.now()
     function frame(){
       const s=qa.operation.clockChallenge,current=qa.operation.run.current()?.id
       if(current==='atrium'||s?.index>phase||!s||performance.now()-start>90000){for(const k of held)press(k,'keyup');resolve(current==='atrium'||s?.index>phase);return}
       const p=qa.hero.p,yaw=qa.camera.yaw,dx=s.at[0]-p.x,dz=s.at[2]-p.z,x=dx*Math.cos(yaw)-dz*Math.sin(yaw),z=dx*Math.sin(yaw)+dz*Math.cos(yaw)
       const next=new Set();if(Math.hypot(dx,dz)>.62){if(Math.abs(x)>.15)next.add(x>0?'KeyD':'KeyA');if(Math.abs(z)>.15)next.add(z>0?'KeyS':'KeyW');if(next.size)next.add('AltLeft')}
       for(const k of held)if(!next.has(k))press(k,'keyup');for(const k of next)if(!held.has(k))press(k,'keydown');held=next;requestAnimationFrame(frame)
     }
     requestAnimationFrame(frame)
   }),phase)
   assert(advanced,'public movement did not complete time field '+phase)

 }
 await wait(()=>qa.operation.run.current()?.id==='atrium'&&!qa.operation.clockChallenge)
 const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 assert(saved.done.includes('hours'))
 assert.deepEqual(errors,[]);console.log('PASS actual seeded chapter: three in-world fields traversed through public movement input; completion and checkpoint; reduced-motion software fixture')
}catch(e){console.error('last state',await page?.evaluate(()=>({state:window.qa?.state,p:window.qa?.hero.p.toArray(),clock:window.qa?.operation.clockChallenge,current:window.qa?.operation.run.current()?.id})).catch(()=>null));throw e}finally{await browser?.close();await server.close()}
