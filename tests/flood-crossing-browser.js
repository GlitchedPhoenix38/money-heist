// Actual browser keyboard/mouse, story graph, real Rapier controller and
// IndexedDB. Optional renderer-only suppression is explicitly not rendered QA.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {crossingFixture} from './flood-crossing-fixture.js'
import {occupantPositions} from '../src/story/flood-release.js'
import {waterLedger} from '../src/story/flood-water.js'
import {sixPrivacy} from '../src/story/flood-six.js'
import {floodGraph as v10} from '../src/story/flood-dividend.js'
import {floodPreviewGraphV9 as v9} from '../src/story/flood-preview-v9.js'
import {floodPreviewGraphV8 as v8} from '../src/story/flood-preview-v8.js'
import {validateStoryState} from '../src/story/saves.js'
import {guideLane} from '../src/story/flood-crossing.js'

const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen()
const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-zygote','--mute-audio','--disable-gpu-compositing','--disable-gpu-rasterization']})
try{
 for(const scenario of ['ramp','lift'].filter(s=>!process.env.CROSS_SCENARIO||s===process.env.CROSS_SCENARIO)){
  const fixture=crossingFixture(scenario,{result:scenario==='lift'}),old=fixture.state,ledger=waterLedger(old),people=occupantPositions(old)
  const context=await browser.newContext({viewport:{width:960,height:540}})
  await context.addInitScript(textScale=>{if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.5,adaptive:0,shadow:0,density:0,volume:0,textScale}))},scenario==='ramp'?100:200)
  const page=await context.newPage();page.setDefaultTimeout(90000)
  if(process.env.CROSS_RUNTIME_FIXTURE==='1'){
   await page.route('**/src/rendering/view.js*',async route=>{
    const response=await route.fetch(),source=await response.text()
    const patched=source.replace(/function render\([^)]*\)\s*\{/,'$&return;').replace(/function renderStory\([^)]*\)\s*\{/,'$&return;')
    if((patched.match(/\{return;/g)?.length??0)!==(source.match(/\{return;/g)?.length??0)+2)throw Error('Unable to install renderer-only fixture')
    await route.fulfill({response,body:patched})
   })
   console.log('RENDER-SUPPRESSED BROWSER RUNTIME FIXTURE; NOT RENDERED QA')
  }
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error('page error:',e.message)});page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error('console error:',m.text())}})
  const button=name=>page.getByRole('button',{name,exact:true}),ui=page.locator('.flood-ui'),dialog=page.locator('.flood-dialog')
  const ready=beat=>page.waitForFunction(b=>{const e=document.querySelector('.flood-ui');return e?.dataset.beat===b&&e.dataset.busy==='false'},beat)
  const choose=async name=>{const b=button(name);await b.waitFor();await b.focus();await page.keyboard.press('Enter')}
  const step=async(name,next)=>{await page.locator('.flood-interact button:enabled').waitFor();await page.keyboard.press('e');await choose(name);await ready(next)}
  const get=()=>ui.evaluate(e=>({x:+e.dataset.x,y:+e.dataset.y,z:+e.dataset.z,beat:e.dataset.beat,actor:e.dataset.actor,distance:+e.dataset.guideDistance,armed:e.dataset.guideArmed==='true',checked:e.dataset.guideChecked==='true',reason:e.dataset.guideReason}))
  async function walk(x,z,tol=.26){
   for(let i=0;i<90;i++){
    const q=await get(),dx=x-q.x,dz=z-q.z;if(Math.hypot(dx,dz)<tol)return
    assert(await dialog.isHidden(),'Unexpected dialog during movement')
    const axis=Math.abs(dx)>Math.abs(dz)?'x':'z',delta=axis==='x'?dx:dz,key=axis==='x'?(delta<0?'a':'d'):(delta<0?'w':'s')
    const target=q[axis]+Math.sign(delta)*Math.min(Math.abs(delta),1.5)
    await page.keyboard.down(key)
    try{await page.waitForFunction(({axis,target,direction})=>{const e=document.querySelector('.flood-ui');if(!e)return false;const n=+e.dataset[axis];return direction<0?n<=target+.10:n>=target-.10},{axis,target,direction:Math.sign(delta)},{polling:50,timeout:10000})}
    catch(e){throw Error('Movement blocked '+JSON.stringify({q,at:await get(),x,z})+' / '+e.message)}
    finally{await page.keyboard.up(key)}
   }
   throw Error('walk timeout '+JSON.stringify({q:await get(),x,z}))
  }
  async function snapshot(){
   return page.evaluate(ids=>new Promise((resolve,reject)=>{
    const req=indexedDB.open('grand-heist-story-v1',1)
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>{const db=req.result,tx=db.transaction(['slots','quarantine'],'readonly'),slots=tx.objectStore('slots'),q=tx.objectStore('quarantine'),rows=ids.map(id=>slots.get(id+':story')),quarantine=q.getAll()
     tx.oncomplete=()=>{db.close();resolve({rows:rows.map(r=>r.result??null),quarantine:quarantine.result})};tx.onabort=()=>{db.close();reject(tx.error)}
    }
   }),[v8.id,v9.id,v10.id])
  }
  async function verifyPeople(){
   const rows=JSON.parse(await ui.getAttribute('data-shelter-roster'))
   assert.equal(rows.length,18);assert.equal(new Set(rows.map(p=>p.id)).size,18)
   assert.deepEqual(rows,people.map(({id,position})=>({id,position})))
   assert.match(await ui.locator('.flood-roster').innerText(),/7 IN SHELTER \/ 11 RECEIVED/)
   assert.deepEqual(JSON.parse(await ui.getAttribute('data-water-ledger')),ledger)
  }
  const base='http://127.0.0.1:'+server.httpServer.address().port
  await page.route(base+'/__cross-seed',r=>r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Disposable checkpoint fixture</title>'}))
  await page.goto(base+'/__cross-seed')
  await page.evaluate(async ({old,archived})=>{
   const {floodPreviewGraphV8:g8}=await import('/src/story/flood-preview-v8.js'),{floodPreviewGraphV9:g9}=await import('/src/story/flood-preview-v9.js'),{openStorySaves}=await import('/src/story/saves.js')
   for(const [graph,state] of [[g8,archived],[g9,old]]){const store=await openStorySaves(graph),r=await store.save('story',state,null);store.close();if(!r.ok)throw Error(r.reason)}
  },{old,archived:fixture.archived})
  const before=await snapshot()
  await page.evaluate(()=>sessionStorage.setItem('grand-heist-flood-preview','1'))
  await page.goto(base);console.log(scenario,'booting seeded genuine v9 checkpoint')
  await choose('Continue story');await ready('cross-guide-brief');console.log(scenario,'C09 brief ready')
  await verifyPeople();assert.equal((await get()).actor,'nell')
  await page.locator('.flood-interact button:enabled').waitFor();await page.keyboard.press('e')
  assert.match(await dialog.innerText(),scenario==='ramp'?/Tamsin has agreed.*ramp/:/Ivo has agreed.*lift/)
  assert.equal(await button(scenario==='ramp'?'Rehearse the lift approach':'Rehearse the ramp approach').count(),0)
  await choose(scenario==='ramp'?'Rehearse the ramp approach':'Rehearse the lift approach');await ready('cross-guide')
  console.log(scenario,'guide ready');const checkpoint=await snapshot();assert.deepEqual(checkpoint.rows.slice(0,2),before.rows.slice(0,2))
  await button('G / E Start guidance').click()
  await page.waitForFunction(()=>+document.querySelector('.flood-ui').dataset.guideDistance>.1)
  await page.keyboard.press('Space')
  const stopped=await get();console.log(scenario,'brake at',stopped.distance);assert(!stopped.armed);assert(stopped.distance>0)
  await page.waitForTimeout(300);assert.equal((await get()).distance,stopped.distance)
  assert.deepEqual(await snapshot(),checkpoint)
  await page.keyboard.press('g');assert((await get()).armed)
  await walk(guideLane.startX+1.1,guideLane.guideZ+1.5)
  await page.waitForFunction(()=>document.querySelector('.flood-ui').dataset.guideReason==='lane')
  const off=await get();await page.waitForTimeout(240);assert.equal((await get()).distance,off.distance)
  await page.keyboard.press('Escape');await button('Resume').waitFor();await choose('Resume')
  assert(!(await get()).armed)
  await page.keyboard.press('i');assert.match(await dialog.innerText(),/7 in shelter; 11 received/);assert.equal(await dialog.locator('.flood-water-ledger section').count(),5);await page.keyboard.press('Escape')
  await page.keyboard.press('l');assert.match(await dialog.innerText(),sixPrivacy(old)==='redacted'?/Consented statement: Six people/:/retained under seal/);await page.keyboard.press('Escape')
  await page.reload();await choose('Continue story');await ready('cross-guide');await verifyPeople()
  console.log(scenario,'partial reload reset');assert.equal((await get()).distance,0);assert(!(await get()).armed);assert.deepEqual(await snapshot(),checkpoint)
  await page.keyboard.press('g')
  async function drive(limit){
   for(let i=0;i<36;i++){
    const q=await get();if(q.distance>=limit-.0002)return
    await walk(guideLane.startX+q.distance+1.52,guideLane.guideZ)
    await page.waitForFunction(goal=>+document.querySelector('.flood-ui').dataset.guideDistance>=goal,Math.min(limit-.0001,q.distance+.25),{polling:50,timeout:15000})
   }
   throw Error('guidance did not reach '+limit+' / '+JSON.stringify(await get()))
  }
  await drive(guideLane.half);console.log(scenario,'inspection stop');assert.equal((await get()).distance,guideLane.half);assert.equal((await get()).reason,'inspection');assert(!(await get()).checked)
  const inspection=await get();await page.waitForTimeout(300);assert.equal((await get()).distance,inspection.distance)
  assert.deepEqual(await snapshot(),checkpoint);await page.keyboard.press('g');await drive(guideLane.length)
  console.log(scenario,'guide complete');await walk(-15.4,guideLane.guideZ);await button('E Confirm rehearsal').waitFor()
  assert.equal((await get()).distance,guideLane.length);assert((await get()).checked);assert.match(await ui.locator('.flood-interact p').innerText(),/100%/);assert.equal(await ui.getAttribute('data-guide-support'),scenario==='ramp'?'Tamsin Breck':'Ivo Pell');const supportPosition=(await ui.getAttribute('data-guide-support-position')).split(',').map(Number);assert(Math.abs(supportPosition[0]-(guideLane.endX-.9))<.01)
  if(process.env.CROSS_CAPTURE)await page.screenshot({path:process.env.CROSS_CAPTURE+'-'+scenario+'-guide.png'})
  await page.keyboard.press('e');await ready('cross-berth');console.log(scenario,'Ada receiving handoff');await verifyPeople();assert.equal((await get()).actor,'ada')
  await walk(2.9,-148.7);await walk(2.9,-155.6);await step('Reserve seven empty places','cross-ready')
  await page.reload();await choose('Continue story');await ready('cross-ready');await verifyPeople()
  await walk(2.9,-159);await step('Confirm readiness; keep crossing closed','ended')
  assert.match(await dialog.innerText(),/Eleven received; seven sheltered/);assert.match(await dialog.innerText(),/No new receipt, no cargo disposition, no final crossing/);assert.match(await dialog.innerText(),scenario==='ramp'?/Tamsin helped Nell.*ramp/:/Ivo helped Nell.*lift/)
  const terminal=await snapshot();assert.deepEqual(terminal.rows.slice(0,2),before.rows.slice(0,2));assert.deepEqual(terminal.quarantine,before.quarantine)
  assert.equal(terminal.rows[2].current.state.ending,'crossing-prepared');assert(validateStoryState(v10,terminal.rows[2].current.state))
  assert.deepEqual(occupantPositions(terminal.rows[2].current.state),people)
  if(process.env.CROSS_CAPTURE)await page.screenshot({path:process.env.CROSS_CAPTURE+'-'+scenario+'-ready.png'})
  await page.reload();await page.getByText('PRE-CROSSING / READY',{exact:true}).waitFor();await ready('ended');await verifyPeople()
  assert.deepEqual(await snapshot(),terminal);assert.deepEqual(errors,[])
  console.log('PASS '+(process.env.CROSS_RUNTIME_FIXTURE==='1'?'render-suppressed runtime fixture ':'rendered browser ')+'C09 '+scenario+' real keyboard/mouse, guide safe stop/inspection/reload, Ada connected receiving path, 18 IDs / 11–7, unchanged v8/v9 and terminal reload')
  await context.close()
 }
}finally{await browser.close();await server.close()}
