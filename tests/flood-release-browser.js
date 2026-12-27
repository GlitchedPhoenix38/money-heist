import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {releaseList,occupantPositions} from '../src/story/flood-release.js'
import {clinicRoster} from '../src/story/flood-clinic.js'
const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen()
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try {
 for(const [pledge,speaker,board,disclosure] of [['public','cal','sena','disclose'],['crew','nell','nell','observer']]){
 const context=await browser.newContext({viewport:{width:1280,height:800}})
 await context.addInitScript(()=>{if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.6,adaptive:0,shadow:0,density:0,volume:0}))})
 const page=await context.newPage();page.setDefaultTimeout(60000)
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port)
 const menu=page.getByRole('button',{name:'The Flood Dividend (Preview)',exact:true});await menu.waitFor()
 const old=await page.evaluate(async({pledge,speaker,board,disclosure})=>{
  const {floodPreviewGraphV4:g}=await import('/src/story/flood-preview-v4.js'),{createStorySession,completeStoryBeat,completionEvent,consumeStoryResult}=await import('/src/story/session.js'),{openStorySaves}=await import('/src/story/saves.js')
  let s=createStorySession(g,{runId:'old-v4-'+pledge})
  while(s.status!=='ended'&&(pledge!=='crew'||s.beatId!=='medical-agreement')){
   if(s.status==='result'){s=consumeStoryResult(g,s,s.pending.key).state;continue}
   const b=g.beat(s.beatId),outcome=s.beatId==='pledge'?pledge+'-first':s.beatId==='ferry-arrival'?pledge:s.beatId==='speaker-choice'||s.beatId==='hall-stabilized'?speaker:s.beatId==='board-choice'||s.beatId==='discovery'?board:s.beatId==='rusk'||s.beatId==='medical-agreement'?disclosure:b.outcomes[0].id
   const next=completeStoryBeat(g,s,completionEvent(s,b.actors[0],outcome));if(!next.applied)throw Error(next.reason);s=next.state
  }
  const store=await openStorySaves(g),r=await store.save('story',s,null);store.close();if(!r.ok)throw Error(r.reason);return s
 },{pledge,speaker,board,disclosure})
 const ui=page.locator('.flood-ui'),dialog=page.locator('.flood-dialog')
 const get=()=>ui.evaluate(e=>({beat:e.dataset.beat,actor:e.dataset.actor,x:+e.dataset.x,y:+e.dataset.y,z:+e.dataset.z,clinic:e.dataset.clinic,phase:e.dataset.releasePhase}))
 const ready=b=>page.waitForFunction(b=>{const e=document.querySelector('.flood-ui');return e?.dataset.beat===b&&e.dataset.busy==='false'},b)
 const choose=async label=>{await page.getByRole('button',{name:label,exact:true}).focus();await page.keyboard.press('Enter')}
 const walk=async(x,z,tol=.7)=>{let prev,stuck=0
  for(let i=0;i<120;i++){
   const q=await get(),dx=x-q.x,dz=z-q.z;if(Math.hypot(dx,dz)<tol)return
   const keys=[];if(Math.abs(dx)>.24)keys.push(dx<0?'a':'d');if(Math.abs(dz)>.24)keys.push(dz<0?'w':'s')
   for(const k of keys)await page.keyboard.down(k);await page.waitForTimeout(Math.min(220,Math.max(50,Math.hypot(dx,dz)*120)));for(const k of keys)await page.keyboard.up(k)
   if(prev&&Math.hypot(q.x-prev.x,q.z-prev.z)<.035)stuck++;else stuck=0;prev=q;if(stuck>10)throw Error('release path blocked '+JSON.stringify({q,x,z}))
  }throw Error('walk timeout '+JSON.stringify({q:await get(),x,z}))
 }
 const step=async(label,next)=>{await page.locator('.flood-interact button:enabled').waitFor();await page.keyboard.press('e');await choose(label);await ready(next);console.log('release',await get())}
 const verifyPositions=async moved=>{
  const actual=JSON.parse(await ui.getAttribute('data-shelter-roster'))
  const expected=clinicRoster.map(p=>({id:p.id,position:moved?(releaseList.find(r=>r.id===p.id)?.destination??p.destination):p.destination}))
  assert.deepEqual(actual,expected);assert.equal(new Set(actual.map(p=>p.id)).size,18)
 }
 await menu.click();await choose('Continue story')
 if(pledge==='crew'){await ready('medical-agreement');await step('Confirm the medical agreement','release-intake')}
 await ready('release-intake');assert.equal((await get()).actor,'tamsin');assert((await get()).y>.8);await verifyPositions(false)
 await step('Listen before making any promise','release-consent')
 await walk(0,-79.2);await page.keyboard.press('e');await choose(releaseList[0].wrong);assert.match(await dialog.innerText(),/does not respect/);await choose('Listen again')
 for(const p of releaseList)await choose(p.answer)
 await ready('release-board');await page.reload();await choose('Continue story');await ready('release-board');await verifyPositions(false)
 await step('Leave the crossing to the receiving team','receipt-review')
 assert.equal((await get()).actor,'ada');assert((await get()).z<-130);await verifyPositions(true)
 await page.keyboard.press('i');assert.match(await dialog.innerText(),/13 in shelter; 5 in receiving annex awaiting acknowledgment/);await page.keyboard.press('Escape')
 await page.reload();await choose('Continue story');await ready('receipt-review');await verifyPositions(true)
 if(pledge==='public')await page.screenshot({path:'.cache/flood05-reception.png',timeout:60000})
 await page.keyboard.press('e');for(const p of releaseList)assert.match(await dialog.innerText(),new RegExp(p.name.replace(/[()]/g,'\\$&')))
 await choose('Publish private reasons for care');assert.match(await dialog.innerText(),/PROTECTED DETAILS/);await choose('Review the receipts');await choose('Acknowledge receipt and protect private details');await ready('family-reunion');await verifyPositions(true)
 await walk(0,-133);await walk(5.1,-133);await walk(5.1,-136.3);await step('Keep the line open','issue-call')
 assert.equal((await get()).actor,'ivo');assert((await get()).y>.8);assert((await get()).z>-90)
 await step('Inspect the earlier record','issue-register')
 await walk(4.8,-86);await step(pledge==='public'?'Remember the public-first pledge':'Remember the crew-first pledge','ended')
 assert.match(await dialog.innerText(),/Five independently acknowledged/);assert.match(await dialog.innerText(),pledge==='public'?/offers to help/:/asks Nell to keep/)
 await page.reload();await page.getByText('THE SECOND ISSUE / OPENING COMPLETE',{exact:true}).waitFor();await page.waitForFunction(()=>document.querySelector('.flood-ui')?.dataset.releasePhase==='received');await verifyPositions(true)
 const previous=await page.evaluate(async()=>{const {floodPreviewGraphV4:g}=await import('/src/story/flood-preview-v4.js'),{openStorySaves}=await import('/src/story/saves.js');const store=await openStorySaves(g),r=await store.load('story');store.close();return r.state})
 assert.deepEqual(previous,old);assert.deepEqual(errors,[]);console.log('PASS release '+pledge+' '+disclosure+' actual transitions, consent retry, receipts, all 18 unique exact positions, v4 old slot untouched, C05 result reload')
 await context.close()
 }
}finally{await browser.close();await server.close()}
