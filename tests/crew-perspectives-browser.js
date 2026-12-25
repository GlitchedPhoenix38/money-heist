// Actual original crew transfers and role-specific notes at Lantern. Seed
// the real checkpoint, then use public movement/keyboard/native controls.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {definitions,brokenAllegianceDefinition as def} from '../src/missions/definitions.js'
import {crewData} from '../src/cast/roster.js'
import {kits} from '../src/training/config.js'
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
for(const d of definitions.slice(0,7)){const r=campaign(d);r.begin(0,{hp:d.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)});while(r.current()){const o=r.current();assert(o.type==='choice'?r.choose(o.id,o.options[0]):r.emit(o.type,o.id))}r.finish()}
const r=campaign(def);r.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
assert(r.emit('speak','brief'));assert(r.save([13,0.032,11.6],crewData.map(c=>[c.id,c.path[0][0],0,c.path[0][1],c.yaw])))
const key='meridian.mission.v1.'+def.id+'.checkpoint',initial=storage.get(key)
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page;const errors=[]
try{
 await server.listen();browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 page=await browser.newPage({viewport:{width:640,height:440},reducedMotion:'reduce'})
 page.setDefaultTimeout(90000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(entries=>{if(sessionStorage.getItem('perspective-seed'))return;sessionStorage.setItem('perspective-seed','1');for(const [k,v] of entries)localStorage.setItem(k,v);localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0,missionLevel:0}))},[...storage])
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await wait(()=>window.qa&&document.querySelector('#load').hidden)
 if(process.env.PERSPECTIVE_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 await page.getByRole('button',{name:'Continue story',exact:true}).click()
 await wait(()=>qa.operation.perspectiveActive&&document.querySelector('#distance').textContent.includes('Switch to Rook'))
 await page.evaluate(()=>window.originalWren=qa.hero.actor)
 await page.keyboard.press('e');assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),initial)
 await page.keyboard.press('x');await wait(()=>qa.hero.actor!==window.originalWren&&document.querySelector('#crewLabel').textContent.includes('ROOK'))
 await wait(()=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes('private note'))
 await page.keyboard.press('e');await page.getByRole('button',{name:'Tell Wren that nobody should lose a personal story.',exact:true}).click()
 await wait(()=>qa.operation.run.current()?.id==='sable'&&qa.hero.actor===window.originalWren)
 let ready=false
 for(let n=0;n<45;n++){
   const s=await page.evaluate(()=>({p:qa.hero.p.toArray(),yaw:qa.camera.yaw,ready:document.querySelector('#distance').textContent.includes('Switch to Sable')}))
   if(s.ready){ready=true;break}
   const dx=13.35-s.p[0],dz=10.3-s.p[2],x=dx*Math.cos(s.yaw)-dz*Math.sin(s.yaw),z=dx*Math.sin(s.yaw)+dz*Math.cos(s.yaw),keys=[]
   if(Math.abs(x)>.2)keys.push(x>0?'d':'a');if(Math.abs(z)>.2)keys.push(z>0?'s':'w')
   for(const k of keys)await page.keyboard.down(k);try{await page.waitForTimeout(120)}finally{for(const k of keys)await page.keyboard.up(k)}
 }
 assert(ready);await page.keyboard.press('x');await wait(()=>qa.hero.actor!==window.originalWren&&document.querySelector('#crewLabel').textContent.includes('SABLE'))
 await wait(()=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes('restoration sketch'))
 await page.keyboard.press('e');await page.getByRole('button',{name:'Explain why every artist’s attribution should survive.',exact:true}).click()
 await wait(()=>qa.operation.run.current()?.id==='promise'&&qa.hero.actor===window.originalWren)
 const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert(saved.done.includes('rook')&&saved.done.includes('sable'));assert.deepEqual(saved.choices,{})
 assert.deepEqual(errors,[]);console.log('PASS real public crew switching in two distinct perspective scenes, no Wren bypass, actual choices and Wren restored at checkpoint; seeded software fixture')
}catch(e){console.error('last state',await page?.evaluate(()=>({state:window.qa?.state,p:window.qa?.hero.p.toArray(),current:window.qa?.operation.run.current()?.id,hint:document.querySelector('#distance')?.textContent,prompt:document.querySelector('#prompt')?.textContent})).catch(()=>null));throw e}finally{await browser?.close();await server.close()}
