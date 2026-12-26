// Real mobile-emulated browser input via Chromium's touch event protocol.
// For CPU software testing, suppress repeated draws only after the actual world
// loads. Public touch behavior, player, camera and physics are still live.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page
const errors=[]
try{
 await server.listen()
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 const context=await browser.newContext({viewport:{width:390,height:780},isMobile:true,hasTouch:true,deviceScaleFactor:3})
 page=await context.newPage();page.setDefaultTimeout(120000);page.on('pageerror',e=>errors.push(e.message))
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:120000,polling:100})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await page.locator('#rotationNotice').waitFor()
 assert.equal(await page.evaluate(()=>!!window.qa||!!document.querySelector('#gameRoot>canvas')),false,'must not create graphics before the initial portrait gate')
 assert.equal(await page.locator('.rotationPhone').evaluate(el=>getComputedStyle(el).animationName),'rotatePhone')
 await page.emulateMedia({reducedMotion:'reduce'})
 assert.equal(await page.locator('.rotationPhone').evaluate(el=>getComputedStyle(el).animationName),'none')
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.setViewportSize({width:780,height:390})
 await page.locator('#rotationNotice').waitFor({state:'hidden'})
 console.log('PASS animated portrait startup gate, reduced motion and automatic landscape release')
 await wait(()=>window.qa&&document.querySelector('#load').hidden)
 console.log('Actual mobile WebGL world loaded')
 assert.equal(await page.evaluate(()=>qa.cfg.quality),0)
 if(process.env.STORY_ACCEPTANCE_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 await page.getByRole('button',{name:'Play story',exact:true}).tap()
 await wait(()=>qa.tutorial.active&&!document.querySelector('#touchPad').hidden)
 const pad=page.locator('.virtualJoystick')
 await pad.waitFor();assert.equal(await pad.count(),1)
 assert.match(await pad.getAttribute('aria-label'),/Movement joystick/)
 assert.equal(await page.locator('[data-control=KeyW]').count(),0)
 const cdp=await context.newCDPSession(page)
 const touch=(type,points=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y,id=1])=>({x,y,id,radiusX:3,radiusY:3,force:1}))})
 const startYaw=await page.evaluate(()=>qa.camera.yaw)
 await touch('touchStart',[[500,145,2]])
 await touch('touchMove',[[700,145,2]])
 await touch('touchEnd')
 await wait(()=>qa.tutorial.state.step===1)
 console.log('Real camera drag completed')
 assert.notEqual(await page.evaluate(()=>qa.camera.yaw),startYaw)
 assert.match(await page.locator('#tutorialInstruction').innerText(),/joystick/)
 // Real touch thumbstick goes towards the actual gold practice light from the
 // current camera direction; release the touch as soon as the proximity gate opens.
 async function moveToLight(){
   const box=await pad.boundingBox(),cx=box.x+box.width/2,cy=box.y+box.height/2
   await touch('touchStart',[[cx,cy]])
   const deadline=Date.now()+30000
   while(Date.now()<deadline){
     const state=await page.evaluate(()=>{
       const p=qa.hero.p,yaw=qa.camera.yaw,dx=0-p.x,dz=7.1-p.z
       return {near:!document.querySelector('#prompt').hidden,x:dx*Math.cos(yaw)-dz*Math.sin(yaw),z:dx*Math.sin(yaw)+dz*Math.cos(yaw)}
     })
     if(state.near){await touch('touchEnd');return}
     const d=Math.max(.01,Math.hypot(state.x,state.z)),radius=box.width*.46
     await touch('touchMove',[[cx+state.x/d*radius,cy+state.z/d*radius]])
     await page.waitForTimeout(100)
   }
   await touch('touchEnd');assert.fail('joystick could not reach tutorial light')
 }
 await moveToLight()
 console.log('Joystick approached practice light')
 await page.getByRole('button',{name:'Use',exact:true}).tap()
 await wait(()=>qa.tutorial.state?.step===3)
 await page.getByRole('button',{name:'Jump',exact:true}).tap()
 await wait(()=>qa.tutorial.state?.step===4)
 // Rotation while the stick is held must clear the vector before resuming.
 const box=await pad.boundingBox(),cx=box.x+box.width/2,cy=box.y+box.height/2
 await touch('touchStart',[[cx,cy]]);await touch('touchMove',[[cx+box.width*.45,cy]])
 await page.setViewportSize({width:390,height:780})
 await wait(()=>!document.querySelector('#rotationNotice').hidden)
 await touch('touchEnd')
 const point=await page.evaluate(()=>qa.hero.p.toArray())
 await page.waitForTimeout(250);assert.deepEqual(await page.evaluate(()=>qa.hero.p.toArray()),point)
 await page.setViewportSize({width:780,height:390})
 await wait(()=>document.querySelector('#rotationNotice').hidden&&!document.querySelector('#touchPad').hidden)
 assert.equal(await pad.getAttribute('data-held'),'false')
 await moveToLight();await page.getByRole('button',{name:'Use',exact:true}).tap()
 await wait(()=>!qa.tutorial.active&&qa.operation.active)
 assert.equal(await page.evaluate(()=>localStorage.getItem('meridian.first-tutorial.v1')),'complete')
 assert.deepEqual(errors,[])
 console.log('PASS mobile auto-detection, real camera touch drag, proportional joystick navigation, Use, Jump, rotation cancels held stick, tutorial completion via touch')
 await context.close()
}catch(e){console.error('Last state',await page?.evaluate(()=>({status:document.querySelector('#status')?.textContent,step:window.qa?.tutorial.state,position:window.qa?.hero.p.toArray(),yaw:window.qa?.camera.yaw,mode:document.querySelector('#touchPad')?.dataset.mode})).catch(()=>null));throw e}finally{await browser?.close();await server.close()}
