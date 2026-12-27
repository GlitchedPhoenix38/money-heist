import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {clinicRoster} from '../src/story/flood-clinic.js'
import {releaseList} from '../src/story/flood-release.js'
const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen()
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try {
 for(const [pledge,speaker,board,disclosure,lots] of [['public','cal','sena','disclose','two'],['crew','nell','nell','observer','one']]){
 const context=await browser.newContext({viewport:{width:1280,height:800}})
 await context.addInitScript(()=>{if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.6,adaptive:0,shadow:0,density:0,volume:0}))})
 const page=await context.newPage();page.setDefaultTimeout(60000)
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port)
 const menu=page.getByRole('button',{name:'The Flood Dividend (Preview)',exact:true});await menu.waitFor()
 const old=await page.evaluate(async({pledge,speaker,board,disclosure})=>{
  const {floodPreviewGraphV5:g}=await import('/src/story/flood-preview-v5.js'),{createStorySession,completeStoryBeat,completionEvent,consumeStoryResult}=await import('/src/story/session.js'),{openStorySaves}=await import('/src/story/saves.js')
  let s=createStorySession(g,{runId:'old-v5-'+pledge})
  while(s.status!=='ended'&&(pledge!=='crew'||s.beatId!=='issue-register')){
   if(s.status==='result'){s=consumeStoryResult(g,s,s.pending.key).state;continue}
   const b=g.beat(s.beatId),outcome=s.beatId==='pledge'?pledge+'-first':s.beatId==='ferry-arrival'?pledge:s.beatId==='speaker-choice'||s.beatId==='hall-stabilized'?speaker:s.beatId==='board-choice'||s.beatId==='discovery'?board:s.beatId==='rusk'||s.beatId==='medical-agreement'?disclosure:s.beatId==='issue-register'?pledge:b.outcomes[0].id
   const next=completeStoryBeat(g,s,completionEvent(s,b.actors[0],outcome));if(!next.applied)throw Error(next.reason);s=next.state
  }
  const store=await openStorySaves(g),r=await store.save('story',s,null);store.close();if(!r.ok)throw Error(r.reason);return s
 },{pledge,speaker,board,disclosure})
 const ui=page.locator('.flood-ui'),dialog=page.locator('.flood-dialog')
 const get=()=>ui.evaluate(e=>({beat:e.dataset.beat,actor:e.dataset.actor,x:+e.dataset.x,y:+e.dataset.y,z:+e.dataset.z,seal:e.dataset.seal?.split(',').map(Number),second:e.dataset.secondSeal,phase:e.dataset.releasePhase}))
 const ready=b=>page.waitForFunction(b=>{const e=document.querySelector('.flood-ui');return e?.dataset.beat===b&&e.dataset.busy==='false'},b)
 const choose=async label=>{await page.getByRole('button',{name:label,exact:true}).focus();await page.keyboard.press('Enter')}
 const walk=async(x,z,tol=.65)=>{let prev,stuck=0
  for(let i=0;i<145;i++){
   const q=await get(),dx=x-q.x,dz=z-q.z;if(Math.hypot(dx,dz)<tol)return
   const keys=[];if(Math.abs(dx)>.22)keys.push(dx<0?'a':'d');if(Math.abs(dz)>.22)keys.push(dz<0?'w':'s')
   for(const k of keys)await page.keyboard.down(k);await page.waitForTimeout(Math.min(220,Math.max(50,Math.hypot(dx,dz)*120)));for(const k of keys)await page.keyboard.up(k)
   if(prev&&Math.hypot(q.x-prev.x,q.z-prev.z)<.035)stuck++;else stuck=0;prev=q;if(stuck>10)throw Error('issue path blocked '+JSON.stringify({q,x,z}))
  }throw Error('walk timeout '+JSON.stringify({q:await get(),x,z}))
 }
 const step=async(label,next)=>{await page.locator('.flood-interact button:enabled').waitFor();await page.keyboard.press('e');if(label)await choose(label);await ready(next);console.log('issue',await get())}
 const verifyRoster=async()=>assert.deepEqual(JSON.parse(await ui.getAttribute('data-shelter-roster')),clinicRoster.map(p=>({id:p.id,position:releaseList.find(r=>r.id===p.id)?.destination??p.destination})))
 const verifyCarry=async()=>{const p=await get();assert(p.seal&&Math.hypot(p.x-p.seal[0],p.z-p.seal[2])<.7,'seal follows actual player');assert(p.seal[1]>p.y+.8)}
 await menu.click();await choose('Continue story')
 if(pledge==='crew'){
  await ready('issue-register');await step('Remember the crew-first pledge','issue-operator')
  await walk(6.8,-84.4);await walk(12,-84.4);assert((await get()).x>11,'player physically navigates gallery doorway')
 }
 await ready('issue-operator');await verifyRoster();await step('Accept the symbolic reference','issue-align')
 await walk(15,-82.6);await page.keyboard.press('e');await dialog.getByText('PROMISE MOSAIC',{exact:true}).waitFor()
 if(pledge==='public')await page.screenshot({path:'.cache/flood06-mosaic.png',timeout:60000})
 await page.keyboard.press('Enter');assert.match(await dialog.innerText(),/do not match/);assert.equal((await get()).beat,'issue-align')
 const mosaic=()=>dialog.getAttribute('data-mosaic').then(JSON.parse)
 for(let i=0;i<3;i++){
  for(let attempt=0;attempt<4;attempt++){const q=await mosaic();if(q.rings[i]===q.target[i])break;await page.keyboard.press('ArrowUp')}
  await page.keyboard.press('ArrowRight')
 }
 await page.keyboard.press('Enter');await ready('issue-seal');await walk(16.6,-82.6);await step(null,'issue-display')
 await verifyCarry();await walk(18.9,-82.6);await verifyCarry()
 await page.reload();await choose('Continue story');await ready('issue-display');await verifyCarry();await verifyRoster()
 await page.keyboard.press('Escape');await page.getByRole('button',{name:'Resume',exact:true}).waitFor();await page.keyboard.press('Escape')
 await walk(20.1,-86.1);await step(null,'issue-choice');assert.equal((await get()).actor,'nell')
 assert.deepEqual((await get()).seal,[19.45,2.43,-87.7])
 if(pledge==='public')await page.screenshot({path:'.cache/flood06-gallery.png',timeout:60000})
 await step(lots==='one'?'One lot / keep the lift available':'Two lots / accept the idle lift','ended')
 assert.match(await dialog.innerText(),lots==='one'?/lift remains available/:/lift is idle/)
 assert.match(await dialog.innerText(),pledge==='crew'?/Ivo steps away/:/Ivo will help/)
 await page.reload();await page.getByText('THE SECOND ISSUE / CHAPTER COMPLETE',{exact:true}).waitFor();await page.waitForFunction(()=>document.querySelector('.flood-ui')?.dataset.secondSeal!==undefined)
 assert.equal((await get()).second,String(lots==='two'));assert.deepEqual((await get()).seal,[19.45,2.43,-87.7]);await verifyRoster()
 const previous=await page.evaluate(async()=>{const {floodPreviewGraphV5:g}=await import('/src/story/flood-preview-v5.js'),{openStorySaves}=await import('/src/story/saves.js');const store=await openStorySaves(g),r=await store.load('story');store.close();return r.state})
 assert.deepEqual(previous,old);assert.deepEqual(errors,[]);console.log('PASS C05 '+pledge+'/'+lots+' physical gallery, keyboard mosaic error recovery, carried seal reload, durable lot/lift/Ivo outcomes, v5 protection and exact 13/5 roster')
 await context.close()
 }
}finally{await browser.close();await server.close()}
