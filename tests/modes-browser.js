// Public controls on a real dev boot. A valid v1 profile, never a player's storage.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {definitions} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'

const profile=new Map()
globalThis.localStorage={getItem:key=>profile.get(key)??null,setItem:(key,value)=>profile.set(key,String(value))}
const dawn=definitions[0],run=campaign(dawn)
run.begin(0,{hp:dawn.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
assert(run.emit('speak','vale'))
assert(run.save([1.36,.032,4.6],[['vale',1.36,0,4.6,0]]))
profile.set('meridian.mission.selection.v1',dawn.id)
profile.set('meridian.first-tutorial.v1','complete')
profile.set('meridian-settings','{ "quality":0, "scale":0.5, "volume":0, "density":0, "shadow":0 }')
profile.set('meridian.story.v1','{"version":99}')
profile.set('meridian.foundry.v1','{"version":1,"records":{}}')
profile.set('other-app','unrelated')
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser
const errors=[]
try{
 await server.listen()
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 const page=await browser.newPage({viewport:{width:740,height:480}})
 page.setDefaultTimeout(120000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('requestfailed',r=>errors.push(r.url()))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(entries=>{
   for(const [key,value] of entries)localStorage.setItem(key,value)
   window.readyCount=0
   document.addEventListener('meridian:ready',()=>readyCount++)
 },[...profile])
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await page.waitForFunction(()=>window.qa&&document.querySelector('#load').hidden)
 const checkProfile=async()=>assert.deepEqual(await page.evaluate(()=>({...localStorage})),Object.fromEntries(profile))
 await checkProfile()
 assert.equal(await page.evaluate(()=>readyCount),1)
 assert.equal(await page.locator('#performanceStats,#gameRoot>canvas[data-draws]').count(),0,'ordinary boot must leave diagnostics off')
 assert.deepEqual(await page.locator('nav button').allTextContents(),['Continue story','Continue','Play mission','Mission selection','Campaign archive','Free exploration','Lantern safehouse','Training facility','Settings','Controls','Credits'])
 console.log('PASS legacy boot, exact Home routes and unchanged saved profile')
 await page.evaluate(logicOnly=>{
   const {v,phys,cast}=qa
   window.initial={v,phys,cast,draws:0,released:[]}
   if(logicOnly){v.renderer.render=()=>{};cast.photo=()=>''}
   const render=v.render
   v.render=(...args)=>{initial.draws++;return render(...args)}
   for(const name of ['v','phys','cast','operation','tutorial']){
     const obj=qa[name],dispose=obj.dispose
     obj.dispose=()=>{initial.released.push(name);dispose.call(obj)}
   }
 },process.env.STORY_ACCEPTANCE_LOGIC_ONLY==='1')
 const click=name=>page.getByRole('button',{name,exact:true}).click()
 const checkOwner=async()=>assert.deepEqual(await page.evaluate(async()=>{
   const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve))
   await tick()
   const before=initial.draws
   await tick()
   return [initial.draws-before,qa.v===initial.v,qa.phys===initial.phys,qa.cast===initial.cast,document.querySelectorAll('#gameRoot>canvas').length,readyCount]
 }),[1,true,true,true,1,1])
 for(let i=0;i<20;i++){
   if(i%3===0){
     await click('Training facility')
     await click('Start training')
     assert(await page.evaluate(()=>qa.sim.active&&!qa.operation.active))
   }else if(i%3===1){
     await click('Free exploration')
     assert(await page.evaluate(()=>qa.state==='Game'&&!qa.sim.active&&!qa.operation.active))
   }else{
     await click('Continue story')
     assert(await page.evaluate(()=>qa.operation.active&&qa.operation.run.current()?.id==='atrium'))
   }
   await checkOwner()
   await page.keyboard.press('Escape')
   await click('Main menu')
   assert(await page.evaluate(()=>qa.state==='Home'&&document.activeElement===document.querySelector('nav button')))
   await checkProfile()
 }
 console.log('PASS 20 training, exploration and checkpoint round trips, one renderer loop, same physics and cast, Home focus and save bytes')
 await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})))
 await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})))
 await checkOwner()
 assert.deepEqual(await page.evaluate(()=>initial.released),[])
 const result=await page.evaluate(async()=>{
   for(let i=0;i<2;i++)window.dispatchEvent(new PageTransitionEvent('pagehide'))
   const before=initial.draws
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   return [initial.released.sort(),initial.draws-before]
 })
 assert.deepEqual(result,[['cast','operation','phys','tutorial','v'],0])
 await checkProfile()
 assert.equal(await page.locator('#gameRoot>canvas,#touchPad,#rotationNotice,#operation,#film,#radio,#combat,#social,#challenge,#storyHint,#tutorialInstruction').count(),0)
 assert.equal(await page.evaluate(()=>!!window.qa),false)
 assert.deepEqual(errors,[])
 console.log('PASS cached page return, one final disposal, loop cancelled, no browser errors')
}finally{await browser?.close();await server.close()}
