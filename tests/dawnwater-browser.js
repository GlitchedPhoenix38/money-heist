// Actual WebGL scene and public movement/interaction controls at bounded
// placement fixtures. Does not claim a full walk from the original spawn.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {mkdir} from 'node:fs/promises'
import {campaign} from '../src/missions/campaign.js'
import {definitions} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'

const mode=process.argv[2]||'garden'
assert(['garden','pavilion'].includes(mode))
const stored=new Map([
 ['meridian.field.v1',JSON.stringify({print:2,tram:0,issue:0,completed:[],relayBest:22})],
 ['meridian.mission.v1.crimson-dawn.best','3210'],
 ['meridian.mission.v1.lantern-echo.best','4300']
])
globalThis.localStorage={getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,v)}
for(const def of definitions){
 const run=campaign(def)
 run.begin(0,{hp:145,slot:0,ammo:kits.map(k=>k.capacity)})
 run.save([0,.032,10],[['vale',1.36,0,4.6,.18]])
}
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page
const errors=[]
try{
 await server.listen()
 const software=process.env.PROFILE_SW==='1'
 const args=['--mute-audio',...(software?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote']:[])]
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
 page=await browser.newPage({viewport:{width:800,height:500}})
 page.setDefaultTimeout(90000)
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.on('requestfailed',r=>errors.push(r.url()))
 await page.addInitScript(({entries,software})=>{
   for(const [k,v] of entries)localStorage.setItem(k,v)
   if(software)localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0,shake:0}))
 },{entries:[...stored],software})
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
 const click=name=>page.getByRole('button',{name,exact:true}).click()
 const prompt=text=>wait(text=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes(text),text)
 const district=text=>wait(text=>document.querySelector('#place').textContent===text,text)
 const capture=async name=>{
   if(!process.env.QA_CAPTURE_DIR)return
   await mkdir(process.env.QA_CAPTURE_DIR,{recursive:true})
   await page.screenshot({path:process.env.QA_CAPTURE_DIR+'/'+name+'.png'})
 }
 async function place(x,z,yaw){
   // Placement only, not moving the hero during a keyboard traversal.
   await page.evaluate(({x,z,yaw})=>{
     qa.hero.reset();qa.hero.p.set(x,.09,z);qa.phys.reset(qa.hero.p)
     qa.camera.reset();qa.camera.face(yaw);qa.hero.rig.rotation.y=yaw+Math.PI
   },{x,z,yaw})
   await wait(()=>qa.hero.ground&&qa.state==='Game'&&!qa.operation.active)
 }
 async function walk(key,goal){
   await page.keyboard.down(key)
   try{await wait(goal)}finally{await page.keyboard.up(key)}
 }
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await wait(()=>window.qa&&document.querySelector('#load').hidden)
 await click('Free exploration');await wait(()=>qa.state==='Game')
 if(mode==='garden'){
   await place(36.8,7.75,-Math.PI/2)
   await capture('dawnwater-gate')
   await walk('w',()=>qa.hero.p.x>40)
   await district('Dawnwater Walk')
   await capture('dawnwater-garden')
   console.log('Crossed the former east boundary into Dawnwater Walk with keyboard movement')
   await place(41.15,4.45,0)
   await prompt('Read the river mosaic')
   await capture('dawnwater-mosaic')
   await page.keyboard.press('e');await prompt('DAWNWATER WALK · Every blue tile')
 }else{
   await place(44.8,13.95,-Math.PI/2)
   await walk('w',()=>qa.hero.p.x>47.6)
   await district('Glassleaf Pavilion')
   await capture('dawnwater-pavilion')
   await walk('w',()=>qa.hero.p.x>49.15)
   await prompt('Inspect the glassleaf sculpture')
   await capture('dawnwater-glassleaf')
   await page.keyboard.press('e');await prompt('GLASSLEAF PAVILION · Its bronze stems')
   await walk('s',()=>qa.hero.p.x<45.3)
   await district('Dawnwater Walk')
   console.log('Entered the pavilion, inspected the glassleaf sculpture and walked out')
 }
 assert.deepEqual(await page.evaluate(keys=>keys.map(k=>[k,localStorage.getItem(k)]),[...stored.keys()]),[...stored])
 assert.deepEqual(errors,[])
 console.log('PASS Dawnwater Walk '+mode+' — existing field and mission saves unchanged')
}catch(e){
 console.error('Last state',await page?.evaluate(()=>({state:window.qa?.state,point:window.qa?.hero?.p.toArray(),yaw:window.qa?.camera?.yaw,body:document.body.innerText.slice(0,1200)})).catch(()=>null),errors)
 throw e
}finally{try{await browser?.close()}finally{await server.close()}}
