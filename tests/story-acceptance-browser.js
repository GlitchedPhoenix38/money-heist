// Real browser opening and end-of-story smoke, using only public input.
// Seeded ending is explicit; not a full human campaign playthrough.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {definitions,finalHeistDefinition as def} from '../src/missions/definitions.js'
import {operationHistory} from '../src/missions/operation-history.js'
import {kits} from '../src/training/config.js'
const mode=process.argv[2]??'opening';assert(['opening','shared','personal','replay'].includes(mode))
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
if(mode==='replay'){
 const d=definitions[0],r=campaign(d);r.begin(0,{hp:d.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)});assert(r.emit('speak','vale'));assert(r.save([1.36,.032,4.6],[['vale',1.36,0,4.6,0]]))
}else if(mode!=='opening'){
 const history=operationHistory(definitions)
 for(const d of definitions.slice(0,11)){
   const r=campaign(d);r.begin(0,{hp:d.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
   while(r.current()){const o=r.current();assert(o.type==='choice'?r.choose(o.id,o.options[0]):r.emit(o.type,o.id))}
   assert(r.finish());history.completed(r,true)
 }
 const r=campaign(def);r.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
 while(r.current().id!=='echo'){const o=r.current();assert(o.type==='choice'?r.choose(o.id,mode):r.emit(o.type,o.id))}
 assert(r.save([-33.8,-4.468,-36.6],[['vale',9.94,0,11.42,0],...r.castPositions]))
}
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page;const errors=[]
try{
 await server.listen();browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 page=await browser.newPage({viewport:process.env.ORIENTATION_DESKTOP==='1'?{width:440,height:640}:{width:640,height:440},reducedMotion:'reduce',...(process.env.STORY_TOUCH==='1'?{hasTouch:true,isMobile:true}:{})})
 page.setDefaultTimeout(90000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(entries=>{if(sessionStorage.getItem('acceptance-seed'))return;sessionStorage.setItem('acceptance-seed','1');for(const [k,v] of entries)localStorage.setItem(k,v);localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0,missionLevel:0,guides:1}))},[...storage])
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
 const walk=async(at,goal)=>{
   const reached=await page.evaluate(({at,goal})=>new Promise(resolve=>{
     const press=(code,type)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}))
     let held=new Set(),start=performance.now()
     function frame(){
       const prompt=document.querySelector('#prompt'),done=goal==='finale'?qa.operation.filming:!prompt.hidden&&prompt.textContent.includes(goal)
       if(done||performance.now()-start>90000){for(const k of held)press(k,'keyup');resolve(done);return}
       const p=qa.hero.p,yaw=qa.camera.yaw,dx=at[0]-p.x,dz=at[2]-p.z,x=dx*Math.cos(yaw)-dz*Math.sin(yaw),z=dx*Math.sin(yaw)+dz*Math.cos(yaw)
       const next=new Set();if(Math.abs(x)>.15)next.add(x>0?'KeyD':'KeyA');if(Math.abs(z)>.15)next.add(z>0?'KeyS':'KeyW')
       for(const k of held)if(!next.has(k))press(k,'keyup');for(const k of next)if(!held.has(k))press(k,'keydown');held=next;requestAnimationFrame(frame)
     }
     requestAnimationFrame(frame)
   }),{at,goal})
   assert(reached,'public approach '+goal)
 }
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await wait(()=>window.qa&&document.querySelector('#load').hidden)
 if(process.env.ORIENTATION_DESKTOP==='1'){
   assert.equal(await page.locator('#rotationNotice').isHidden(),true,'desktop portrait viewport must not block game')
   await page.setViewportSize({width:640,height:440});console.log('PASS desktop narrow portrait does not trigger phone gate')
 }
 if(process.env.STORY_ACCEPTANCE_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 if(mode==='replay'){
   const key='meridian.mission.v1.crimson-dawn.checkpoint',before=await page.evaluate(k=>localStorage.getItem(k),key)
   await page.getByRole('button',{name:'Controls',exact:true}).click()
   await page.getByRole('button',{name:'Replay first-play tutorial',exact:true}).click();await wait(()=>qa.tutorial.active&&qa.tutorial.state.step===0)
   await page.reload();await wait(()=>window.qa&&document.querySelector('#load').hidden)
   if(process.env.STORY_ACCEPTANCE_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
   assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),before)
   await page.getByRole('button',{name:'Controls',exact:true}).click()
   await page.getByRole('button',{name:'Replay first-play tutorial',exact:true}).click();await wait(()=>qa.tutorial.active)
   await page.keyboard.press('Escape');await page.getByRole('button',{name:'Skip tutorial',exact:true}).click();await wait(()=>qa.state==='Home'&&!qa.tutorial.active)
   assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),before)
   await page.getByRole('button',{name:'Continue story',exact:true}).click();await wait(()=>qa.operation.run.current()?.id==='atrium'&&!qa.tutorial.active)
   assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),before)
   console.log('PASS tutorial replay, reload and skip preserve active campaign and bypass onboarding on Continue Story')
 }else if(mode==='opening'){
   await page.getByRole('button',{name:'Play story',exact:true}).click()
   await wait(()=>qa.tutorial?.active&&qa.tutorial.state.step===0)
   assert.match(await page.locator('#tutorialInstruction').innerText(),/mouse|Drag/i)
   // The accessible arrow-key camera action invokes real look movement.
   await page.keyboard.press('ArrowLeft');await wait(()=>qa.tutorial.state?.step===1)
   await walk([0,0,7.1],'Activate practice light')
   if(process.env.STORY_TOUCH==='1')await page.getByRole('button',{name:'Use',exact:true}).tap()
   else await page.keyboard.press('e')
   await wait(()=>qa.tutorial.state?.step===3)
   if(process.env.STORY_TOUCH==='1')await page.getByRole('button',{name:'Jump',exact:true}).tap()
   else await page.keyboard.press('Space')
   await wait(()=>qa.tutorial.state?.step===4)
   await walk([0,0,7.1],'Begin Crimson Dawn')
   if(process.env.STORY_TOUCH==='1')await page.getByRole('button',{name:'Use',exact:true}).tap()
   else await page.keyboard.press('e')
   await wait(()=>!qa.tutorial.active&&qa.operation.active)
   assert.equal(await page.evaluate(()=>localStorage.getItem('meridian.first-tutorial.v1')),'complete')
   await page.locator('#film[data-film="briefing"]').waitFor();await page.keyboard.press('Space')
   await page.locator('#film[data-film="arrival"]').waitFor();await page.keyboard.press('Space')
   await wait(()=>qa.operation.run.current()?.id==='vale'&&!document.querySelector('#storyHint').hidden)
   const text=await page.locator('#storyHint').innerText();assert.match(text,/WASD|Joystick/)
   await walk([1.36,0,4.6],'Speak with Vale')
   if(process.env.STORY_TOUCH==='1'){assert.match(text,/Joystick/);assert.match(await page.locator('#prompt').innerText(),/USE/);await page.getByRole('button',{name:'Use',exact:true}).tap()}else await page.keyboard.press('e')
   await wait(()=>qa.operation.run.current()?.id==='atrium'&&document.querySelector('#storyHint').textContent.includes('Vale'))
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('meridian.mission.v1.crimson-dawn.checkpoint')))
   assert(saved.done.includes('vale'))
   if(process.env.TUTORIAL_REPLAY==='1'){
     const key='meridian.mission.v1.crimson-dawn.checkpoint',before=await page.evaluate(k=>localStorage.getItem(k),key)
     await page.keyboard.press('Escape');await page.getByRole('button',{name:'Main menu',exact:true}).click()
     await page.getByRole('button',{name:'Controls',exact:true}).click()
     await page.getByRole('button',{name:'Replay first-play tutorial',exact:true}).click();await wait(()=>qa.tutorial.active&&qa.tutorial.state.step===0)
     await page.keyboard.press('Escape');await page.getByRole('button',{name:'Skip tutorial',exact:true}).click();await wait(()=>qa.state==='Home'&&!qa.tutorial.active)
     assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),before)
     await page.getByRole('button',{name:'Continue story',exact:true}).click();await wait(()=>qa.operation.run.current()?.id==='atrium'&&!qa.tutorial.active)
     assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),before)
     console.log('PASS replay and skip tutorial preserve active campaign and bypass onboarding on Continue Story')
   }
   console.log('PASS first-play tutorial: actual look, walk, use, jump, launch narrative, fresh opening guidance and Vale checkpoint')
 }else{
   await page.getByRole('button',{name:'Continue story',exact:true}).click()
   await wait(()=>qa.operation.run.current()?.id==='echo'&&qa.operation.finaleArtwork&&!document.querySelector('#prompt').hidden)
   const art=await page.evaluate(()=>qa.operation.finaleArtwork)
   assert.equal(art.promise,mode);assert.equal(art.tiles.length,6);assert(art.tiles.every(t=>t.known&&t.shape===(mode==='shared'?'diamond':'frame')))
   await page.keyboard.press('e')
   await walk([-33,-4.5,-37.5],'finale')
   const film=await page.locator('#film').getAttribute('data-film');assert.equal(film,'finale-'+mode)
   await page.keyboard.press('Space');await wait(()=>qa.state==='Mission completed')
   assert(await page.evaluate(()=>qa.operation.storyProgress.finished))
   const h=await page.evaluate(()=>JSON.parse(localStorage.getItem('meridian.operation-history.v1')))
   assert.equal(h.operations['final-heist']['final-promise'],mode)
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('meridian.mission.v1.final-heist.checkpoint'))),null)
   console.log('PASS actual final story ending:',mode,'choice-shaped artwork, public unveiling and walk, variant film, one recorded final promise, story complete')
 }
 assert.deepEqual(errors,[])
}catch(e){console.error('last state',await page?.evaluate(()=>({state:window.qa?.state,p:window.qa?.hero.p.toArray(),current:window.qa?.operation.run.current()?.id,hint:document.querySelector('#storyHint')?.textContent})).catch(()=>null));throw e}finally{await browser?.close();await server.close()}
