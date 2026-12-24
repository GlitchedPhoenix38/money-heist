// Public-control integration, no teleport, damage, timer or objective overrides.
// PROFILE_LOGIC_ONLY=1 suppresses draw submissions/portraits after loading, and
// uses synthetic public mouse buttons to avoid headless pointer recentering.
// Rendering and hardware acceptance must use the ordinary mode.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'

const mode=process.argv[2]||'mission'
assert(['mission','echo','tour','training'].includes(mode),'Choose mission, echo, tour or training')
const software=process.env.PROFILE_SW==='1'
const logicOnly=process.env.PROFILE_LOGIC_ONLY==='1'
const width=Number(process.env.PROFILE_WIDTH||(software?640:1280))
const height=Number(process.env.PROFILE_HEIGHT||(software?440:720))
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page
const errors=[]
try{
 await server.listen()
 const origin='http://127.0.0.1:'+server.httpServer.address().port
 const args=['--mute-audio',...(software?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote']:[])]
 const headless=process.env.PROFILE_HEADED!=='1'
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args,headless}:{channel:'chrome',args,headless})
 page=await browser.newPage({viewport:{width,height}})
 page.setDefaultTimeout(90000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.on('requestfailed',r=>errors.push(r.url()))
 await page.addInitScript(software=>{if(software)localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0,shake:0}))},software)
 if(mode==='echo')await page.addInitScript(()=>{
   // Unlock only: reproduce the verified prior Dawn best in a fresh profile.
   // Echo itself starts at the ordinary spawn without a checkpoint.
   if(!localStorage.getItem('meridian.mission.v1.crimson-dawn.best'))localStorage.setItem('meridian.mission.v1.crimson-dawn.best','8935')
 })
 const until=(fn,arg,timeout=90000)=>page.waitForFunction(fn,arg,{polling:100,timeout})
 const state=s=>until(s=>qa.state===s,s)
 const key=k=>page.keyboard.press(k)
 const click=name=>page.getByRole('button',{name,exact:true}).click()
 const read=()=>page.evaluate(()=>({state:qa.state,point:qa.hero.p.toArray(),ground:qa.hero.ground,crouch:qa.hero.crouch,yaw:qa.camera.yaw,prompt:document.querySelector('#prompt').textContent,goal:document.querySelector('#goal').textContent,mission:qa.operation.active?qa.operation.run.current()?.id:null,time:qa.sim.time,hp:qa.sim.hp,ammo:qa.sim.ammo,units:qa.sim.remaining,score:qa.sim.score}))
 const log=async label=>console.log(label,JSON.stringify(await read()))
 async function hold(k,fn,arg,timeout){
   await page.keyboard.down(k)
   try{await until(fn,arg,timeout)}finally{await page.keyboard.up(k)}
 }
 const ready=async()=>{
   await until(()=>window.qa&&document.querySelector('#load').hidden)
   if(logicOnly)await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 }
 const pulse=async down=>{
   if(!logicOnly){if(down)await page.mouse.down();else await page.mouse.up();return}
   await page.evaluate(down=>{
     if(down)document.querySelector('canvas').dispatchEvent(new MouseEvent('mousedown',{button:0,buttons:1,bubbles:true}))
     else window.dispatchEvent(new MouseEvent('mouseup',{button:0,buttons:0}))
   },down)
 }
 const current=id=>until(id=>qa.operation.run.current()?.id===id,id)
 const prompt=text=>until(text=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes(text),text)
 async function approach(k,text){
   await hold(k,text=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes(text),text)
   await prompt(text)
   await key('e')
 }
 async function skip(id){
   await page.locator('#film[data-film="'+id+'"]').waitFor()
   await key('Space')
 }
 // Headless pointer lock can shift the view when the menu cursor is captured.
 // Align through the same public mousemove handler with a synthetic relative
 // view event. No assignment to camera state. This is not a hardware mouse test.
 async function north(){
   const angle=await page.evaluate(()=>{
     const yaw=Math.atan2(Math.sin(qa.camera.yaw),Math.cos(qa.camera.yaw))
     window.dispatchEvent(new MouseEvent('mousemove',{movementX:Math.round(yaw/(.002*qa.cfg.mouse)),buttons:1}))
     return Math.atan2(Math.sin(qa.camera.yaw),Math.cos(qa.camera.yaw))
   })
   assert(Math.abs(angle)<.012,'Could not align the camera through view input: '+angle)
   console.log('Camera aligned north through relative view input',angle)
 }
 // Continuous movement using only the public relative-view and walk input,
 // with read-only coordinates to stop or correct the route.
 async function go(x,z,label){
   for(let attempt=0;attempt<5;attempt++){
     const p=(await read()).point,distance=Math.hypot(x-p[0],z-p[2])
     if(distance<.65){console.log(label,p.map(v=>+v.toFixed(2)));return}
     await page.evaluate(({x,z})=>{
       const p=qa.hero.p,desired=Math.atan2(p.x-x,p.z-z),delta=qa.camera.yaw-desired
       window.dispatchEvent(new MouseEvent('mousemove',{movementX:Math.round(Math.atan2(Math.sin(delta),Math.cos(delta))/(.002*qa.cfg.mouse)),buttons:1}))
     },{x,z})
     const sprint=distance>8,k=sprint?'Shift':'Alt'
     await page.keyboard.down(k)
     try{
       await hold('w',({x,z,start})=>{const p=qa.hero.p;return Math.hypot(p.x-x,p.z-z)<(Math.hypot(x-start[0],z-start[2])>8?1.5:.4)||((x-start[0])*(x-p.x)+(z-start[2])*(z-p.z))<0||qa.state!=='Game'},{x,z,start:p},30000)
     }finally{await page.keyboard.up(k)}
     await page.waitForTimeout(200)
   }
   throw Error('Could not approach '+label+' at '+JSON.stringify((await read()).point))
 }
 async function interact(text,next){
   await prompt(text);await key('e');await current(next);await log(text)
 }
 await page.goto(origin+'/?test');await ready()
 console.log('Loaded',mode,browser.version(),await page.evaluate(()=>[qa.v.gpu,qa.cfg.quality,qa.v.renderer.domElement.width,qa.v.renderer.domElement.height]))
 if(mode==='tour'){
   await click('Free exploration');await state('Game');await north()
   await hold('c',()=>qa.hero.crouch);await until(()=>!qa.hero.crouch)
   await key('Space');await until(()=>qa.hero.p.y>.23);await until(()=>qa.hero.ground&&qa.hero.p.y<.12)
   await log('Crouch, jump and landing')
   await hold('w',()=>qa.hero.p.z<.65)
   // Keep pushing the closed doors for simulated movement, not a wall-clock delay.
   await page.keyboard.down('w')
   try{await until(()=>qa.hero.p.z<.47);assert((await read()).point[2]>.25)}finally{await page.keyboard.up('w')}
   await key('e');await until(()=>qa.panels[0].g.position.x>2.6||qa.panels[0].g.position.x< -2.6)
   await hold('w',()=>qa.hero.p.z< -4.3);await log('Door and atrium')
   await hold('w',()=>qa.hero.p.z< -28&&qa.hero.p.y< -4.1);await log('Stairs and gallery')
   await hold('w',()=>qa.hero.p.z< -34.5)
   await approach('d','Inspect gold');await until(()=>document.querySelector('#fieldNotesCount').textContent.includes('1 / 6'))
   await log('Reached an exhibit and collected a field note without placement')
   await hold('a',()=>qa.hero.p.x<.26)
   await page.keyboard.down('Shift')
   try{await hold('s',()=>qa.hero.p.z>1)}finally{await page.keyboard.up('Shift')}
   await log('Returned from gallery to square')
   await key('Escape');await click('Restart');await until(()=>qa.state==='Game'&&Math.abs(qa.hero.p.z-10)<.1)
   await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await state('Paused');await click('Main menu')
 }
 if(mode==='training'){
   await click('Training facility');await page.locator('select').first().selectOption('0');await click('Start training')
   await until(()=>qa.sim.active&&qa.sim.time>.1)
   assert.equal((await read()).units,3)
   await page.mouse.down({button:'right'});await until(()=>qa.camera.aim>.98)
   await page.mouse.down();await until(()=>qa.sim.ammo[0]<12);await page.mouse.up()
   await log('Actual aim and pulse consumed ammo')
   await key('r');await until(()=>qa.sim.charge>0);await until(()=>qa.sim.ammo[0]===12)
   await page.mouse.up({button:'right'});await key('2');await until(()=>qa.sim.slot===1&&!qa.sim.swap)
   await key('q');await until(()=>qa.camera.side===-1)
   await key('Escape');await state('Paused')
   const paused=(await read()).time
   await page.waitForTimeout(1200);assert.equal((await read()).time,paused)
   await click('Restart');await until(()=>qa.sim.time>.1&&qa.sim.slot===0)
   assert.equal((await read()).units,3);assert.equal((await read()).score,0)
   await log('Reload, equipment, shoulder, pause and restart')
   await key('Escape');await click('Main menu')
 }
 if(mode==='echo'){
   await click('Mission selection');await click('02 · LANTERN ECHO')
   await page.locator('select').selectOption('0');await click('Start mission')
   await skip('briefing');await skip('arrival');await until(()=>qa.operation.active&&!qa.operation.modal)
   await north();await approach('w','Speak with Vale');await current('proof')
   const traverse=async points=>{for(const [x,z,label] of points)await go(x,z,label)}
   await traverse([[0,20,'south crossing'],[-30,20,'west avenue'],[-30,-5.4,'west approach'],[-22,-5.4,'print entrance'],[-22,-8.2,'print proof']])
   await interact('Read the print proof','tram')
   await go(-22,-6.75,'printer ticket');await interact('printer’s ticket','tram')
   assert(await page.evaluate(()=>qa.operation.run.data.done.includes('ticket')))
   await traverse([[-22,-5.4,'leave print'],[-30,-5.4,'west avenue return'],[-30,20,'west crossing'],[0,20,'square crossing'],[30,20,'east avenue'],[30,-5.4,'east approach'],[22,-5.4,'tram entrance'],[22,-8.2,'tram symbols']])
   await prompt('Read the ticket symbols');await key('e')
   const tiles=page.locator('#challenge .tiles button'),sequence=page.locator('#challenge .sequence span')
   await sequence.first().waitFor()
   const symbols=await tiles.allTextContents(),target=await sequence.allTextContents()
   for(const symbol of target)await key(String(symbols.indexOf(symbol)+1))
   await current('entrance');await log('Tram puzzle solved')
   await traverse([[22,-5.4,'leave tram'],[30,-5.4,'east avenue return'],[30,20,'east crossing'],[0,20,'square return'],[0,2,'bank entrance'],[0,-4,'atrium']])
   await current('register-rings')
   await go(0,-13,'register rings');await prompt('Align the register rings');await key('e')
   await page.locator('#challenge button.dial').first().waitFor()
   for(const [i,s] of (await page.locator('#challenge button.dial').allTextContents()).entries())
     for(let j='↑→↓←'.indexOf(s);j<4;j++)await key(String(i+1))
   await current('descent');await log('Register rings solved')
   await go(0,-28,'gallery descent');await current('plate')
   await go(1,-29.25,'postcard');await interact('conductor’s postcard','plate')
   assert(await page.evaluate(()=>qa.operation.run.data.done.includes('dedication')))
   await go(-.8,-31,'name plate');await interact('Recover the name plate','register')
   await go(0,-39.5,'register');await interact('Restore the names','night-echo')
   await skip('complication');await until(()=>qa.sim.active&&!qa.operation.modal&&qa.sim.time>.1)
   await key('2');await until(()=>qa.sim.slot===1&&!qa.sim.swap)
   await page.keyboard.down('f')
   try{await pulse(true);await until(()=>qa.sim.remaining===0||qa.sim.ammo[1]===0||qa.sim.hp===0)}
   finally{await pulse(false);await page.keyboard.up('f')}
   await log('Night echo encounter')
   await current('remembrance');await north();await hold('w',()=>qa.operation.filming)
   await skip('finale');await state('Mission completed')
   const result=await page.evaluate(()=>({score:qa.operation.score,best:qa.operation.run.best,checkpoint:qa.operation.run.saved}))
   assert.equal(result.score.count,10);assert.equal(result.score.opts,2);assert.equal(result.checkpoint,false);assert(result.best>3100)
   console.log('Lantern Echo completed',result)
   await click('Main menu');await page.reload();await ready();await click('Mission selection');await click('02 · LANTERN ECHO')
   assert.match(await page.locator('nav small').first().textContent(),/Completed.*Best [1-9]/)
   assert.equal(await page.evaluate(()=>localStorage.getItem('meridian.mission.v1.crimson-dawn.best')),'8935')
   assert.equal(await page.evaluate(()=>localStorage.getItem('meridian.mission.v1.crimson-dawn.checkpoint')),null)
 }
 if(mode==='mission'){
   await click('Play mission');await page.locator('select').selectOption('0');await click('Start mission')
   await skip('briefing');await skip('arrival');await until(()=>qa.operation.active&&!qa.operation.modal);await north();await log('Mission entry')
   await approach('w','Speak with Vale');await current('atrium');await log('Vale')
   await approach('w','Play Prism')
   const tiles=page.locator('#challenge .tiles button'),sequence=page.locator('#challenge .sequence span')
   await sequence.first().waitFor()
   const symbols=await tiles.allTextContents(),target=await sequence.allTextContents()
   await key(String((symbols.indexOf(target[0])+1)%4+1));await page.locator('#challenge .wrong').waitFor()
   await key('r');for(const symbol of await sequence.allTextContents())await key(String(symbols.indexOf(symbol)+1))
   await current('tide');await log('Prism incorrect input, reset and solved')
   await approach('w','Tune the rings');await page.locator('#challenge button.dial').first().waitFor()
   for(const [i,s] of (await page.locator('#challenge button.dial').allTextContents()).entries())
     for(let j='↑→↓←'.indexOf(s);j<4;j++)await key(String(i+1))
   await current('gallery');await log('Light engine solved')
   await approach('w','sky notes');await current('gold');await log('Gallery reached and first fragment collected')
   // A genuine checkpoint reload, using the public pause and Continue controls.
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('meridian.mission.v1.crimson-dawn.checkpoint')))
   await key('Escape');await state('Paused');await click('Main menu')
   await page.reload();await ready();await click('Continue');await current('gold');await north()
   assert.deepEqual(await page.evaluate(()=>qa.operation.run.data.done),saved.done)
   assert.deepEqual(await page.evaluate(()=>qa.operation.run.data.crew),saved.crew)
   await log('Checkpoint persisted across reload')
   await approach('d','lost letter');await until(()=>qa.operation.run.data.done.includes('letter'))
   // Each fragment sits on an alternating side of the gallery. Stay on
   // the letter/ingot side first; do not walk past it on the opposite side.
   for(const [side,text,next] of [[1,'solar ingots','jewel'],[-1,'evening star','dial'],[1,'astrolabe','sun'],[0,'Lift the dawn core','echo']]){
     const x=(await read()).point[0]
     const target=side*.8
     if(Math.abs(x-target)>.4)await hold(x<target?'d':'a',({target,right})=>right?qa.hero.p.x>=target:qa.hero.p.x<=target,{target,right:x<target},12000)
     await approach('w',text);await current(next);await log(text)
   }
   await skip('complication');await until(()=>qa.sim.active&&!qa.operation.modal&&qa.sim.time>.1)
   await key('2');await until(()=>qa.sim.slot===1&&!qa.sim.swap)
   await page.keyboard.down('f')
   try{
     await pulse(true)
     await until(()=>qa.sim.remaining===0||qa.sim.ammo[1]===0||qa.sim.hp===0)
   }finally{await pulse(false);await page.keyboard.up('f')}
   await log('Echo encounter')
   await current('seal');await north();await hold('w',()=>qa.operation.filming);await skip('finale');await state('Mission completed')
   const result=await page.evaluate(()=>({score:qa.operation.score,best:qa.operation.run.best,checkpoint:qa.operation.run.saved}))
   assert.equal(result.score.count,12);assert.equal(result.score.opts,2);assert.equal(result.checkpoint,false);assert(result.best>6400)
   console.log('Mission completed',result)
   await click('Main menu');await page.reload();await ready();await click('Mission selection')
   assert.match(await page.locator('nav small').first().textContent(),/Completed.*Best [1-9]/)
 }
 assert.deepEqual(errors,[])
 console.log('PASS',mode,'no browser errors')
}catch(error){
 console.error('Last state',await page?.evaluate(()=>({state:window.qa?.state,point:window.qa?.hero?.p.toArray(),prompt:document.querySelector('#prompt')?.textContent,goal:document.querySelector('#goal')?.textContent,body:document.body.innerText.slice(0,1500)})).catch(()=>null),errors)
 throw error
}finally{
 try{await browser?.close()}finally{await server.close()}
}
