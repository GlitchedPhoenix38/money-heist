// Seeded legacy seal with a storage write fault: real game and public buttons.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {dawnDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const store=new Map()
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
const run=campaign(def)
run.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
while(run.current().id!=='seal'){const o=run.current();assert(run.emit(o.type,o.id))}
assert(run.save([0,-4.468,-41.45],[['vale',1.36,0,4.6,0]]))
const key='meridian.mission.v1.crimson-dawn',bytes=store.get(key+'.checkpoint')
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser
try{
 await server.listen()
 browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),args:['--mute-audio','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote']})
 const page=await browser.newPage({viewport:{width:780,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'reduce'})
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.setDefaultTimeout(90000)
 await page.addInitScript(({key,bytes})=>{
   if(sessionStorage.getItem('h04-seed'))return
   sessionStorage.setItem('h04-seed','1')
   localStorage.setItem(key+'.checkpoint',bytes)
   localStorage.setItem('meridian.first-tutorial.v1','complete')
   localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0,missionLevel:2}))
   const write=Storage.prototype.setItem
   Storage.prototype.setItem=function(k,v){if(k===key+'.best')throw new DOMException('Injected quota failure','QuotaExceededError');return write.call(this,k,v)}
 },{key,bytes})
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
 const button=name=>page.getByRole('button',{name,exact:true})
 const ready=async()=>{
   await wait(()=>window.qa&&document.querySelector('#load').hidden)
   if(process.env.STORY_ACCEPTANCE_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 }
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test');await ready()
 await button('Continue story').tap()
 await page.locator('#film[data-film="finale"]').waitFor();await button('Skip').tap()
 await wait(()=>qa.state==='Mission completed'&&qa.operation.run.recoveryPending)
 assert.equal(await page.evaluate(k=>localStorage.getItem(k+'.checkpoint'),key),bytes)
 assert.equal(await page.evaluate(k=>localStorage.getItem(k+'.best'),key),null)
 assert.match(await page.locator('nav').innerText(),/Completion recovery pending/i)
 assert.equal(await button('Continue story').count(),0)
 assert.equal(await button('Replay mission').count(),0)
 assert(await button('Main menu').evaluate(el=>el===document.activeElement))
 const warning=await page.locator('nav [role=status]').boundingBox();assert(warning&&warning.y<390&&warning.y+warning.height>0,'recovery warning is initially visible')
 if(process.env.H04_CAPTURE)await page.screenshot({path:process.env.H04_CAPTURE})
 await page.reload();await ready()
 const recovered=await page.evaluate(k=>({best:JSON.parse(localStorage.getItem(k+'.best')),checkpoint:localStorage.getItem(k+'.checkpoint'),journal:localStorage.getItem(k+'.finish.v1'),claims:JSON.parse(localStorage.getItem('meridian.rewards.v1')).claims}),key)
 assert(recovered.best>0);assert.equal(recovered.checkpoint,'null');assert.equal(recovered.journal,'null')
 assert.deepEqual(recovered.claims,['crimson-dawn'])
 await button('Continue story').tap()
 await wait(()=>qa.state==='Game'&&qa.operation.run.def.id==='lantern-echo')
 assert.deepEqual(errors,[])
 console.log('PASS touch seed: best-write quota fault retains checkpoint and warns; reload reconciles once and Continue Story reaches Lantern Echo')
}finally{await browser?.close();await server.close()}
