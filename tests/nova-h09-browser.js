// Real public movement in Free exploration only (not training/combat).
// CHROME_PATH=/tmp/chromium H09_LOGIC_ONLY=1 node tests/nova-h09-browser.js
// Real WebGL boot; optional post-boot redraw suppression for software CPU host.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const server=await createServer({cacheDir:'/tmp/nova-h09-vite-cache',server:{host:'127.0.0.1',port:0,strictPort:true}})
const timeout=Number(process.env.H09_TIMEOUT||120000)
const mode=process.env.H09_SCENARIO||'all',logicOnly=process.env.H09_LOGIC_ONLY==='1'
assert(['all','desktop','mobile'].includes(mode))
let browser,page,context
const preserved={'meridian.mission.v1.crimson-dawn.best':'12345','meridian.field.v1':'{"print":3,"completed":["print"]}','other-app':'unchanged'}
const button=name=>page.getByRole('button',{name,exact:true})
const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout,polling:100})
const pos=()=>page.evaluate(()=>qa.hero.p.toArray())
const gap=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2])
const compare=async()=>assert.deepEqual(await page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(preserved)),preserved)
async function settle(){
 await page.evaluate(async()=>{const end=performance.now()+550;let frames=0
   while(frames<6||performance.now()<end){await new Promise(resolve=>requestAnimationFrame(resolve));frames++}
 })
}
async function boot(mobile,origin){
 context=await browser.newContext({viewport:mobile?{width:780,height:390}:{width:960,height:540},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1,reducedMotion:'reduce'})
 page=await context.newPage();page.setDefaultTimeout(timeout)
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',e=>errors.push('network '+e.url()))
 await page.addInitScript(p=>{
   localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.5,adaptive:0,volume:0,density:0,shadow:0}))
   for(const [k,v] of Object.entries(p))localStorage.setItem(k,v)
 },preserved)
 await page.goto(origin+'/?test')
 await wait(()=>window.qa&&document.querySelector('#load').hidden)
 console.log('WebGL boot',await page.evaluate(()=>({gpu:qa.v.gpu,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio})))
 if(logicOnly)await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 await compare()
 await (mobile?button('Free exploration').tap():button('Free exploration').click())
 await wait(()=>qa.state==='Game')
 return errors
}
try{
 await server.listen();const origin='http://127.0.0.1:'+server.httpServer.address().port
 const args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome'})
 console.log('Browser',browser.version(),{mode,logicOnly})
 if(mode==='all'||mode==='desktop'){
   const errors=await boot(false,origin)
   const initial=await pos()
   await page.keyboard.down('d');await wait(x=>qa.hero.p.x>x+.4,initial[0])
   // Pause while motion is genuinely owned. Key-up happens in Pause.
   await page.keyboard.press('Escape');await wait(()=>qa.state==='Paused')
   await page.keyboard.up('d')
   const paused=await pos();await settle();assert(gap(paused,await pos())<.005,'moved while paused')
   await button('Resume').click();await wait(()=>qa.state==='Game')
   await settle();const resumed=await pos()
   assert(gap(paused,resumed)<.035,'resume retained previous movement '+gap(paused,resumed))
   await page.keyboard.down('d');await wait(x=>qa.hero.p.x>x+.25,resumed[0]);await page.keyboard.up('d')
   await page.keyboard.press('Escape');await wait(()=>qa.state==='Paused');await button('Main menu').click()
   await compare();assert.deepEqual(errors,[])
   console.log('PASS public desktop movement → held-key pause → release while paused → neutral resume → fresh movement → Home, protected saves')
   await context.close()
 }
 if(mode==='all'||mode==='mobile'){
   const errors=await boot(true,origin)
   await page.locator('.virtualJoystick').waitFor()
   const cdp=await context.newCDPSession(page)
   const touch=(type,points=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y,id])=>({x,y,id,radiusX:3,radiusY:3,force:1}))})
   async function startMove(id){
     const b=await page.locator('.virtualJoystick').boundingBox();assert(b)
     const x=b.x+b.width/2,y=b.y+b.height/2
     await touch('touchStart',[[x,y,id]]);await touch('touchMove',[[x+b.width*.35,y,id]])
   }
   const initial=await pos();await startMove(81);await wait(x=>qa.hero.p.x>x+.2,initial[0])
   // Rotate while contact still active; release only after portrait gate.
   await page.setViewportSize({width:390,height:780})
   await page.locator('#rotationNotice').waitFor()
   await touch('touchEnd')
   const portrait=await pos();await settle();assert(gap(portrait,await pos())<.005,'moved while portrait gated')
   await page.setViewportSize({width:780,height:390})
   await page.locator('#rotationNotice').waitFor({state:'hidden'});await page.locator('.virtualJoystick').waitFor()
   await settle();const landscape=await pos()
   assert(gap(portrait,landscape)<.035,'rotation resume retained analog momentum '+gap(portrait,landscape))
   await startMove(82);await wait(x=>qa.hero.p.x>x+.2,landscape[0]);await touch('touchEnd')
   await compare();assert.deepEqual(errors,[])
   console.log('PASS public native analog movement → held-contact portrait gate → release → neutral landscape resume → fresh analog movement, protected saves')
   await context.close()
 }
 console.log('H09 public controller interruption subset PASS')
}catch(e){console.error('Last state',await page?.evaluate(()=>({state:window.qa?.state,p:window.qa?.hero.p.toArray(),locomotion:window.qa?.hero.locomotion,rotation:document.querySelector('#rotationNotice')?.hidden})).catch(()=>null));throw e}
finally{await browser?.close();await server.close()}
