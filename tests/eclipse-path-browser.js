// Seed the old core checkpoint and walk the chosen illuminated ribbons.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {definitions,eclipseDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
for(const d of definitions.slice(0,10)){const r=campaign(d);r.begin(0,{hp:d.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)});while(r.current()){const o=r.current();assert(o.type==='choice'?r.choose(o.id,o.options[0]):r.emit(o.type,o.id))}r.finish()}
const r=campaign(def);r.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
while(r.current().id!=='core'){const o=r.current();assert(o.type==='choice'?r.choose(o.id,'light'):r.emit(o.type,o.id))}
assert(r.save([-31.4,-4.468,-37.5],[['vale',9.94,0,11.42,0],...r.castPositions]))
const key='meridian.mission.v1.'+def.id+'.checkpoint'
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page;const errors=[]
try{
 await server.listen();browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 page=await browser.newPage({viewport:{width:640,height:440},reducedMotion:'reduce'})
 page.setDefaultTimeout(90000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(entries=>{if(sessionStorage.getItem('eclipse-seed'))return;sessionStorage.setItem('eclipse-seed','1');for(const [k,v] of entries)localStorage.setItem(k,v);localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0,missionLevel:0}))},[...storage])
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await wait(()=>window.qa&&document.querySelector('#load').hidden)
 if(process.env.ECLIPSE_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 await page.getByRole('button',{name:'Continue story',exact:true}).click()


 await wait(()=>qa.operation.run.current()?.id==='core'&&qa.operation.eclipsePath?.armed&&!document.querySelector('#prompt').hidden)
 const saved=await page.evaluate(k=>localStorage.getItem(k),key)
 const initial=await page.evaluate(()=>qa.operation.eclipsePath.lane)
 await page.keyboard.press('e');await wait(lane=>qa.operation.eclipsePath?.lane!==lane,initial)
 for(let step=0;step<4;step++){
   await wait(()=>qa.operation.eclipsePath?.armed)
   const s=await page.evaluate(()=>({p:qa.hero.p.toArray(),yaw:qa.camera.yaw,path:qa.operation.eclipsePath}))
   const dx=s.path.at[0]-s.p[0],dz=s.path.at[2]-s.p[2],x=dx*Math.cos(s.yaw)-dz*Math.sin(s.yaw),z=dx*Math.sin(s.yaw)+dz*Math.cos(s.yaw)
   const k=Math.abs(x)>Math.abs(z)?x>0?'d':'a':z>0?'s':'w'
   console.log('Following ribbon',s.path.stage,s.path.next,k)
   // Dispatch ordinary game keyboard events. Release on the same animation
   // frame as a reached corner, avoiding software-browser polling overshoot.
   const code='Key'+k.toUpperCase()
   await page.evaluate(({code,stage,next})=>new Promise((resolve,reject)=>{
     window.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}))
     const started=performance.now()
     function frame(){
       const s=qa.operation.eclipsePath
       if(!s||s.stage!==stage||s.next!==next||!s.armed||performance.now()-started>90000){
         window.dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true}))
         if(s&&s.stage===stage&&s.next===next)reject(Error('Ribbon did not advance'))
         else resolve()
       }else requestAnimationFrame(frame)
     }
     requestAnimationFrame(frame)
   }),{code,stage:s.path.stage,next:s.path.next})

 }
 await wait(()=>qa.operation.run.current()?.id==='restore'&&!qa.operation.eclipsePath)
 const completed=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert(completed.done.includes('core'));assert.notEqual(JSON.stringify(completed),saved)
 assert.deepEqual(errors,[]);console.log('PASS actual eclipse path: E changes ribbon; public movement follows both full routes and exact checkpoint; seeded software fixture')
}catch(e){console.error('last state',await page?.evaluate(()=>({state:window.qa?.state,path:window.qa?.operation.eclipsePath,p:window.qa?.hero.p.toArray(),current:window.qa?.operation.run.current()?.id})).catch(()=>null));throw e}finally{await browser?.close();await server.close()}
