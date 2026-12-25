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
assert(r.save([-17.7,-4.468,-36.6],[['vale',9.94,0,11.42,0],...r.castPositions]))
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
 const walk=async(at,condition)=>{
   let ready=false
   for(let step=0;step<90;step++){
     if(await page.evaluate(condition))return
     const s=await page.evaluate(()=>({p:qa.hero.p.toArray(),yaw:qa.camera.yaw,role:document.querySelector('#crewLabel').textContent,assembly:qa.operation.researchAssembly}));if(step%10===0)console.log('Moving',s.p,s.role,s.assembly?.carrying)
     const dx=at[0]-s.p[0],dz=at[2]-s.p[2],x=dx*Math.cos(s.yaw)-dz*Math.sin(s.yaw),z=dx*Math.sin(s.yaw)+dz*Math.cos(s.yaw)
     const controls=[];if(Math.abs(x)>.15)controls.push(x>0?'d':'a');if(Math.abs(z)>.15)controls.push(z>0?'s':'w')
     for(const k of controls)await page.keyboard.down(k)
     try{await page.waitForTimeout(120)}finally{for(const k of controls)await page.keyboard.up(k)}
   }
   assert.fail('Public movement did not reach '+at)
 }
 await wait(()=>document.querySelector('#distance').textContent.includes('Switch to Lumen'))
 await page.keyboard.press('x');await wait(()=>qa.hero.actor!==window.originalWren&&document.querySelector('#crewLabel').textContent.includes('LUMEN'));console.log('Lumen switched')
 await wait(()=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes('Carry Optical'))
 await page.keyboard.press('e');await wait(()=>qa.operation.researchAssembly?.carrying);console.log('Carrying piece')
 await walk([-19.2,-4.5,-35.6],()=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes('Install Optical'))
 await page.keyboard.press('e');await wait(()=>qa.operation.researchAssembly?.index===1&&qa.hero.actor===window.originalWren);console.log('Prism installed')
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),initial)
 await walk([-19.6,-4.5,-34.4],()=>document.querySelector('#distance').textContent.includes('Switch to Sable'))
 await page.keyboard.press('x');await wait(()=>qa.hero.actor!==window.originalWren&&document.querySelector('#crewLabel').textContent.includes('SABLE'));console.log('Sable switched')
 await wait(()=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes('Carry Story'))
 await page.keyboard.press('e');await wait(()=>qa.operation.researchAssembly?.carrying);console.log('Carrying piece')
 await walk([-19.2,-4.5,-35.6],()=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes('Install Story'))
 await page.keyboard.press('e');await wait(()=>qa.operation.researchAssembly?.index===2&&qa.hero.actor===window.originalWren);console.log('Frame installed')
 await walk([-19.2,-4.5,-35.6],()=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes('Join the artwork'))
 await page.keyboard.press('e');await wait(()=>qa.operation.run.current()?.id==='archive-choice'&&qa.hero.actor===window.originalWren)
 const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert(saved.done.includes('paired'));assert(saved.position[1]<-4)
 assert.deepEqual(errors,[]);console.log('PASS actual assembly: two public crew switches, carrying via movement, separate installations, Wren joins and exact checkpoint; seeded software fixture')
}catch(e){console.error('last state',await page?.evaluate(()=>({state:window.qa?.state,assembly:window.qa?.operation.researchAssembly,p:window.qa?.hero.p.toArray(),hint:document.querySelector('#distance')?.textContent,current:window.qa?.operation.run.current()?.id})).catch(()=>null));throw e}finally{await browser?.close();await server.close()}
