import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {clinicRoster} from '../src/story/flood-clinic.js'
import {releaseList} from '../src/story/flood-release.js'
import {sixCards,sixStatement} from '../src/story/flood-six.js'
import {witnessPosition} from '../src/story/flood-signature.js'

const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen()
const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-zygote','--mute-audio']})
try{
 for(const group of ['sena','omi'].filter(g=>!process.env.SIX_GROUP||g===process.env.SIX_GROUP)){
  const context=await browser.newContext({viewport:{width:960,height:600}})
  await context.addInitScript(()=>{if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.5,adaptive:0,shadow:0,density:0,volume:0}))})
  const page=await context.newPage();page.setDefaultTimeout(180000)
  // Optional headless runtime fixture. Only suppress expensive draw calls
  // in the browser's renderer module; real UI, keyboard, physics, cast,
  // graph and IndexedDB remain untouched. Never report as rendered QA.
  if(process.env.SIX_RUNTIME_FIXTURE==='1'){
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
  const old=await page.evaluate(async group=>{
   const {floodPreviewGraphV7:g}=await import('/src/story/flood-preview-v7.js'),{createStorySession,completeStoryBeat,completionEvent,consumeStoryResult}=await import('/src/story/session.js'),{openStorySaves}=await import('/src/story/saves.js')
   let s=createStorySession(g,{runId:'old-v7-'+group})
   while(s.status!=='ended'&&(group!=='omi'||s.beatId!=='witness-secure')){
    if(s.status==='result'){s=consumeStoryResult(g,s,s.pending.key).state;continue}
    const b=g.beat(s.beatId),outcome=group==='omi'&&['pledge','ferry-arrival','speaker-choice','hall-stabilized','board-choice','discovery','rusk','medical-agreement','issue-register','issue-choice','signature-call','admission-choice','witness-secure'].includes(s.beatId)?b.outcomes.at(-1).id:b.outcomes[0].id
    const r=completeStoryBeat(g,s,completionEvent(s,b.actors[0],outcome));if(!r.applied)throw Error(r.reason);s=r.state
   }
   const store=await openStorySaves(g),r=await store.save('story',s,null);store.close();if(!r.ok)throw Error(r.reason);return s
  },group)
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
  const cards=sixCards(group)
  const verifyRoster=async phase=>{
   const rows=JSON.parse(await ui.getAttribute('data-shelter-roster'));assert.equal(rows.length,18);assert.equal(new Set(rows.map(p=>p.id)).size,18)
   for(const p of clinicRoster){
    const first=releaseList.find(r=>r.id===p.id),card=cards.find(c=>c.id===p.id)
    const expected=first?.destination??(card&&phase==='staged'?card.stage:card&&['pending','received'].includes(phase)?card.destination:p.id==='birn'?witnessPosition:p.destination)
    assert.deepEqual(rows.find(r=>r.id===p.id).position,expected,p.id)
   }
  }
  await menu.focus();await page.keyboard.press('Enter');console.log('Booting Flood story');await choose('Continue story');console.log('Flood story loaded')
  if(group==='omi'){await ready('witness-secure');await step('Confirm the sealed review','six-call')}
  await ready('six-call');assert.equal((await get()).actor,'ada');await verifyRoster('waiting')
  await step('Keep the earlier receipts distinct','six-priority')
  await walk(0,-123);await walk(-3,-123);await walk(-3,-129);await walk(0,-132.6)
  await page.keyboard.press('e');assert.equal(await dialog.locator('.flood-roster-card').count(),5);await choose('Confirm the five prior receipts');await ready('six-sena-offer')
  assert.equal((await get()).actor,'tamsin')
  await walk(-12,-84.5);assert((await get()).x<-10);await page.keyboard.press('e');assert.match(await dialog.innerText(),/Birn Wale/);await choose('Hear Sena’s voluntary offer');await ready('six-omi-offer')
  await walk(-15,-84.5);await page.keyboard.press('e');assert.match(await dialog.innerText(),/Lute Arven/);await choose('Hear Omi’s voluntary offer');await ready('six-group-choice')
  await walk(-17.8,-84.5);await step(group==='sena'?'Accept Sena’s six; Omi stays':'Accept Omi’s six; Sena stays','six-'+group+'-privacy')
  await step('Ask for a redacted statement',group==='sena'?'six-sena-consent':'six-omi-refusal')
  await step(group==='sena'?'Respect that limited consent':'Respect refusal; keep testimony sealed','six-manifest')
  await page.keyboard.press('l');assert.match(await dialog.innerText(),group==='sena'?new RegExp(sixStatement):/retained under seal/);if(group==='omi')assert(!((await dialog.innerText()).includes(sixStatement)));await page.keyboard.press('Escape')
  await walk(-21,-84.5);await page.keyboard.press('e')
  const confirm=page.getByRole('button',{name:'Confirm all six matches',exact:true});assert(await confirm.isDisabled())
  await choose('Choose '+cards[0].name+' / '+cards[0].symbol);await choose('Match '+cards[1].symbol);assert.match(await dialog.innerText(),/does not match/)
  await choose('Match '+cards[0].symbol);assert.match(await dialog.innerText(),/1 \/ 6 matched/);await page.keyboard.press('Escape')
  await page.keyboard.press('e');assert.match(await dialog.innerText(),/0 \/ 6 matched/)
  for(const c of [...cards].reverse()){await choose('Choose '+c.name+' / '+c.symbol);await choose('Match '+c.symbol)}
  assert(await confirm.isEnabled());await choose('Confirm all six matches');await ready('six-pier');await verifyRoster('staged')
  // Resume on the connected route; saved matches are not repeated.
  await walk(-30,-84.5);await page.reload();await choose('Continue story');await ready('six-pier');await verifyRoster('staged')
  await walk(-30,-84.5);await step('Leave the crossing to the receiving team','six-receipt')
  assert.equal((await get()).actor,'ada');await verifyRoster('pending');assert.match(await ui.locator('.flood-roster').innerText(),/13 NOT YET ACKNOWLEDGED \/ 7 IN SHELTER \+ 6 AWAITING RECEIPTS \/ 5 RECEIVED/)
  await page.reload();await choose('Continue story');await ready('six-receipt');await verifyRoster('pending');assert.match(await ui.locator('.flood-roster').innerText(),/13 NOT YET ACKNOWLEDGED/);await walk(0,-146.5);await page.keyboard.press('e');assert.equal(await dialog.locator('.flood-roster-card').count(),6)
  await choose('Acknowledge six independent receipts');await ready('six-roll-call');await verifyRoster('received')
  await walk(0,-149);await step('Verify all eighteen people','ended')
  assert.match(await dialog.innerText(),/eleven received; seven remain sheltered/);assert.match(await dialog.innerText(),group==='sena'?/Omi remains/:/Sena remains/)
  assert.match(await dialog.innerText(),group==='sena'?/Consented statement: Six people/:/Testimony remains sealed/);assert.match(await dialog.innerText(),group==='sena'?/Birn chose reception.*protected/:/Birn remains sheltered and protected/)
  await page.reload();await page.getByText('SIX SEATS / COMPLETE',{exact:true}).waitFor();await ready('ended');await verifyRoster('received')
  const previous=await page.evaluate(async()=>{const {floodPreviewGraphV7:g}=await import('/src/story/flood-preview-v7.js'),{openStorySaves}=await import('/src/story/saves.js');const store=await openStorySaves(g),r=await store.load('story');store.close();return r.state})
  assert.deepEqual(old,previous);assert.deepEqual(errors,[])
  console.log('PASS '+(process.env.SIX_RUNTIME_FIXTURE==='1'?'render-suppressed runtime fixture ':'rendered browser ')+'C07 '+group+' actual connected movement, 6-card matching/retry/reset, testimony consent/refusal, receipt conservation, v7 untouched and final reload')
  await context.close()
 }
}finally{await browser.close();await server.close()}
