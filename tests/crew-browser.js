// Real rendered game, public keyboard/menu controls, engine-generated checkpoint
// placements. CREW_LOGIC_ONLY=1 skips subsequent world rendering and portraits
// after loading real assets; otherwise ordinary WebGL. Neither changes physics,
// camera input, mission state, timers, save logic or input handlers.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {dawnDefinition,echoDefinition} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'

const mode=process.argv[2]||'escort'
assert(['escort','echo','puzzle','combat'].includes(mode))
const mobile=process.env.CREW_TOUCH==='1'
assert(mode!=='combat'||mobile,'combat requires CREW_TOUCH=1')
const storage=new Map()
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const initial={hp:145,slot:0,ammo:kits.map(k=>k.capacity)}
const crew=[['vale',1.36,0,4.6,.18]]
const dawn=campaign(dawnDefinition)
dawn.begin(0,initial)
while(dawn.current()){const o=dawn.current();assert(dawn.emit(o.type,o.id))}
dawn.finish() // legitimate unlock fixture, not a gameplay victory
dawn.begin(0,initial)
assert(dawn.emit('speak','vale'))
if(mode==='puzzle')assert(dawn.emit('reach','atrium'))
if(mode==='combat')while(dawn.current().id!=='echo'){const o=dawn.current();assert(dawn.emit(o.type,o.id))}
dawn.save(mode==='combat'?[0,-4.468,-40.25]:mode==='puzzle'?[1.47,.032,-8]:[0,.032,3.0],crew)
const echo=campaign(echoDefinition)
echo.begin(0,initial);assert(echo.emit('speak','witness'));echo.save([0,.032,3.0],crew)
const prefix='meridian.mission.v1.'
const dawnKey=prefix+'crimson-dawn.checkpoint',echoKey=prefix+'lantern-echo.checkpoint'
const ownKey=mode==='echo'?echoKey:dawnKey,otherKey=mode==='echo'?dawnKey:echoKey
const other=storage.get(otherKey),best=storage.get(prefix+'crimson-dawn.best')
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page
const errors=[]
try{
 await server.listen()
 const args=['--mute-audio',...(process.env.PROFILE_SW==='1'?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote']:[])]
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
 page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:480,height:320},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1})
 page.setDefaultTimeout(60000)
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('requestfailed',r=>errors.push(r.url()))
 await page.addInitScript(entries=>{
   if(sessionStorage.getItem('crew-seeded'))return
   sessionStorage.setItem('crew-seeded','1')
   for(const [k,v] of entries)localStorage.setItem(k,v)
   localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.5,density:0,volume:0,fx:0,shake:0,subtitles:true}))
 },[...storage])
 const until=(fn,arg,timeout=60000)=>page.waitForFunction(fn,arg,{polling:100,timeout})
 const click=name=>mobile?page.getByRole('button',{name,exact:true}).tap():page.getByRole('button',{name,exact:true}).click()
 const more=page.locator('[data-h08-more]')
 const expand=async()=>{if(await more.isVisible()&&await more.getAttribute('aria-expanded')!=='true')await more.tap()}
 const key=async k=>{
   if(mobile&&['h','v'].includes(k)){
     await expand()
     const b=page.getByRole('button',{name:k==='h'?'Radio':'Vale',exact:true})
     if(await b.isVisible()){await b.tap();return}
   }
   await page.keyboard.press(k)
 }
 const current=id=>until(id=>qa.operation.run.current()?.id===id&&!qa.operation.modal,id)
 const snapshot=()=>page.evaluate(()=>({z:qa.cast.active.get('vale').p.z,x:qa.cast.active.get('vale').p.x,hero:qa.hero.p.toArray(),elapsed:qa.operation.run.data.elapsed}))
 const advance=async seconds=>{const {elapsed}=await snapshot();await until(t=>qa.operation.run.data.elapsed>=t,elapsed+seconds)}
 const notice=text=>until(text=>!document.querySelector('#notice').hidden&&document.querySelector('#notice').textContent.includes(text),text)
 const radio=()=>page.locator('#radio')
 const checkIsolation=async(expected)=>{assert.equal(await page.evaluate(k=>localStorage.getItem(k),otherKey),other);assert.equal(await page.evaluate(k=>localStorage.getItem(k),prefix+'crimson-dawn.best'),best);if(expected!==undefined)assert.equal(await page.evaluate(k=>localStorage.getItem(k),ownKey),expected)}
 const north=async()=>{const angle=await page.evaluate(()=>{const yaw=Math.atan2(Math.sin(qa.camera.yaw),Math.cos(qa.camera.yaw));window.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',pointerId:1,movementX:Math.round(yaw/(.002*qa.cfg.mouse)),buttons:1}));return Math.atan2(Math.sin(qa.camera.yaw),Math.cos(qa.camera.yaw))});assert(Math.abs(angle)<.012)}
 const hold=async(k,fn,arg)=>{await page.keyboard.down(k);try{await until(fn,arg)}finally{await page.keyboard.up(k)}}
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await until(()=>window.qa&&document.querySelector('#load').hidden)
 if(process.env.CREW_LOGIC_ONLY==='1'){
   await page.evaluate(()=>{
     // Main renderer bookkeeping/camera still runs. Suppress GPU submissions
     // and portrait readback so slow SwiftShader cannot stall functional QA.
     qa.v.renderer.render=()=>{};qa.cast.photo=()=>''
   })
   console.log('Functional browser fixture: world rendering and portrait readback disabled after initial load')
 }
 await click('Mission selection')
 if(mode==='echo')await click('02 · LANTERN ECHO')
 await click('Resume checkpoint');await current(mode==='combat'?'echo':mode==='echo'?'proof':mode==='puzzle'?'prism':'atrium')
 console.log('Resumed',mode,browser.version(),await snapshot())
 const saved=storage.get(ownKey)
 if(mobile)await until(()=>!document.querySelector('#touchPad').hidden)
 if(mode==='combat'){
   await expand()
   const focus=page.getByRole('button',{name:'Focus',exact:true})
   const radioButton=page.getByRole('button',{name:'Radio',exact:true})
   assert(await focus.isVisible()&&await radioButton.isVisible())
   assert.equal(await page.getByRole('button',{name:'Vale',exact:true}).count(),0)
   await key('h');await radio().waitFor({state:'visible'});assert.match(await radio().innerText(),/Hold F/)
   const cdp=await page.context().newCDPSession(page)
   const center=async(name,id)=>{const r=await page.getByRole('button',{name,exact:true}).boundingBox();return {x:r.x+r.width/2,y:r.y+r.height/2,id}}
   const points=await Promise.all([center('Focus',1),center('Aim',2),center('Pulse',3)])
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points})
   await until(()=>qa.sim.ammo[0]<12&&qa.camera.aim>.2)
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   await until(()=>!qa.sim.aim&&!qa.sim.trigger&&qa.camera.aim<.1)
   await checkIsolation(saved)
   console.log('Mission combat three-contact Focus/Aim/Pulse and Radio verified')
 }else if(mode==='echo'){
   if(mobile){await expand();assert.equal(await page.getByRole('button',{name:'Vale',exact:true}).count(),0)}
   await advance(.3)
   const first=await snapshot();assert(Math.abs(first.x-1.36)<.001,'Non-escort Echo moved Vale on resume: '+JSON.stringify(first))
   await key('v');await key('h');await radio().waitFor({state:'visible'})
   assert.match(await radio().innerText(),/west print room/i)
   await advance(.3)
   const a=await snapshot()
   assert(Math.abs(a.z-4.6)<.001,'Non-escort Echo must not move Vale: '+JSON.stringify(a))
   await checkIsolation(saved)
 }else if(mode==='puzzle'){
   const before=await snapshot();await key('h');await radio().waitFor({state:'visible'})
   assert.match(await radio().innerText(),/Match each symbol/)
   await until(()=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes('Play Prism'))
   await key('e');await until(()=>qa.operation.modal)
   await key('h');await key('v');await advance(5)
   assert(await radio().evaluate(el=>el.hidden),'Radio should expire, not refresh in a puzzle')
   assert.equal((await snapshot()).z,before.z)
   await key('Escape');await current('prism')
   await checkIsolation(saved)
   // Verify the accessibility controls through the actual mission input
   // routing, not only the lightweight UI fixture.
   await until(()=>!document.querySelector('#prompt').hidden)
   await key('e')
   const tiles=page.locator('#challenge .tiles button')
   await tiles.first().waitFor()
   const symbols=await tiles.allTextContents(),pattern=await page.locator('#challenge .sequence span').allTextContents()
   for(const symbol of pattern){
     const index=symbols.indexOf(symbol)
     for(let i=0;i<6&&!await tiles.nth(index).evaluate(el=>document.activeElement===el);i++)await key('ArrowRight')
     assert(await tiles.nth(index).evaluate(el=>document.activeElement===el))
     await key('e')
   }
   await current('tide')
   assert.deepEqual(await page.evaluate(()=>qa.operation.run.data.done),['vale','atrium','prism'])
   await checkIsolation()
 }else{
   if(mobile){await expand();await page.getByRole('button',{name:'Vale',exact:true}).waitFor()}
   await key('v');await notice('Holding here')
   const held=await snapshot();await north()
   await hold('w',()=>qa.hero.p.z<1.9);await advance(.5)
   assert.equal((await snapshot()).z,held.z,'Vale must hold while Wren travels')
   await key('h');await radio().waitFor({state:'visible'})
   assert.match(await radio().innerText(),/Enter the Grand Atrium/)
   const text=await radio().innerText(),started=(await snapshot()).elapsed
   await advance(3)
   await key('h');assert.equal(await radio().innerText(),text)
   await until(t=>document.querySelector('#radio').hidden||qa.operation.run.data.elapsed>t,started+5.25)
   assert(await radio().evaluate(el=>el.hidden),'Repeat H must not extend the cooldown')
   await key('h');await radio().waitFor({state:'visible'})
   await checkIsolation(saved)
   await key('v');await notice('Following to the doors')
   await until(()=>qa.cast.active.get('vale').p.z<3.9)
   await key('v');await notice('Holding here')
   await key('Escape');await click('Retry checkpoint');await current('atrium')
   assert(await radio().isHidden())
   await north();await hold('w',()=>qa.hero.p.z<1.8)
   await until(()=>qa.cast.active.get('vale').p.z<3.9)
   // Let Vale reach the threshold before Wren enters the chamber.
   await hold('w',()=>qa.hero.p.z<0)
   await key('v');await notice('At the entrance')
   await hold('w',()=>qa.operation.run.current()?.id==='prism')
   assert((await snapshot()).z>=.86-1e-6)
   assert.deepEqual(await page.evaluate(()=>qa.operation.run.data.done),['vale','atrium'])
   if(mobile){await expand();await page.getByRole('button',{name:'Vale',exact:true}).waitFor({state:'hidden'})}
   await checkIsolation()
   await key('Escape');await click('Restart mission')
   await page.locator('#film[data-film="briefing"]').waitFor()
   await key('h');await key('v')
   await key('Space');await page.locator('#film[data-film="arrival"]').waitFor();await key('Space')
   await current('vale');await north()
   await hold('w',()=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes('Speak with Vale'))
   await key('e');await current('atrium')
   await key('v');await notice('Holding here')
   await checkIsolation()
   console.log('Hold/follow, cutoff, cooldown, retry and fresh restart passed')
 }
 assert.deepEqual(errors,[])
 console.log('PASS',mode,'public controls at engine-generated fixtures, no browser errors')
}catch(e){
 console.error('Failure state',await page?.evaluate(()=>({state:window.qa?.state,point:window.qa?.hero?.p.toArray(),vale:window.qa?.cast.active.get('vale')?.p.toArray(),goal:document.querySelector('#goal')?.textContent,notice:document.querySelector('#notice')?.textContent,radio:document.querySelector('#radio')?.textContent})).catch(()=>null),errors)
 throw e
}finally{try{await browser?.close()}finally{await server.close()}}
