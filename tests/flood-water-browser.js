import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {clinicRoster} from '../src/story/flood-clinic.js'
import {releaseList} from '../src/story/flood-release.js'
import {sixCards,sixStatement} from '../src/story/flood-six.js'
import {waterGalleryPositions,waterBuddyPairs,waterName} from '../src/story/flood-water.js'
import {witnessPosition} from '../src/story/flood-signature.js'

const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen()
const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-zygote','--mute-audio']})
try{
 for(const scenario of ['ramp','lift'].filter(g=>!process.env.WATER_SCENARIO||g===process.env.WATER_SCENARIO)){
  const group=scenario==='ramp'?'sena':'omi'
  const context=await browser.newContext({viewport:{width:960,height:600}})
  await context.addInitScript(()=>{if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.5,adaptive:0,shadow:0,density:0,volume:0}))})
  const page=await context.newPage();page.setDefaultTimeout(180000)
  // Optional headless runtime fixture. Only suppress expensive draw calls
  // in the browser's renderer module; real UI, keyboard, physics, cast,
  // graph and IndexedDB remain untouched. Never report as rendered QA.
  if(process.env.WATER_RUNTIME_FIXTURE==='1'){
   await page.route('**/src/rendering/view.js*',async route=>{
    const response=await route.fetch(),source=await response.text()
    const patched=source.replace(/function render\([^)]*\)\s*\{/,'$&return;').replace(/function renderStory\([^)]*\)\s*\{/,'$&return;')
    if(patched===source)throw Error('Unable to install explicit renderer-only test fixture')
    await route.fulfill({response,body:patched})
   })
   console.log('RENDER-SUPPRESSED BROWSER RUNTIME FIXTURE; NOT RENDERED QA')
  }

  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('page error:',e.message)});page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error('console error:',m.text())}})
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port)
  const menu=page.getByRole('button',{name:'The Flood Dividend (Preview)',exact:true});await menu.waitFor()
  const old=await page.evaluate(async({group,scenario})=>{
   const {floodPreviewGraphV8:g}=await import('/src/story/flood-preview-v8.js'),{createStorySession,completeStoryBeat,completionEvent,consumeStoryResult}=await import('/src/story/session.js'),{openStorySaves}=await import('/src/story/saves.js')
   let s=createStorySession(g,{runId:'old-v8-'+scenario})
   const outcomes={pledge:'crew-first','ferry-arrival':'crew','speaker-choice':'nell','hall-stabilized':'nell','board-choice':'nell',discovery:'nell',rusk:'observer','medical-agreement':'observer','issue-register':'crew','issue-choice':scenario==='ramp'?'one':'two','signature-call':scenario==='ramp'?'lift':'ramp','admission-choice':scenario==='ramp'?'public':'closed','witness-secure':scenario==='ramp'?'public':'closed','six-group-choice':group,'six-sena-privacy':'request','six-omi-privacy':'request'}
   while(s.status!=='ended'&&(scenario!=='lift'||s.beatId!=='six-roll-call')){
    if(s.status==='result'){s=consumeStoryResult(g,s,s.pending.key).state;continue}
    const b=g.beat(s.beatId),outcome=outcomes[s.beatId]??b.outcomes[0].id
    const r=completeStoryBeat(g,s,completionEvent(s,b.actors[0],outcome));if(!r.applied)throw Error(r.reason);s=r.state
   }
   const store=await openStorySaves(g),r=await store.save('story',s,null);store.close();if(!r.ok)throw Error(r.reason);return s
  },{group,scenario})
  const ui=page.locator('.flood-ui'),dialog=page.locator('.flood-dialog')
  const get=()=>ui.evaluate(e=>({beat:e.dataset.beat,actor:e.dataset.actor,x:+e.dataset.x,y:+e.dataset.y,z:+e.dataset.z,phase:e.dataset.sixPhase}))
  const ready=b=>page.waitForFunction(b=>{const e=document.querySelector('.flood-ui');return e?.dataset.beat===b&&e.dataset.busy==='false'},b)
  const choose=async label=>{const b=page.getByRole('button',{name:label,exact:true});await b.focus();await page.keyboard.press('Enter')}
  const walk=async(x,z,tol=.55)=>{
   for(let i=0;i<100;i++){
    const q=await get(),dx=x-q.x,dz=z-q.z;if(Math.hypot(dx,dz)<tol)return
    assert(await dialog.isHidden(),'Unexpected dialog during movement: '+await dialog.innerText())
    const axis=Math.abs(dx)>Math.abs(dz)?'x':'z',delta=axis==='x'?dx:dz,key=axis==='x'?(delta<0?'a':'d'):(delta<0?'w':'s')
    const target=(axis==='x'?q.x:q.z)+Math.sign(delta)*Math.min(Math.abs(delta),1.8)
    await page.keyboard.down(key)
    try{
     await page.waitForFunction(({axis,target,direction})=>{
      const e=document.querySelector('.flood-ui');if(!e)return false
      const current=+e.dataset[axis]
      return direction<0?current<=target+.18:current>=target-.18
     },{axis,target,direction:Math.sign(delta)},{polling:100,timeout:90000})
    }catch(e){throw Error('Movement did not complete '+JSON.stringify({q,at:await get(),x,z,dialog:await dialog.isHidden()?null:await dialog.innerText()})+' / '+e.message)}
    finally{await page.keyboard.up(key)}
   }throw Error('walk timeout '+JSON.stringify({q:await get(),x,z}))
  }
  const step=async(label,next)=>{await page.locator('.flood-interact button:enabled').waitFor();await page.keyboard.press('e');await choose(label);await ready(next);console.log(group,next,await get())}
  const cards=sixCards(group),staged=waterGalleryPositions({effects:[{id:'six-'+group+'-selected',value:true}]}),buddyPairs=waterBuddyPairs({effects:[{id:'six-'+group+'-selected',value:true}]})
  const ledger=async()=>JSON.parse(await ui.getAttribute('data-water-ledger'))
  const verifyRoster=async gathered=>{
   const rows=JSON.parse(await ui.getAttribute('data-shelter-roster'));assert.equal(rows.length,18);assert.equal(new Set(rows.map(p=>p.id)).size,18)
   for(const p of clinicRoster){
    const first=releaseList.find(r=>r.id===p.id),card=cards.find(c=>c.id===p.id),gallery=staged.find(r=>r.id===p.id)
    const expected=first?.destination??card?.destination??(gathered?gallery.position:p.id==='birn'?witnessPosition:p.destination)
    assert.deepEqual(rows.find(r=>r.id===p.id).position,expected,p.id)
   }
   assert.match(await ui.locator('.flood-roster').innerText(),/7 IN SHELTER \/ 11 RECEIVED/)
  }
  await menu.focus();await page.keyboard.press('Enter');console.log('Booting Flood story');await choose('Continue story');console.log('Flood story loaded')
  if(scenario==='lift'){await ready('six-roll-call');await step('Verify all eighteen people','water-call')}
  await ready('water-call');assert.equal((await get()).actor,'ada');await verifyRoster(false)
  await step('Keep the seven protected','water-lamp');assert.equal((await get()).actor,'ivo')
  await walk(-22.7,-84.5);await walk(-22.7,-92.8);await step('Light the civic artwork','water-stripe');await verifyRoster(true)
  await walk(-18.5,-95);await step('Record the raised-gallery clue','water-seven')
  await walk(-19,-99.6);await page.keyboard.press('e');assert.equal(await dialog.locator('.flood-roster-card').count(),7);assert.match(await dialog.innerText(),group==='sena'?/Omi Rell/:/Sena Moss/);await choose('Confirm all seven original people');await ready('water-allocation');assert.equal((await get()).actor,'nell')
  await walk(-19,-102.4);await page.keyboard.press('e');assert.equal(await dialog.locator('.flood-water-ledger section').count(),5)
  await choose(scenario==='ramp'?'Reserve one lot for public claims':'Reserve the issue for the crew');await ready('water-restitution')
  let l=await ledger();assert.equal(l.produced,scenario==='ramp'?1:2);assert.equal(l.publicLot,scenario==='ramp'?1:0)
  await walk(-17.1,-102.4);await page.keyboard.press('e')
  if(scenario==='ramp')assert.equal(await page.getByRole('button',{name:'Apologize and transfer one unassigned lot',exact:true}).count(),0)
  await choose(scenario==='ramp'?'Acknowledge the promise without a transfer':'Apologize and transfer one unassigned lot');await ready('water-route-choice')
  await page.reload();await choose('Continue story');await ready('water-route-choice');await verifyRoster(true)
  l=await ledger();assert.equal(l.transfer,scenario==='ramp'?0:1);assert.equal(l.crew,scenario==='ramp'?0:1);assert.equal(l.support,scenario==='ramp'?'tamsin':'ivo')
  await walk(-19,-104.1);await page.keyboard.press('e')
  if(scenario==='ramp'){
   assert.equal(await page.getByRole('button',{name:'Offer one available lot for the civic lift',exact:true}).count(),0)
   await choose('Keep the remaining lots; prepare the ramp');await ready('water-buddies')
   await walk(-22.25,-104.1);await page.keyboard.press('g');await choose('Confirm '+waterName(buddyPairs[1].buddy))
   assert.match(await dialog.innerText(),/not the companion/);await choose('Review the request');await choose('Confirm '+waterName(buddyPairs[0].buddy));await choose('Confirm '+waterName(buddyPairs[1].buddy));await ready('water-ramp')
   await walk(-22.35,-108.5);assert((await get()).y>1.35);await walk(-22.35,-113.3);assert((await get()).y>2.2);await page.keyboard.press('e');await ready('water-terrace')
  }else{
   await choose('Offer one available lot for the civic lift');await ready('water-lift-check');await walk(-15.8,-104.2);await step('Accept the ready signal; commit one lot','water-terrace');assert((await get()).y>2.2)
  }
  l=await ledger();assert.equal(l.route,scenario);assert.equal(l.crew,0);assert.equal(l.produced,l.publicLot+l.transfer+l.ballast+l.crew)
  await walk(-19,-116);await step('Confirm the reconciled plan','ended');assert.match(await dialog.innerText(),/Eleven received; seven sheltered/);assert.match(await dialog.innerText(),scenario==='ramp'?/Tamsin will help/:/Ivo has agreed/)
  await page.reload();await page.getByText('WHAT THE WATER TAKES / COMPLETE',{exact:true}).waitFor();await ready('ended');await verifyRoster(true)
  assert.deepEqual(await ledger(),l)
  const previous=await page.evaluate(async()=>{const {floodPreviewGraphV8:g}=await import('/src/story/flood-preview-v8.js'),{openStorySaves}=await import('/src/story/saves.js');const store=await openStorySaves(g),r=await store.load('story');store.close();return r.state})
  assert.deepEqual(old,previous);assert.deepEqual(errors,[])
  console.log('PASS '+(process.env.WATER_RUNTIME_FIXTURE==='1'?'render-suppressed runtime fixture ':'rendered browser ')+'C08 '+scenario+' actual connected movement, seven original people, guarded ledger, earlier promise, route, 11/7, v8 untouched and final reload')
  await context.close()
 }
}finally{await browser.close();await server.close()}
