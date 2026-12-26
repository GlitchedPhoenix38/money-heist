// Actual public-input challenge attempts. No combat/score/time/health changes,
// no position placement. Synthetic relative view and mouse-button events use
// public handlers to avoid headless pointer-lock recentering. PROFILE_SW=1 suppresses world/portrait draws after loading for functional QA.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const mode=process.argv[2]||'survival'
assert(['survival','relay'].includes(mode))
const difficulty=Number(process.env.CHALLENGE_DIFFICULTY||0)
assert([0,1,2].includes(difficulty),'CHALLENGE_DIFFICULTY must be 0, 1, or 2')
const count=Number(process.env.CHALLENGE_COUNT||1)
assert(Number.isInteger(count)&&count>=1&&count<=7,'CHALLENGE_COUNT must be 1–7')
const category='survival:'+difficulty+':'+count
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page
const errors=[]
try{
 await server.listen()
 const software=process.env.PROFILE_SW==='1'
 const args=['--mute-audio',...(software?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote']:[])]
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
 page=await browser.newPage({viewport:{width:software?480:640,height:software?320:440}})
 page.setDefaultTimeout(60000)
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('requestfailed',r=>errors.push(r.url()))
 await page.addInitScript(()=>{
   if(!sessionStorage.getItem('challenge-seeded')){
     localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.5,density:0,volume:0,music:0,fx:0,shake:0}))
     sessionStorage.setItem('challenge-seeded','1')
   }
 })
 const until=(fn,arg,timeout=60000)=>page.waitForFunction(fn,arg,{polling:50,timeout})
 const click=name=>page.getByRole('button',{name,exact:true}).click()
 const key=k=>page.keyboard.press(k)
 const ready=async()=>{await until(()=>window.qa&&document.querySelector('#load').hidden);if(software)await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})}
 const point=()=>page.evaluate(()=>qa.hero.p.toArray())
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test');await ready()
 if(mode==='survival'){
   await click('Training facility')
   await page.locator('select').first().selectOption(String(difficulty))
   await page.locator('select').last().selectOption(String(count))
   await click('Survival · 3 waves')
   const read=()=>page.evaluate(()=>({wave:qa.sim.survivalWave,remaining:qa.sim.remaining,hp:qa.sim.hp,score:qa.sim.score,time:qa.sim.time,ammo:qa.sim.ammo[0],state:qa.state,ending:qa.sim.ending}))
   for(let wave=1;wave<=3;wave++){
     await until(({wave,count})=>qa.sim.survivalWave===wave&&qa.sim.remaining===count&&!qa.sim.ending,{wave,count})
     await page.evaluate(()=>document.querySelector('canvas').dispatchEvent(new PointerEvent('pointerdown',{pointerType:'mouse',pointerId:1,button:2,buttons:2,bubbles:true})))
     try{
       await until(()=>qa.camera.aim>.9)
       // Use the actual camera-ray error (read-only) and compensate for
       // shoulder offset after each input. Move out of cover if ray is blocked.
       for(let shot=0;shot<count*8;shot++){
         const before=await read()
         if(before.remaining===0||before.wave!==wave||before.ending)break
         if(!before.ammo){await key('r');await until(()=>qa.sim.ammo[0]===12)}
         for(let i=0;i<12;i++){
           const target=await page.evaluate(()=>{
             const a=qa.sim.bots.pool.find(a=>a.active&&a.hp)
             if(!a)return null
             const c=qa.v.camera.position,dx=a.p.x-c.x,dy=c.y-a.p.y,dz=a.p.z-c.z
             const desiredYaw=Math.atan2(-dx,-dz),desiredPitch=Math.atan2(dy,Math.hypot(dx,dz))
             const yaw=Math.atan2(Math.sin(qa.camera.yaw-desiredYaw),Math.cos(qa.camera.yaw-desiredYaw))
             const pitch=desiredPitch-qa.camera.pitch,f=.002*qa.cfg.mouse*qa.cfg.aimSpeed
             window.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',pointerId:1,movementX:Math.round(yaw/f),movementY:Math.round(pitch/f),buttons:2}))
             return Math.hypot(yaw,pitch)
           })
           if(target===null||target<.004)break
           await page.waitForTimeout(50)
         }
         const ray=await page.evaluate(()=>{
           const a=qa.sim.bots.pool.find(a=>a.active&&a.hp);if(!a)return null
           const cam=qa.v.camera,dir=cam.getWorldDirection(a.p.clone()),diff=a.p.clone().sub(cam.position),distance=diff.length()
           const wall=qa.phys.range(cam.position,dir,46)
           return {off:Math.sqrt(Math.max(0,distance*distance-diff.dot(dir)**2)),wall,distance,bot:a.p.toArray(),camera:cam.position.toArray(),dir:dir.toArray(),aim:qa.camera.aim}
         })
         if(!ray)break
         if(shot>0)console.log('Aim retry',wave,shot,JSON.stringify(ray))
         if(ray.wall<ray.distance-.5){
           await page.keyboard.down(shot%2?'a':'d');await page.waitForTimeout(850);await page.keyboard.up(shot%2?'a':'d')
           continue
         }
         await until(()=>qa.sim.cool===0||qa.sim.ending)
         const ammo=(await read()).ammo
         // Playwright's headless locked-pointer click recenters the view just
         // before the pulse (confirmed by actual ray traces). Dispatch ordinary
         // mouse button events through the original canvas/window handlers,
         // without changing camera, combat or simulation state.
         await page.evaluate(()=>{
           document.querySelector('canvas').dispatchEvent(new PointerEvent('pointerdown',{pointerType:'mouse',pointerId:1,button:0,buttons:3,bubbles:true}))
           window.dispatchEvent(new PointerEvent('pointerup',{pointerType:'mouse',pointerId:1,button:0,buttons:2}))
         })
         await until(({ammo,wave})=>qa.sim.ammo[0]<ammo||qa.sim.survivalWave!==wave||qa.sim.ending,{ammo,wave},10000)
         const after=await read()
         if(after.remaining===0||after.wave!==wave||after.ending)break
       }
       assert((await read()).hp>0,'Survival failed')
       await until(n=>qa.sim.survivalWave>n||qa.state==='Training complete',wave,15000)
       console.log('Public pulses cleared wave',wave,await read())
       if(wave<3)assert.equal(await page.evaluate(()=>localStorage.getItem('meridian.foundry.v1')),null)
     }finally{await page.evaluate(()=>window.dispatchEvent(new PointerEvent('pointerup',{pointerType:'mouse',pointerId:1,button:2,buttons:0})))}
   }
   await until(()=>qa.state==='Training complete')
   const record=await page.evaluate(()=>JSON.parse(localStorage.getItem('meridian.foundry.v1')).records)
   assert.equal(record[category].completed,1);assert(record[category].bestScore>0);assert(record[category].fastest>0)
   assert.equal(Object.keys(record).length,1)
   await click('Main menu');await page.reload();await ready();await click('Training facility')
   await page.locator('select').first().selectOption(String(difficulty));await page.locator('select').last().selectOption(String(count))
   assert.match(await page.locator('.foundryRecords').innerText(),/Survival best\s+[1-9]/)
   assert.equal(await page.evaluate(()=>localStorage.getItem('meridian.mission.v1.crimson-dawn.best')),null)
   console.log('PASS genuine '+['Easy','Normal','Hard'][difficulty]+' '+count+'-drone three-wave survival and persistent record',record)
 }else{
   await click('Free exploration');await key('j')
   await click('Meridian relay')
   const goal=()=>page.locator('#goal').innerText()
   const go=async(x,z,label)=>{
     // Recompute bearing between segments through the public relative view
     // handler; no direct camera or player assignment.
     for(let attempt=0;attempt<5;attempt++){
       const p=await point(),distance=Math.hypot(x-p[0],z-p[2])
       if(distance<.65){console.log(label,p.map(v=>+v.toFixed(2)));return}
       await page.evaluate(({x,z})=>{
         const p=qa.hero.p,desired=Math.atan2(p.x-x,p.z-z)
         const delta=qa.camera.yaw-desired
         window.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',pointerId:1,movementX:Math.round(Math.atan2(Math.sin(delta),Math.cos(delta))/(.002*qa.cfg.mouse)),buttons:1}))
       },{x,z})
       const sprint=distance>8
       if(sprint)await page.keyboard.down('Shift')
       else await page.keyboard.down('Alt')
       await page.keyboard.down('w')
       try{await until(({x,z,start})=>{const p=qa.hero.p;return Math.hypot(p.x-x,p.z-z)<(Math.hypot(x-start[0],z-start[2])>8?1.5:.4)||((x-start[0])*(x-p.x)+(z-start[2])*(z-p.z))<0||qa.state!=='Game'},{x,z,start:p},30000)}
       catch(e){throw Error('Route blocked at '+JSON.stringify(await point())+' approaching '+label,{cause:e})}
       finally{await page.keyboard.up('w');await page.keyboard.up(sprint?'Shift':'Alt')}
       await page.waitForTimeout(200)
     }
     throw Error('Could not approach '+label+' at '+JSON.stringify(await point()))
   }
   const inspect=async(prompt,next)=>{
     await until(t=>!document.querySelector('#prompt').hidden&&document.querySelector('#prompt').textContent.includes(t),prompt,10000)
     await key('e');await until(t=>document.querySelector('#goal').textContent.includes(t),next)
     console.log('Relay',await goal())
   }
   await go(0,6.25,'square mosaic');await inspect('Examine sun mosaic','West Print Room')
   await go(0,20,'south crossing');await go(-30,20,'west avenue');await go(-30,-5.4,'west approach')
   await go(-22,-5.4,'print entrance');await go(-22,-8.2,'print proof');await inspect('Read the proof','East Tram Shelter')
   await go(-22,-5.4,'leave print');await go(-30,-5.4,'west avenue return');await go(-30,20,'west crossing')
   await go(0,20,'square crossing');await go(30,20,'east avenue');await go(30,-5.4,'east approach')
   await go(22,-5.4,'tram entrance');await go(22,-8.2,'tram ledger');await inspect('Read tram ledger','Atrium rings')
   await go(22,-5.4,'leave tram');await go(30,-5.4,'east avenue return');await go(30,20,'east crossing')
   await go(0,20,'square return');await go(0,2,'bank entrance')
   await until(()=>document.querySelector('#prompt').textContent.includes('Open doors'))
   await key('e');await until(()=>Math.abs(qa.panels[0].g.position.x)>2.9)
   await go(0,-9.6,'atrium rings (far side, clear of pedestrian routes)');await inspect('Examine atrium rings','Gallery seal')
   await go(0,-27.8,'stairs');await go(0,-40,'gallery seal');await inspect('Inspect seal','Finished')
   const finished=await page.evaluate(()=>JSON.parse(localStorage.getItem('meridian.field.v1')))
   assert(finished.relayBest>0);assert.deepEqual(finished.completed,[])
   await key('Escape');await click('Main menu');await page.reload();await ready();await click('Free exploration');await key('j')
   assert.match(await page.getByRole('button',{name:/Meridian relay · Best/}).textContent(),/Best [1-9]/)
   console.log('PASS genuine ordered relay with persistent personal best',finished)
 }
 assert.deepEqual(errors,[])
}catch(e){
 console.error('Failure',await page?.evaluate(()=>({state:window.qa?.state,point:window.qa?.hero.p.toArray(),goal:document.querySelector('#goal')?.textContent,prompt:document.querySelector('#prompt')?.textContent,sim:window.qa&&{wave:qa.sim.survivalWave,hp:qa.sim.hp,score:qa.sim.score,remaining:qa.sim.remaining,ammo:qa.sim.ammo,ending:qa.sim.ending}})).catch(()=>null),errors)
 throw e
}finally{try{await browser?.close()}finally{await server.close()}}
