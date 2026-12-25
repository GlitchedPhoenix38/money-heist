// Actual seeded research lab, public role swaps and carrying. No placement after load.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {definitions,architectDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
for(const d of definitions.slice(0,9)){const r=campaign(d);r.begin(0,{hp:d.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)});while(r.current()){const o=r.current();assert(o.type==='choice'?r.choose(o.id,o.options[0]):r.emit(o.type,o.id))}r.finish()}
const r=campaign(def);r.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
while(r.current().id!=='paired'){const o=r.current();assert(o.type==='choice'?r.choose(o.id,'sky'):r.emit(o.type,o.id))}
assert(r.save([-16.6,-4.468,-37.4],[['vale',9.94,0,11.42,0],...r.castPositions]))
const key='meridian.mission.v1.'+def.id+'.checkpoint',initial=storage.get(key)
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page;const errors=[]
try{
 await server.listen();browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 page=await browser.newPage({viewport:{width:640,height:440},reducedMotion:'reduce'})
 page.setDefaultTimeout(90000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(entries=>{if(sessionStorage.getItem('assembly-seed'))return;sessionStorage.setItem('assembly-seed','1');for(const [k,v] of entries)localStorage.setItem(k,v);localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0,missionLevel:0}))},[...storage])
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await wait(()=>window.qa&&document.querySelector('#load').hidden)
 if(process.env.ASSEMBLY_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 await page.getByRole('button',{name:'Continue story',exact:true}).click()

 await wait(()=>qa.operation.researchAssembly?.index===0);console.log('Loaded laboratory')
 await page.evaluate(()=>window.originalWren=qa.hero.actor)
 const walk=async(at,kind,label)=>{
   const reached=await page.evaluate(({at,kind,label})=>new Promise(resolve=>{
     const press=(code,type)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}))
     let held=new Set(),start=performance.now()
     function frame(){
       const prompt=document.querySelector('#prompt'),hint=document.querySelector('#distance')
       const match=kind==='switch'?hint.textContent.includes(label):!prompt.hidden&&prompt.textContent.includes(label)
       if(match||performance.now()-start>90000){for(const k of held)press(k,'keyup');resolve(match);return}
       const p=qa.hero.p,yaw=qa.camera.yaw,dx=at[0]-p.x,dz=at[2]-p.z,x=dx*Math.cos(yaw)-dz*Math.sin(yaw),z=dx*Math.sin(yaw)+dz*Math.cos(yaw)
       const next=new Set();if(Math.abs(x)>.15)next.add(x>0?'KeyD':'KeyA');if(Math.abs(z)>.15)next.add(z>0?'KeyS':'KeyW')
       if(next.size)next.add('AltLeft')
       for(const k of held)if(!next.has(k))press(k,'keyup');for(const k of next)if(!held.has(k))press(k,'keydown');held=next;requestAnimationFrame(frame)
     }
     requestAnimationFrame(frame)
   }),{at,kind,label})
   assert(reached,'Public movement to '+label)
 }
 await wait(()=>document.querySelector('#distance').textContent.includes('Switch to Lumen'))
 await page.keyboard.press('x');await wait(()=>qa.hero.actor!==window.originalWren&&document.querySelector('#crewLabel').textContent.includes('LUMEN'));console.log('Lumen switched')
 await wait(()=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes('Carry Optical'))
 await page.keyboard.press('e');await wait(()=>qa.operation.researchAssembly?.carrying);console.log('Carrying piece')
 await walk([-19.2,-4.5,-35.6],'prompt','Install Optical')
 await page.keyboard.press('e');await wait(()=>qa.operation.researchAssembly?.index===1&&qa.hero.actor===window.originalWren);console.log('Prism installed')
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),initial)
 await walk([-19.5,-4.5,-34.8],'switch','Switch to Sable')
 await page.keyboard.press('x');await wait(()=>qa.hero.actor!==window.originalWren&&document.querySelector('#crewLabel').textContent.includes('SABLE'));console.log('Sable switched')
 await wait(()=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes('Carry Story'))
 await page.keyboard.press('e');await wait(()=>qa.operation.researchAssembly?.carrying);console.log('Carrying piece')
 await walk([-19.2,-4.5,-35.6],'prompt','Install Story')
 await page.keyboard.press('e');await wait(()=>qa.operation.researchAssembly?.index===2&&qa.hero.actor===window.originalWren);console.log('Frame installed')
 await walk([-19.2,-4.5,-35.6],'prompt','Join the artwork')
 await page.keyboard.press('e');await wait(()=>qa.operation.run.current()?.id==='archive-choice'&&qa.hero.actor===window.originalWren)
 const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert(saved.done.includes('paired'));assert(saved.position[1]<-4)
 assert.deepEqual(errors,[]);console.log('PASS actual assembly: two public crew switches, carrying via movement, separate installations, Wren joins and exact checkpoint; seeded software fixture')
}catch(e){console.error('last state',await page?.evaluate(()=>({state:window.qa?.state,assembly:window.qa?.operation.researchAssembly,p:window.qa?.hero.p.toArray(),hint:document.querySelector('#distance')?.textContent,current:window.qa?.operation.run.current()?.id})).catch(()=>null));throw e}finally{await browser?.close();await server.close()}
