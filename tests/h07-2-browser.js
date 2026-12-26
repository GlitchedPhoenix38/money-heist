// Independent H07.2 browser acceptance. Real dev game; public menu, mouse,
// keyboard and Chromium CDP touch events; QA observations of input state.
// A controlled training-health fixture avoids ending the input test on enemy damage.
// CHROME_PATH=/path/to/chrome H07_LOGIC_ONLY=1 node tests/h07-2-browser.js
// H07_BASELINE=1 explicitly exercises only H07.1-compatible cases.
// Logic-only suppresses redraw/portrait capture *after* real WebGL boot.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {definitions} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'

const baseline=process.env.H07_BASELINE==='1'
const scenario=process.env.H07_SCENARIO||'all'
assert(['all','mobile','hybrid','exit'].includes(scenario),'H07_SCENARIO must be all, mobile, hybrid or exit')
assert(!baseline||scenario==='all'||scenario==='mobile','baseline supports mobile cases only')
const logicOnly=process.env.H07_LOGIC_ONLY==='1'
const diagnosticLock=process.env.H07_DIAGNOSTIC_LOCK==='1'
assert(!diagnosticLock||scenario==='exit','lock diagnostic is only valid for the focused exit probe')
const timeout=Number(process.env.H07_TIMEOUT||120000)
const profile=new Map()
globalThis.localStorage={getItem:k=>profile.get(k)??null,setItem:(k,v)=>profile.set(k,String(v))}
const dawn=definitions[0],run=campaign(dawn)
run.begin(0,{hp:dawn.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
assert(run.emit('speak','vale'))
assert(run.save([1.36,.032,4.6],[['vale',1.36,0,4.6,0]]))
profile.set('meridian.mission.selection.v1',dawn.id)
profile.set('meridian.first-tutorial.v1','complete')
profile.set('meridian.mission.v1.crimson-dawn.best','12345')
profile.set('meridian.field.v1',JSON.stringify({print:3,tram:0,issue:0,completed:['print'],relayBest:19.5}))
profile.set('meridian.foundry.v1','{"version":1,"records":{}}')
profile.set('other-app','unchanged')
profile.set('meridian-settings',JSON.stringify({quality:0,scale:.5,adaptive:0,volume:0,density:0,shadow:0,difficulty:0,count:8,mouse:1.4,missionLevel:0}))
const preserved=Object.fromEntries([...profile].filter(([k])=>k!=='meridian-settings'))
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page,context,cdp,errors=[]
const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout,polling:100})
const button=name=>page.getByRole('button',{name,exact:true})
const pad=()=>page.locator('#touchPad')
const stick=()=>page.locator('.virtualJoystick')
const setting=k=>page.locator('[data-setting='+k+']')
const touch=(type,points=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y,id])=>({x,y,id,radiusX:3,radiusY:3,force:1}))})
const center=async locator=>{
 const b=await locator.boundingBox();assert(b&&b.width>0&&b.height>0,'visible control rectangle expected')
 return [b.x+b.width/2,b.y+b.height/2]
}
const worldPoint=()=>page.evaluate(()=>{
 const c=document.querySelector('#gameRoot>canvas'),r=c.getBoundingClientRect()
 for(const y of [.38,.5,.3,.62])for(const x of [.61,.5,.7,.43]){
   const p=[r.x+r.width*x,r.y+r.height*y]
   if(document.elementFromPoint(...p)===c)return p
 }
 throw new Error('no unoccluded canvas look target')
})
async function compareSaves(){
 const actual=await page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(preserved))
 assert.deepEqual(actual,preserved,'profile and checkpoint bytes changed during training/settings')
}
async function ready(){
 await wait(()=>window.qa&&document.querySelector('#load').hidden)
 assert(await page.evaluate(()=>qa.v.renderer.getContext()&&!qa.v.renderer.getContext().isContextLost()),'real WebGL context missing')
 console.log('WebGL boot',await page.evaluate(()=>({gpu:qa.v.gpu,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,quality:qa.cfg.quality})))
 if(logicOnly)await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
}
async function boot(mobile,hybrid=false){
 context=await browser.newContext({viewport:{width:780,height:390},isMobile:mobile,hasTouch:mobile||hybrid,deviceScaleFactor:mobile?2:1,reducedMotion:'reduce'})
 page=await context.newPage();page.setDefaultTimeout(timeout);errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.addInitScript(({entries,hybrid})=>{
   if(!sessionStorage.getItem('h07-2-seeded')){
     for(const [k,v] of entries)localStorage.setItem(k,v)
     sessionStorage.setItem('h07-2-seeded','1')
   }
   // Deliberately emulate fine-primary/any-coarse hybrid media capability;
   // actual touch/mouse event streams below still go through Chromium CDP.
   if(hybrid){
     const real=window.matchMedia.bind(window)
     window.matchMedia=query=>{
       const q=query.trim().replace(/\s+/g,' ')
       const known={'(pointer: coarse)':false,'(pointer: fine)':true,'(any-pointer: coarse)':true,'(any-pointer: fine)':true}
       const result=real(query)
       const match=q in known?known[q]:q.startsWith('(pointer: coarse) and ')?false:undefined
       if(match===undefined)return result
       Object.defineProperty(result,'matches',{get:()=>match})
       return result
     }
   }
   window.qaPointerEvents=[]
   const note=(e,phase)=>{
     if(e.type.endsWith('move')&&e.pointerType==='touch')return
     const el=e.target instanceof Element?e.target:null
     window.qaPointerEvents.push({event:e.type,phase,id:e.pointerId,type:e.pointerType,target:el?.id||el?.tagName||e.target?.nodeName,control:el?.closest('[data-control]')?.dataset.control??null,button:e.button,buttons:e.buttons,sourceTouch:e.sourceCapabilities?.firesTouchEvents,aim:window.qa?.sim.aim,lock:document.pointerLockElement?.tagName??null})
     if(window.qaPointerEvents.length>400)window.qaPointerEvents.splice(0,100)
   }
   for(const event of ['pointerdown','gotpointercapture','lostpointercapture','pointerup','pointercancel','click','pointerlockchange','mousedown','mouseup','pointermove','mousemove']){
     document.addEventListener(event,e=>note(e,'capture'),true)
     window.addEventListener(event,e=>note(e,'bubble'))
   }
 },{entries:[...profile],hybrid})
 await page.goto(origin+'/?test');await ready();cdp=await context.newCDPSession(page)
 await compareSaves()
}
async function training(){
 await button('Training facility').click()
 await button('Start training').click()
 await wait(()=>qa.state==='Game'&&qa.sim.active)
 // Observe real player/camera/input in a survivable training fixture: enemies
 // remain active; only health is increased so unrelated combat cannot end QA.
 await page.evaluate(()=>{qa.sim.hp=qa.sim.max=100000})
}
async function neutral(){
 await wait(()=>!qa.sim.aim&&!qa.sim.trigger&&!qa.sim.tap&&!(document.querySelector('.virtualJoystick')?.dataset.held==='true'))
}
async function openPause(){
 await page.keyboard.press('Escape')
 await wait(()=>qa.state==='Paused')
}
async function resume(){
 await button('Resume').click();await wait(()=>qa.state==='Game')
}
async function setMode(control,aim,{paused=false}={}){
 if(paused)await openPause()
 await button('Settings').click()
 assert.equal(await page.getByLabel('Control mode',{exact:true}).count(),1,'missing public Control mode setting')
 assert.equal(await page.getByLabel('Touch aim mode',{exact:true}).count(),1,'missing public Touch aim mode setting')
 assert.equal(await setting('controlProfile').count(),1)
 assert.equal(await setting('touchAimMode').count(),1)
 await setting('controlProfile').selectOption(String(control))
 await setting('touchAimMode').selectOption(String(aim))
 assert.deepEqual(await page.evaluate(()=>[qa.cfg.controlProfile,qa.cfg.touchAimMode]),[control,aim])
 const persisted=await page.evaluate(()=>JSON.parse(localStorage.getItem('meridian-settings')))
 assert.deepEqual([persisted.controlProfile,persisted.touchAimMode],[control,aim])
 await button('Back').click()
 if(paused)await resume()
}
async function heldAim(){
 const [ax,ay]=await center(button('Aim'))
 await touch('touchStart',[[ax,ay,11]])
 await wait(()=>qa.sim.aim)
 // Actual mouse still owns aim independently while touch is held.
 const [x,y]=await worldPoint()
 await page.mouse.move(x,y)
 await page.mouse.down({button:'right'})
 await touch('touchEnd')
 assert.equal(await page.evaluate(()=>qa.sim.aim),true,'touch release must leave mouse aim owner')
 await page.mouse.up({button:'right'});await neutral()
 console.log('PASS Hold aim and independent actual right mouse ownership')
}
async function mouseAimProbe(){
 const [x,y]=await worldPoint()
 const snapshot=()=>page.evaluate(([x,y])=>({hit:document.elementFromPoint(x,y)?.tagName,at:[x,y],pointerLock:document.pointerLockElement?.tagName??null,state:qa.state,hidden:document.hidden,modal:qa.operation.modal,active:qa.sim.active,ending:qa.sim.ending,aim:qa.sim.aim,pad:document.querySelector('#touchPad')?.hidden,events:window.qaPointerEvents.slice(-18)}),[x,y])
 await page.evaluate(()=>{window.qaPointerEvents.length=0})
 await page.mouse.move(x,y)
 console.log('Actual mouse aim before right press',JSON.stringify(await snapshot()))
 await page.mouse.down({button:'right'})
 console.log('Actual mouse aim immediately after right press',JSON.stringify(await snapshot()))
 try{await page.waitForFunction(()=>qa.sim.aim,null,{timeout:10000,polling:50})
   await page.mouse.move(x+10,y+3);assert(await page.evaluate(()=>qa.sim.aim),'ordinary real mouse motion must not release held aim')
   await page.mouse.down({button:'left'});await wait(()=>qa.sim.aim&&qa.sim.trigger)
   await page.mouse.move(x+24,y+8);assert(await page.evaluate(()=>qa.sim.aim&&qa.sim.trigger),'ordinary mouse motion must preserve both chord owners')
   await page.mouse.up({button:'left'});await wait(()=>qa.sim.aim&&!qa.sim.trigger)
   console.log('PASS native real right/left chord keeps independent aim on left release')}
 catch(e){console.error('Actual mouse aim did not persist',JSON.stringify(await snapshot()));throw e}
 await page.mouse.up({button:'right'});await neutral()
 console.log('PASS real mouse right-button aim and release')
}
async function keyboardMotion(){
 const before=await page.evaluate(()=>qa.hero.p.toArray())
 await page.keyboard.down('w')
 try{await wait(p=>Math.hypot(qa.hero.p.x-p[0],qa.hero.p.z-p[2])>.05,before)}
 finally{await page.keyboard.up('w')}
 console.log('PASS real keyboard movement')
}
async function canvasTap(){
 await wait(()=>qa.sim.cool===0&&!qa.sim.tap&&!qa.sim.trigger)
 const old=await page.evaluate(()=>qa.sim.ammo.slice())
 const [x,y]=await worldPoint()
 await touch('touchStart',[[x,y,12]])
 await touch('touchEnd')
 const until=await page.evaluate(()=>qa.sim.time+.35)
 await wait(t=>qa.sim.time>=t,until)
 assert.deepEqual(await page.evaluate(()=>qa.sim.ammo.slice()),old,'touch canvas compatibility mouse event must not consume charge')
 console.log('PASS touch look-surface tap emitted no unwanted fire')
}
async function simultaneous(){
 const b=await stick().boundingBox();assert(b)
 const sx=b.x+b.width/2,sy=b.y+b.height/2
 const [lx,ly]=await worldPoint()
 const [fx,fy]=await center(button('Pulse'))
 const before=await page.evaluate(()=>({p:qa.hero.p.toArray(),yaw:qa.camera.yaw}))
 await touch('touchStart',[[sx,sy,21],[lx,ly,22],[fx,fy,23]])
 await touch('touchMove',[[sx+b.width*.34,sy,21],[lx+22,ly+3,22],[fx,fy,23]])
 await wait(({p,yaw})=>qa.sim.trigger&&Math.abs(qa.camera.yaw-yaw)>.001&&Math.hypot(qa.hero.p.x-p[0],qa.hero.p.z-p[2])>.025,before)
 assert.equal(await stick().getAttribute('data-held'),'true')
 await touch('touchCancel');await neutral()
 console.log('PASS simultaneous movement, camera and action via three distinct contacts; cancel neutralized')
}
async function lostCapture(){
 const [fx,fy]=await center(button('Pulse')),[ax,ay]=await center(button('Aim'))
 await touch('touchStart',[[fx,fy,31],[ax,ay,32]])
 await wait(()=>qa.sim.trigger&&qa.sim.aim)
 // A browser may hold capture as pending until the next pointer event.
 // Establish actual capture first; releasing merely pending capture need
 // not dispatch lostpointercapture per the Pointer Events lifecycle.
 await touch('touchMove',[[fx-22,fy-8,31],[ax+22,ay-8,32]])
 await wait(()=>window.qaPointerEvents.some(e=>e.event==='gotpointercapture'&&e.control==='fire'&&e.id===window.qaPointerEvents.findLast(e=>e.event==='pointerdown'&&e.control==='fire')?.id))
 const released=await page.evaluate(()=>{
   const hit=window.qaPointerEvents.findLast(e=>e.event==='pointerdown'&&e.control==='fire'&&e.type==='touch')
   const el=document.querySelector('[data-control=fire]')
   if(!hit||!el?.hasPointerCapture(hit.id))return false
   el.releasePointerCapture(hit.id);return true
 })
 assert(released,'real fire pointer must have been captured')
 // Chromium can suppress sub-slop touch moves; move past the threshold
 // to force delivery of the pending native lostpointercapture event.
 await touch('touchMove',[[fx-48,fy-8,31],[ax+22,ay-8,32]])
 await wait(()=>window.qaPointerEvents.some(e=>e.event==='lostpointercapture'&&e.control==='fire'&&e.id===window.qaPointerEvents.findLast(e=>e.event==='pointerdown'&&e.control==='fire')?.id))
 await wait(()=>!qa.sim.trigger)
 assert.equal(await page.evaluate(()=>qa.sim.aim),true,'lost fire capture must not release the independent aim contact')
 await touch('touchEnd');await neutral()
 console.log('PASS actual pointer capture loss releases only its action')
}
async function rotation({paused=false}={}){
 if(paused)await openPause()
 else{
   console.log('Rotation probe: contact start')
   const b=await stick().boundingBox();assert(b)
   const [sx,sy]=await center(stick()),[ax,ay]=await center(button('Aim'))
   await touch('touchStart',[[sx,sy,41],[ax,ay,42]])
   await touch('touchMove',[[sx+b.width*.3,sy,41],[ax,ay,42]])
   await wait(()=>qa.sim.aim)
 }
 console.log('Rotation probe: viewport portrait')
 await page.setViewportSize({width:390,height:780});await page.locator('#rotationNotice').waitFor()
 if(!paused)await touch('touchEnd')
 const pos=await page.evaluate(()=>qa.hero.p.toArray())
 await page.waitForTimeout(300)
 assert.deepEqual(await page.evaluate(()=>qa.hero.p.toArray()),pos,'simulation moved while portrait suspended')
 console.log('Rotation probe: viewport landscape')
 await page.setViewportSize({width:780,height:390});await page.locator('#rotationNotice').waitFor({state:'hidden'})
 if(paused){
   assert.equal(await page.evaluate(()=>qa.state),'Paused','rotation must not resume explicit pause')
   await resume()
 }else await pad().waitFor()
 await neutral()
 console.log('PASS portrait rotation and neutral return'+(paused?' preserve user pause':' clear aim and held stick'))
}
async function interruption(){
 const [x,y]=await center(button('Aim'))
 await touch('touchStart',[[x,y,51]]);await wait(()=>qa.sim.aim)
 await openPause();await touch('touchEnd');await neutral()
 await resume();await pad().waitFor();await neutral()
 // Focus loss event injected into the real browser to test the actual
 // lifecycle handler; not a physical phone app switch.
 await touch('touchStart',[[x,y,52]]);await wait(()=>qa.sim.aim)
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
 await wait(()=>qa.state==='Paused')
 await touch('touchEnd');await neutral();await resume();await pad().waitFor()
 console.log('PASS keyboard pause and simulated browser blur clear held aim; resume needs fresh press')
}
async function toggled(){
 const [x,y]=await center(button('Aim'))
 await touch('touchStart',[[x,y,61]]);await touch('touchEnd');await wait(()=>qa.sim.aim)
 // With Aim latched, two fingers are free for movement + look; next aim tap releases.
 const b=await stick().boundingBox(),[sx,sy]=await center(stick()),[lx,ly]=await worldPoint()
 const before=await page.evaluate(()=>({p:qa.hero.p.toArray(),yaw:qa.camera.yaw}))
 await touch('touchStart',[[sx,sy,62],[lx,ly,63]])
 await touch('touchMove',[[sx+b.width*.35,sy,62],[lx+24,ly+2,63]])
 await wait(({p,yaw})=>qa.sim.aim&&Math.abs(qa.camera.yaw-yaw)>.001&&Math.hypot(qa.hero.p.x-p[0],qa.hero.p.z-p[2])>.025,before)
 await touch('touchEnd');assert.equal(await page.evaluate(()=>qa.sim.aim),true)
 await touch('touchStart',[[x,y,64]]);await touch('touchEnd');await neutral()
 // Cancellation of an uncompleted toggle press may not create a new latch.
 await touch('touchStart',[[x,y,65]]);await touch('touchCancel');await neutral()
 await touch('touchStart',[[x,y,66]]);await touch('touchEnd');await wait(()=>qa.sim.aim)
 await openPause();await neutral();await resume();await pad().waitFor();await neutral()
 // Latched (not just physically held) aim must be cleared by a rotation.
 await touch('touchStart',[[x,y,67]]);await touch('touchEnd');await wait(()=>qa.sim.aim)
 await page.setViewportSize({width:390,height:780});await page.locator('#rotationNotice').waitFor()
 await page.setViewportSize({width:780,height:390});await page.locator('#rotationNotice').waitFor({state:'hidden'});await pad().waitFor();await neutral()
 console.log('PASS Toggle aim gives two-thumb motion/look, explicit off, cancellation and interruption reset')
}
async function touchOnlyExit(){
 await boot(true)
 // This route uses only touch activation and native public select controls;
 // do not inject a keyboard event, mouse button, blur, or reload to escape.
 await button('Settings').tap()
 await setting('controlProfile').selectOption('2')
 await setting('touchAimMode').selectOption('0')
 await button('Back').tap()
 await button('Training facility').tap()
 await button('Start training').tap()
 await wait(()=>qa.state==='Game'&&qa.sim.active)
 await page.evaluate(()=>{qa.sim.hp=qa.sim.max=100000})
 await pad().waitFor({state:'hidden'})
 const visibleButtons=await page.getByRole('button').all()
 const labels=[]
 for(const b of visibleButtons)if(await b.isVisible()){
   labels.push({text:(await b.innerText()).trim(),aria:await b.getAttribute('aria-label'),rect:await b.boundingBox()})
 }
 console.log('Forced keyboard/mouse touch-only visible button inventory',JSON.stringify(labels))
 const pointerLock=await page.evaluate(()=>document.pointerLockElement?.tagName??null)
 console.log('Touch-origin forced keyboard/mouse pointer lock:',pointerLock)
 const escape=page.getByRole('button',{name:/^Pause(?: game)?$/i})
 assert.equal(await escape.count(),1,'TOUCH-ONLY EXIT: selecting Keyboard & mouse must not remove the sole public Pause/Settings path')
 for(const viewport of diagnosticLock?[{width:780,height:390}]:[{width:780,height:390},{width:568,height:320}]){
   if(page.viewportSize().width!==viewport.width||page.viewportSize().height!==viewport.height)await page.setViewportSize(viewport)
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
   const escapeBox=await escape.boundingBox()
   const hit=await escape.evaluate(el=>{const r=el.getBoundingClientRect(),target=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {ok:el===target||el.contains(target),target:target?.id||target?.textContent?.slice(0,80)}})
   const fullBox=await page.locator('#screenAction').boundingBox()
   console.log('Touch-only escape hit-test',JSON.stringify({viewport,rect:escapeBox,fullscreen:fullBox,...hit}))
   assert(hit.ok,'TOUCH-ONLY EXIT: Pause is obscured at center by '+hit.target)
   assert(escapeBox.width>=48&&escapeBox.height>=48,'TOUCH-ONLY EXIT: Pause target smaller than 48 CSS px')
   assert(escapeBox.x>=0&&escapeBox.y>=0&&escapeBox.x+escapeBox.width<=viewport.width+1&&escapeBox.y+escapeBox.height<=viewport.height+1,'Pause clipped by viewport')
   if(fullBox){
     const dx=Math.max(0,Math.max(escapeBox.x,fullBox.x)-Math.min(escapeBox.x+escapeBox.width,fullBox.x+fullBox.width))
     const dy=Math.max(0,Math.max(escapeBox.y,fullBox.y)-Math.min(escapeBox.y+escapeBox.height,fullBox.y+fullBox.height))
     assert(Math.max(dx,dy)>=7.9,'Pause and Fullscreen require at least 8 CSS px separation')
   }
 }
 // Actual CDP touch press/release at the verified center: no locator
 // scroll or programmatic click, even if Chromium retargets under lock.
 const [px,py]=await center(escape)
 console.log('Touch-only viewport before tap',await page.evaluate(()=>({width:innerWidth,height:innerHeight,visual:visualViewport&&{width:visualViewport.width,height:visualViewport.height,offsetLeft:visualViewport.offsetLeft,offsetTop:visualViewport.offsetTop,scale:visualViewport.scale},pointerLock:document.pointerLockElement?.tagName??null})))
 await touch('touchStart',[[px,py,91]])
 await touch('touchEnd')
 console.log('Pause CDP tap dispatched',await page.evaluate(()=>({state:qa.state,pointerLock:document.pointerLockElement?.tagName??null,events:window.qaPointerEvents.slice(-8)})))
 await wait(()=>qa.state==='Paused')
 if(diagnosticLock)console.log('DIAGNOSTIC: touch-origin lock policy not accepted by this run; before tap:',pointerLock)
 else assert.equal(pointerLock,null,'TOUCH-ONLY EXIT: touch-origin activation must not lock pointer to the canvas')
 console.log('Pause tap reached Paused')
 await button('Settings').tap()
 await setting('controlProfile').selectOption('1')
 await button('Back').tap()
 console.log('Touch selected again; returning to play')
 await button('Resume').tap()
 await pad().waitFor()
 assert.equal(await page.getByRole('button',{name:/^Pause(?: game)?$/i}).count(),1,'no duplicate escape control with full touch pad visible')
 await compareSaves()
 assert.deepEqual(errors,[])
 console.log(diagnosticLock?'DIAGNOSTIC direct CDP recovery path PASS; touch-origin lock policy deliberately not checked':'PASS touch-only forced Keyboard & mouse offers touch-accessible Pause and Settings recovery')
 await context.close()
}
let origin
try{
 await server.listen();origin='http://127.0.0.1:'+server.httpServer.address().port
 const args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome'})
 console.log('Browser',browser.version(),{baseline,logicOnly,scenario,diagnosticLock})
 if(scenario==='all'||scenario==='mobile'){
 await boot(true)
 if(!baseline){
   const cfg=await page.evaluate(()=>[qa.cfg.controlProfile,qa.cfg.touchAimMode])
   assert.deepEqual(cfg,[0,0],'legacy mobile saved profile should default Auto/Hold')
 }
 await training();await pad().waitFor()
 await heldAim();await canvasTap();await simultaneous();await lostCapture();await rotation();await rotation({paused:true});await interruption()
 if(!baseline){
   await setMode(1,1,{paused:true});await pad().waitFor();await toggled()
   await setMode(2,0,{paused:true});await pad().waitFor({state:'hidden'})
   await mouseAimProbe();await keyboardMotion()
   await openPause();await button('Main menu').click();await setMode(1,1)
   await compareSaves();await page.reload();await ready()
   assert.deepEqual(await page.evaluate(()=>[qa.cfg.controlProfile,qa.cfg.touchAimMode]),[1,1])
   await compareSaves();await training();await pad().waitFor()
   console.log('PASS forced Keyboard & mouse, actual mouse aim, persistent Touch/Toggle, exact protected save bytes')
 }
 assert.deepEqual(errors,[])
 await context.close()
 }
 if(!baseline&&(scenario==='all'||scenario==='hybrid')){
   await boot(false,true)
   await training()
   await mouseAimProbe()
   const [x,y]=await worldPoint()
   await pad().waitFor({state:'hidden'})
   await touch('touchStart',[[x,y,71]])
   assert(await pad().isHidden(),'do not switch Auto profile while touch contact is held')
   await touch('touchEnd');await pad().waitFor()
   const [aX,aY]=await center(button('Aim'))
   await touch('touchStart',[[aX,aY,72]]);await wait(()=>qa.sim.aim)
   await page.mouse.move(x,y);await page.mouse.down({button:'right'});await page.mouse.up({button:'right'})
   assert(await pad().isVisible(),'do not detach controls before all contacts release')
   assert.equal(await page.evaluate(()=>qa.sim.aim),true)
   await touch('touchEnd');await neutral();await pad().waitFor({state:'hidden'})
   await setMode(1,0,{paused:true});await pad().waitFor()
   await setMode(2,0,{paused:true});await pad().waitFor({state:'hidden'})
   await setMode(0,0,{paused:true})
   await compareSaves()
   assert.deepEqual(errors,[])
   console.log('PASS emulated fine-primary hybrid actual pointer switch, contact deferral, manual override')
   await context.close()
 }
 if(!baseline&&(scenario==='all'||scenario==='exit'))await touchOnlyExit()
 console.log(diagnosticLock?'Exit diagnostic completed; no H07.2 acceptance claim':baseline?'H07.1-compatible browser subset passed (new H07.2 cases NOT RUN)':'H07.2 browser subset passed: '+scenario)
}catch(e){
 console.error('Last state',await page?.evaluate(()=>({state:window.qa?.state,cfg:window.qa?.cfg,sim:{aim:window.qa?.sim.aim,trigger:window.qa?.sim.trigger,tap:window.qa?.sim.tap,active:window.qa?.sim.active,time:window.qa?.sim.time,ending:window.qa?.sim.ending},pad:document.querySelector('#touchPad')?.dataset.mode,pointerLock:document.pointerLockElement?.tagName??null,pointerEvents:window.qaPointerEvents?.slice(-24)})).catch(()=>null),errors)
 throw e
}finally{await browser?.close();await server.close()}
