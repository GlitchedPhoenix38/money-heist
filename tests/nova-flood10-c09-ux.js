// Actual browser keyboard/mouse, story graph, real Rapier controller and
// IndexedDB. Optional renderer-only suppression is explicitly not rendered QA.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {crossingFixture,beforeWater,advance,consume} from './flood-crossing-fixture.js'
import {occupantPositions} from '../src/story/flood-release.js'
import {waterLedger} from '../src/story/flood-water.js'
import {sixPrivacy} from '../src/story/flood-six.js'
import {floodGraph as v10} from '../src/story/flood-dividend.js'
import {floodPreviewGraphV9 as v9} from '../src/story/flood-preview-v9.js'
import {floodPreviewGraphV8 as v8} from '../src/story/flood-preview-v8.js'
import {validateStoryState} from '../src/story/saves.js'
import {guideLane} from '../src/story/flood-crossing.js'

// Complement flood-crossing-browser.js with native focus retention, a deferred
// lift and keyboard scrolling through a recap reached via the public menu.
function deferred(){
 const {opts,archived}=crossingFixture('lift')
 let state=beforeWater(opts,v9)
 const choices={'water-allocation':'crew','water-restitution':'transfer','water-route-choice':'lift','water-lift-check':'defer'}
 for(let n=0;n<25;n++){
  if(state.status==='ended')return {state,archived}
  state=state.status==='result'?consume(v9,state):advance(v9,state,choices[state.beatId]??v9.beat(state.beatId).outcomes[0].id)
 }
 throw Error('v9 replay failed')
}
const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen()
const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-zygote','--mute-audio','--disable-gpu-compositing','--disable-gpu-rasterization']})
try{
 for(const scenario of ['defer','ramp','lift'].filter(s=>!process.env.CROSS_SCENARIO||s===process.env.CROSS_SCENARIO)){
  const fixture=scenario==='defer'?deferred():crossingFixture(scenario),old=fixture.state,ledger=waterLedger(old),people=occupantPositions(old)
  const context=await browser.newContext({viewport:{width:960,height:540}})
  await context.addInitScript(textScale=>{if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.5,adaptive:0,shadow:0,density:0,volume:0,textScale}))},200)
  const page=await context.newPage();page.setDefaultTimeout(180000)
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
  const press=k=>page.keyboard.press(k)
  const active=locator=>locator.evaluate(e=>document.activeElement===e)
  async function choose(name){
   const b=button(name);await b.waitFor()
   for(let i=0;i<30;i++){
    if(await active(b))return press('Enter')
    await press('Tab')
   }
   throw Error('Tab could not reach '+name)
  }
  const canvas=page.locator('canvas[aria-label="The Flood Dividend game world"]')
  const guide=page.locator('.flood-interact button')
  async function focusCheck(locator){
   assert(await locator.evaluate(e=>{
    const r=e.getBoundingClientRect(),s=getComputedStyle(e)
    return e===document.activeElement&&e.matches(':focus-visible')&&parseFloat(s.outlineWidth)>0&&
     r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth
   }),'Missing keyboard focus on '+locator)
  }
  const step=async(name,next)=>{await page.locator('.flood-interact button:enabled').waitFor();await page.keyboard.press('e');await choose(name);await ready(next)}
  const get=()=>ui.evaluate(e=>({x:+e.dataset.x,y:+e.dataset.y,z:+e.dataset.z,beat:e.dataset.beat,actor:e.dataset.actor,distance:+e.dataset.guideDistance,armed:e.dataset.guideArmed==='true',checked:e.dataset.guideChecked==='true',reason:e.dataset.guideReason}))
  async function walk(x,z,tol=.26){
   for(let i=0;i<90;i++){
    const q=await get(),dx=x-q.x,dz=z-q.z;if(Math.hypot(dx,dz)<tol)return
    assert(await dialog.isHidden(),'Unexpected dialog during movement')
    const axis=Math.abs(dx)>Math.abs(dz)?'x':'z',delta=axis==='x'?dx:dz,key=axis==='x'?(delta<0?'a':'d'):(delta<0?'w':'s')
    const target=q[axis]+Math.sign(delta)*Math.min(Math.abs(delta),1.5)
    await page.keyboard.down(key)
    try{await page.waitForFunction(({axis,target,direction})=>{const e=document.querySelector('.flood-ui');if(!e)return false;const n=+e.dataset[axis];return direction<0?n<=target+.10:n>=target-.10},{axis,target,direction:Math.sign(delta)},{polling:50,timeout:30000})}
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
  await page.goto(base)
  const menu='The Flood Dividend (Preview)'
  await button(menu).waitFor()
  console.log(scenario,'public menu',browser.version(),ledger.route,ledger.support)
  assert.equal(people.filter(p=>p.location==='gallery').length,7)
  assert.equal(people.filter(p=>p.location==='reception').length,11)
  if(scenario==='defer'){assert.equal(ledger.route,'ramp');assert.equal(ledger.support,'ivo')}
  await page.evaluate(async ({old,archived})=>{
   const {floodPreviewGraphV8:g8}=await import('/src/story/flood-preview-v8.js'),{floodPreviewGraphV9:g9}=await import('/src/story/flood-preview-v9.js'),{openStorySaves}=await import('/src/story/saves.js')
   for(const [graph,state] of [[g8,archived],[g9,old]]){const store=await openStorySaves(graph),r=await store.save('story',state,null);store.close();if(!r.ok)throw Error(r.reason)}
  },{old,archived:fixture.archived})
  const before=await snapshot()
  await choose(menu)
  await choose('Continue story');await ready('cross-guide-brief')
  assert.equal(await page.locator('#gameRoot').getAttribute('data-text-scale'),'200')
  await verifyPeople()
  await press('e')
  assert.match(await dialog.innerText(),new RegExp((ledger.support==='ivo'?'Ivo':'Tamsin')+' has agreed.*'+ledger.route))
  await choose('Rehearse the '+ledger.route+' approach');await ready('cross-guide')
  const checkpoint=await snapshot()
  assert.deepEqual(checkpoint.rows.slice(0,2),before.rows.slice(0,2))
  const unchanged=async()=>{
   assert.equal(JSON.stringify(await snapshot())===JSON.stringify(checkpoint),true)
   await verifyPeople()
  }
  const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))))
  const issues=[]
  await guide.evaluate(b=>{
   window.focusHistory=[]
   for(const type of ['focus','blur'])b.addEventListener(type,()=>window.focusHistory.push([type,b.disabled,b.textContent]))
  })
  async function layout(stage){
   await settle()
   const metrics=await ui.evaluate(e=>{
    const [head,footer,b,p,bar,help]=['.flood-head','.flood-interact','.flood-interact button','.flood-interact p','.flood-guide-progress','.flood-controls'].map(q=>e.querySelector(q))
    const rect=x=>x.getBoundingClientRect(),r=rect(b)
    return {gap:Math.round(rect(footer).top-rect(head).bottom),hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b,
     inside:[head,footer,b,p,bar,help].every(x=>{const t=rect(x);return t.width>0&&t.height>0&&t.left>=0&&t.top>=0&&t.right<=innerWidth+1&&t.bottom<=innerHeight+1}),
     label:b.textContent,progress:bar.value}
   })
   console.log(stage,JSON.stringify(metrics))
   if(metrics.gap<0||!metrics.hit||!metrics.inside)issues.push('layout '+stage)
   if(process.env.NOVA_CAPTURE)await page.screenshot({path:process.env.NOVA_CAPTURE+'-'+scenario+'-'+stage+'.png'})
  }
  async function probe(stage){
   await settle()
   const result=await guide.evaluate(b=>({kept:document.activeElement===b,active:document.activeElement.tagName,history:window.focusHistory.splice(0)}))
   console.log(stage,JSON.stringify(result))
   if(!result.kept)issues.push('focus '+stage)
   return result.kept
  }
  assert(await active(canvas));await layout('start')
  await press('Tab')
  if(await probe('Tab at start'))await focusCheck(guide)
  await press('Enter');await settle()
  console.log('Enter after Tab armed', (await get()).armed)
  if((await get()).armed)await press('Space')
  if(scenario==='defer'){
   await press('Shift+Tab');assert(await active(canvas))
   // Count redundant accessible-name and disabled writes at rest.
   console.log('idle button mutations',await guide.evaluate(async b=>{
    const totals={disabled:0,label:0},o=new MutationObserver(records=>{
     for(const r of records)totals[r.type==='attributes'?'disabled':'label']++
    })
    o.observe(b,{childList:true,attributes:true,attributeFilter:['disabled']})
    for(let i=0;i<10;i++)await new Promise(resolve=>requestAnimationFrame(resolve))
    o.disconnect();return totals
   }))
  }
  await guide.click();await probe('mouse start')
  await page.waitForFunction(()=>+document.querySelector('.flood-ui').dataset.guideDistance>0)
  await press('Space');await settle()
  assert(!(await get()).armed);await unchanged()
  await press('g');await settle();assert((await get()).armed)
  await press('Escape');await button('Resume').waitFor()
  await focusCheck(button('Resume'));await press('Shift+Tab');await focusCheck(button('Return to legacy Meridian'))
  await press('Tab');await focusCheck(button('Resume'));await press('Enter');await settle()
  assert(await active(canvas));assert(!(await get()).armed)
  await press('Tab');await probe('Tab after Resume')
  await press('e');await settle();assert((await get()).armed)
  await press('i');await dialog.waitFor();await press('Escape');await settle()
  assert(await active(canvas));assert(!(await get()).armed);await unchanged()
  await press('g');await settle()
  async function drive(limit){
   for(let i=0;i<36;i++){
    const q=await get();if(q.distance>=limit-.0002)return
    await walk(guideLane.startX+q.distance+1.52,guideLane.guideZ)
    await page.waitForFunction(goal=>+document.querySelector('.flood-ui').dataset.guideDistance>=goal,Math.min(limit-.0001,q.distance+.25),{polling:50,timeout:15000})
   }
   throw Error('guidance did not reach '+limit+' / '+JSON.stringify(await get()))
  }
  await drive(guideLane.half);console.log(scenario,'inspection stop');assert.equal((await get()).distance,guideLane.half);assert.equal((await get()).reason,'inspection');assert(!(await get()).checked)
  await layout('inspection')
  await press('l');await dialog.waitFor()
  assert.match(await dialog.innerText(),sixPrivacy(old)==='redacted'?/Consented statement: Six people/:/retained under seal/)
  await press('Escape');await settle()
  assert(await active(canvas));assert.equal((await get()).reason,'inspection');await unchanged()
  await press('Tab');await probe('Tab at midpoint')
  await press('Space');await settle();assert(!(await get()).checked)
  await press('e');await settle();assert((await get()).checked)
  await drive(guideLane.length)
  await walk(-15.4,guideLane.guideZ);await button('E Confirm rehearsal').waitFor()
  await unchanged();await layout('confirm')
  await press('Escape');await button('Resume').waitFor();await press('Escape')
  assert(await active(canvas));await press('Tab')
  if(await probe('Tab at endpoint'))await focusCheck(guide)
  await press('Enter');await settle()
  if((await get()).beat==='cross-guide'&&await guide.isEnabled())await press('e')
  await ready('cross-berth');await verifyPeople()
  await walk(2.9,-148.7);await walk(2.9,-155.6);await step('Reserve seven empty places','cross-ready')
  await walk(2.9,-159);await step('Confirm readiness; keep crossing closed','ended')
  const recap=page.getByRole('region',{name:'Pre-crossing readiness recap'})
  const back=button('Return to legacy Meridian')
  await focusCheck(recap)
  assert.match(await recap.innerText(),/Eleven received; seven sheltered/)
  const bounds=()=>dialog.evaluate(d=>[d.querySelector('small'),d.querySelector('button')].map(e=>{const r=e.getBoundingClientRect();return [r.top,r.bottom]}))
  const pinned=await bounds()
  await press('End');await page.waitForFunction(()=>{const e=document.querySelector('.flood-cross-recap-scroll');return e.scrollTop>0&&e.scrollTop+e.clientHeight>=e.scrollHeight-1},{},{timeout:5000})
  assert.deepEqual(await bounds(),pinned)
  await press('Shift+Tab');await focusCheck(back);await press('Tab');await focusCheck(recap)
  await press('Tab');await focusCheck(back);await press('Shift+Tab');await focusCheck(recap)
  await press('Home');await page.waitForFunction(()=>document.querySelector('.flood-cross-recap-scroll').scrollTop===0)
  assert.deepEqual(await bounds(),pinned);await verifyPeople()
  console.log('recap',pinned,await recap.evaluate(e=>[e.scrollHeight,e.clientHeight]))
  if(process.env.NOVA_CAPTURE)await page.screenshot({path:process.env.NOVA_CAPTURE+'-'+scenario+'-recap.png'})
  const terminal=await snapshot();assert.deepEqual(terminal.rows.slice(0,2),before.rows.slice(0,2));assert.deepEqual(terminal.quarantine,before.quarantine)
  assert.equal(terminal.rows[2].current.state.ending,'crossing-prepared');assert(validateStoryState(v10,terminal.rows[2].current.state))
  assert.deepEqual(occupantPositions(terminal.rows[2].current.state),people)
  assert.equal(JSON.stringify(terminal.rows.slice(0,2))===JSON.stringify(before.rows.slice(0,2)),true)
  await page.reload();await ready('ended');await verifyPeople();await focusCheck(recap)
  assert.deepEqual(await snapshot(),terminal);assert.deepEqual(errors,[])
  // Start outside the tab order on either side of the modal controls.
  // Clicking below Return also catches forward escape from the dialog.
  for(const site of ['heading','padding']){
   for(const key of ['Shift+Tab','Tab']){
    if(site==='heading')await dialog.locator('.flood-kicker').click()
    else{
     const box=await dialog.boundingBox()
     await page.mouse.click(box.x+box.width/2,box.y+box.height-5)
    }
    const start=await page.evaluate(()=>document.activeElement.tagName)
    assert(!await active(recap)&&!await active(back),'Click did not leave eligible controls')
    await press(key);await settle()
    const target=key==='Tab'?recap:back
    const end=await page.evaluate(()=>document.activeElement.tagName)
    console.log('mixed',scenario,site,key,start,end)
    if(!await active(target))issues.push(site+' '+key+' wrong target '+end)
    else await focusCheck(target)
   }
  }
  await press('Escape');await settle();assert(await recap.isVisible())
  assert.deepEqual(await snapshot(),terminal)
  await choose('Return to legacy Meridian')
  await button(menu).waitFor()
  assert.deepEqual(await snapshot(),terminal);assert.deepEqual(errors,[])
  console.log('completed',scenario,'reload OK, v8/v9 intact, 11/7, findings',JSON.stringify(issues))
  if(issues.length)process.exitCode=1
  await context.close()
 }
}finally{await browser.close();await server.close()}
