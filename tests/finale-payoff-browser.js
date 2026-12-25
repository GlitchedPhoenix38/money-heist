// Seed a legacy remote district checkpoint and play the compact recap.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {definitions,finalHeistDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
for(const d of definitions.slice(0,11)){const r=campaign(d);r.begin(0,{hp:d.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)});while(r.current()){const o=r.current();assert(o.type==='choice'?r.choose(o.id,o.options[0]):r.emit(o.type,o.id))}r.finish()}
const r=campaign(def);r.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
while(r.current().id!=='hours'){const o=r.current();assert(o.type==='choice'?r.choose(o.id,'shared'):r.emit(o.type,o.id))}
assert(r.save([-42,0,-10],[['vale',9.94,0,11.42,0],...r.castPositions]))
const key='meridian.mission.v1.'+def.id+'.checkpoint',initial=storage.get(key)
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page;const errors=[]
try{
 await server.listen();browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 page=await browser.newPage({viewport:{width:640,height:440},reducedMotion:'reduce'})
 page.setDefaultTimeout(90000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(entries=>{if(sessionStorage.getItem('finale-seed'))return;sessionStorage.setItem('finale-seed','1');for(const [k,v] of entries)localStorage.setItem(k,v);localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0,missionLevel:0}))},[...storage])
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await wait(()=>window.qa&&document.querySelector('#load').hidden)
 if(process.env.FINALE_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 await page.getByRole('button',{name:'Continue story',exact:true}).click()


 await wait(()=>qa.operation.run.current()?.id==='hours'&&qa.hero.p.x>8&&qa.hero.p.x<15)
 const checkpoint=await page.evaluate(k=>localStorage.getItem(k),key)
 assert.equal(checkpoint,initial,'old location migration does not rewrite the save before progress')
 // Approach the optional donated almanac through the actual Lantern aisle.
 const move=async(at,condition)=>{
   const reached=await page.evaluate(({at,condition})=>new Promise(resolve=>{
     function input(code,type){window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}))}
     let held=new Set(),started=performance.now()
     function frame(){const s=qa.hero.p,yaw=qa.camera.yaw,dx=at[0]-s.x,dz=at[2]-s.z,x=dx*Math.cos(yaw)-dz*Math.sin(yaw),z=dx*Math.sin(yaw)+dz*Math.cos(yaw)
       const prompt=document.querySelector('#prompt'),done=!prompt.hidden&&prompt.textContent.includes(condition)
       if(done||performance.now()-started>90000){for(const k of held)input(k,'keyup');resolve(done);return}
       const next=new Set();if(Math.abs(x)>.15)next.add(x>0?'KeyD':'KeyA');if(Math.abs(z)>.15)next.add(z>0?'KeyS':'KeyW')
       for(const k of held)if(!next.has(k))input(k,'keyup');for(const k of next)if(!held.has(k))input(k,'keydown');held=next;requestAnimationFrame(frame)
     }
     requestAnimationFrame(frame)
   }),{at,condition})
   assert(reached,'public approach '+condition)
 }
 await move([10.05,0,12.6],'almanac')
 await page.keyboard.press('e');await wait(()=>qa.operation.run.data.done.includes('shared-clue'))
 await move([10.7,0,12.3],'recovered city memories')
 await page.keyboard.press('e');await wait(()=>qa.operation.filming&&document.querySelector('#film').dataset.film==='finale-recap')
 const partial=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert(!partial.done.includes('hours'))
 await page.keyboard.press('Space');await wait(()=>['observatory','upper-puzzle'].includes(qa.operation.run.current()?.id)&&!qa.operation.filming)
 const complete=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 for(const id of ['shared-clue','hours','workshop','terminal'])assert(complete.done.includes(id))
 assert.equal(complete.choices['final-promise'],'shared');assert.deepEqual(errors,[])
 console.log('PASS actual finale montage: old district resume relocated safely, optional almanac collected, one recap cutscene and skip advances three legacy IDs; exact save')
}catch(e){console.error('last state',await page?.evaluate(()=>({state:window.qa?.state,p:window.qa?.hero.p.toArray(),current:window.qa?.operation.run.current()?.id,prompt:document.querySelector('#prompt')?.textContent})).catch(()=>null));throw e}finally{await browser?.close();await server.close()}
