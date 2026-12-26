// H03 integration proof. Real public buttons at a seeded seal checkpoint;
// optional logic-only redraw suppression makes this reproducible on software GL.
// Not a full human playthrough, physical phone test or graphics benchmark.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {dawnDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'

const storage=new Map()
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const run=campaign(def)
run.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
while(run.current().id!=='seal'){const o=run.current();assert(run.emit(o.type,o.id))}
assert(run.save([0,-4.468,-41.45],[['vale',1.36,0,4.6,0]]))
const checkpoint=storage.get('meridian.mission.v1.crimson-dawn.checkpoint')
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser
try{
 await server.listen()
 browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),
   args:['--mute-audio','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote']})
 for(const intent of ['story','standalone','replay']){
   const page=await browser.newPage({viewport:{width:780,height:390},deviceScaleFactor:2,hasTouch:true,isMobile:true,reducedMotion:'reduce'})
   try{
     page.setDefaultTimeout(90000)
     const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
     await page.addInitScript(checkpoint=>{
       if(sessionStorage.getItem('h03-seed'))return
       sessionStorage.setItem('h03-seed','1')
       localStorage.setItem('meridian.mission.v1.crimson-dawn.checkpoint',checkpoint)
       localStorage.setItem('meridian.first-tutorial.v1','complete')
       localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0,missionLevel:2}))
     },checkpoint)
     const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
     const button=name=>page.getByRole('button',{name,exact:true})
     await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
     await wait(()=>window.qa&&document.querySelector('#load').hidden)
     if(process.env.STORY_ACCEPTANCE_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
     await button(intent==='story'?'Continue story':'Continue').tap()
     await page.locator('#film[data-film="finale"]').waitFor()
     await button('Skip').tap()
     if(intent==='story'){
       await wait(()=>qa.state==='Game'&&qa.operation.run.def.id==='lantern-echo'&&qa.operation.continuous)
       assert.equal(await page.evaluate(()=>qa.operation.run.data.level),0)
       console.log('PASS touch Continue story -> Lantern Echo; restored Easy despite configured start')
     }else{
       await wait(()=>qa.state==='Mission completed'&&qa.operation.run.def.id==='crimson-dawn'&&!qa.operation.continuous)
       assert(await page.evaluate(()=>qa.operation.entries.find(e=>e.def.id==='lantern-echo').available))
       const forward=button('Continue story')
       assert(await forward.evaluate(el=>el===document.activeElement))
       for(const action of [forward,button('Replay mission'),button('Main menu')]){
         const box=await action.boundingBox()
         assert(box&&box.y>=0&&box.y+box.height<=390,'result action above fold')
       }
       assert.equal(await page.locator('nav details').evaluate(el=>el.open),false)
       await page.locator('nav summary').tap()
       assert.match(await page.locator('nav details').innerText(),/Personal best/)
       if(intent==='standalone'){
         const starts=await forward.evaluate(el=>{
           let calls=0
           const start=qa.operation.startStory
           qa.operation.startStory=(...args)=>{calls++;return start(...args)}
           try{el.click();el.click();return calls}finally{qa.operation.startStory=start}
         })
         assert.equal(starts,1,'repeated activation launches exactly one chapter')
         await wait(()=>qa.state==='Game'&&qa.operation.run.def.id==='lantern-echo'&&qa.operation.continuous)
         assert.equal(await page.evaluate(()=>qa.operation.run.data.level),0)
         console.log('PASS standalone result -> focused Continue story -> Lantern Echo')
       }else{
         await button('Replay mission').scrollIntoViewIfNeeded()
         await button('Replay mission').tap()
         await wait(()=>qa.state==='Game'&&qa.operation.run.def.id==='crimson-dawn'&&!qa.operation.continuous&&qa.operation.run.replaying&&qa.operation.filming)
         assert.equal(await page.evaluate(()=>qa.operation.run.data.level),0)
         await page.keyboard.press('Escape')
         await button('Restart mission').tap()
         assert(await page.evaluate(()=>qa.operation.run.replaying&&!qa.operation.continuous))
         await page.keyboard.press('Escape')
         await button('Main menu').tap()
         await page.reload()
         await wait(()=>window.qa&&document.querySelector('#load').hidden)
         if(process.env.STORY_ACCEPTANCE_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
         await button('Mission selection').tap()
         await button('Resume replay').tap()
         assert(await page.evaluate(()=>qa.operation.run.replaying&&!qa.operation.continuous&&qa.operation.run.data.level===0))
         console.log('PASS touch Continue -> standalone result -> selected Crimson Dawn replay; Lantern Echo unlocked')
       }
     }
     assert.deepEqual(errors,[])
   }finally{await page.close()}
 }
}finally{await browser?.close();await server.close()}
