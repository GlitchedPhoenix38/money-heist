import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0}})
await server.listen()
const url='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[]

async function runClinic(page,pledge,speaker,board){
 const ui=page.locator('.flood-ui'),state=()=>ui.evaluate(e=>({beat:e.dataset.beat,x:+e.dataset.x,y:+e.dataset.y,z:+e.dataset.z,chapter:e.dataset.chapter}))
 const ready=next=>page.waitForFunction(next=>{const x=document.querySelector('.flood-ui');return x?.dataset.beat===next&&x.dataset.busy==='false'},next)
 const choose=async label=>{await page.getByRole('button',{name:label,exact:true}).focus();await page.keyboard.press('Enter')}
 const click=label=>page.getByRole('button',{name:label,exact:true}).click()
 const walk=async(x,z,tol=.65)=>{
  let prev,stuck=0
  for(let i=0;i<120;i++){
   const q=await state(),dx=x-q.x,dz=z-q.z
   if(Math.hypot(dx,dz)<tol)return
   const keys=[];if(Math.abs(dx)>.24)keys.push(dx<0?'a':'d');if(Math.abs(dz)>.24)keys.push(dz<0?'w':'s')
   for(const k of keys)await page.keyboard.down(k)
   await page.waitForTimeout(Math.min(220,Math.max(50,Math.hypot(dx,dz)*120)))
   for(const k of keys)await page.keyboard.up(k)
   if(prev&&Math.hypot(q.x-prev.x,q.z-prev.z)<.035)stuck++;else stuck=0
   prev=q;if(stuck>9)throw Error('clinic path blocked '+JSON.stringify({q,x,z}))
  }
  throw Error('clinic walk timeout '+JSON.stringify({q:await state(),x,z}))
 }
 const interact=async(label,next)=>{
  await page.locator('.flood-interact button:enabled').waitFor({timeout:90000})
  await page.keyboard.press('e');if(label)await choose(label)
  await ready(next);console.log('clinic advanced',await state())
 }
 await ready('clinic-intake')
 await page.keyboard.press('i');assert.match(await page.locator('.flood-dialog').innerText(),/18 unique occupants/);assert.match(await page.locator('.flood-dialog').innerText(),/Omi Rell/);await page.keyboard.press('Escape')
 await walk(-3,-63.3,1);await interact('You are right. Let us listen first.','employer-account')
 await walk(0,-63,1);await walk(4.7,-62.6,1);await interact('Record that account without changing it.','worker-account')
 await walk(0,-63,1);await walk(-4.4,-63,1);await walk(-4.4,-60.5,1);await interact('Record the worker’s account.','reconcile')
 await walk(-3,-60.8,.6);await walk(-3,-57.8,.6);await walk(-5,-57.8,1);await page.keyboard.press('e')
 await choose('The flood is proven to have caused the omission.');assert.equal((await state()).beat,'reconcile')
 await choose('Review both accounts');await choose('The worker saw the omission before the flood; the director claims it was accidental.');await ready('pair')
 await walk(0,-56,1);await walk(3.7,-55.8,1);await page.keyboard.press('e')
 await choose('Ask them to move separately');assert.equal((await state()).beat,'pair')
 await choose('Listen to their request');await choose('Stay together; you decide when to move.');await ready('board-choice')
 await walk(0,-56,1);await walk(-5,-57.8,1)
 await interact(board==='sena'?'Give Sena the roster':'Nell keeps the roster',board+'-board-reply')
 await choose(board==='sena'?'You have the floor.':'I will account for everyone.');await ready('routing')
 await page.keyboard.press('g');await choose('Quiet seats');assert.equal((await state()).beat,'routing');await choose('Review their request')
 await choose('Together benches');await choose('Meeting table');await choose('Quiet seats');await ready('clinic-arrival')
 assert.equal(await ui.getAttribute('data-capacity'),speaker==='cal'?'2':'1')
 await page.keyboard.press('Escape');await page.getByRole('button',{name:'Resume',exact:true}).waitFor()
 const pausedCount=await ui.getAttribute('data-arrived');await page.waitForTimeout(1000)
 assert.equal(await ui.getAttribute('data-arrived'),pausedCount)
 await page.keyboard.press('Escape')
 await walk(-3,-57.8,.6);await walk(-3,-60.5,.6);await walk(-2,-63.2,.6);await walk(0,-64.5,.6)
 await walk(0,-76.8,.45)
 assert((await state()).y>.8,'player physically traversed raised clinic ramp')
 console.log('raised clinic reached',await state())
 for(let poll=0;poll<120;poll++){
  const info=await ui.evaluate(e=>({arrived:+e.dataset.arrived,time:+e.dataset.convoyTime,duration:+e.dataset.convoyDuration,blocked:e.dataset.convoyBlocked==='true'}))
  if(info.arrived===18)break
  if(poll%10===0)console.log('convoy',info)
  if(info.blocked)await walk(0,-77.1,.4)
  await page.waitForTimeout(750)
  if(poll===119)throw Error('convoy did not arrive '+JSON.stringify(info))
 }
 await walk(0,-76,1);await interact(null,'ivo-handoff')
 assert.equal(await ui.getAttribute('data-clinic'),'18')
 await page.reload();await click('Continue story');await ready('ivo-handoff')
 assert.equal(await ui.getAttribute('data-clinic'),'18')
 assert.equal(await ui.getAttribute('data-arrived'),'18')
 await walk(4.3,-79.7,1);await interact('Switch to Ivo','overlook')
 assert.equal(await ui.getAttribute('data-actor'),'ivo')
 await walk(0,-81,1);await walk(0,-85.4,1);await interact('Record the directors’ mark','discovery')
 await walk(0,-87.2,1);await interact('Finish the clinic chapter','ended')
 let ending=await page.locator('.flood-dialog').innerText()
 assert.match(ending,new RegExp(pledge+'-first pledge'));assert.match(ending,board==='sena'?/Sena holds/:/Nell retains/)
 assert.match(ending,speaker==='cal'?/second escort team/:/single escort team/);assert.match(ending,/eighteen people are sheltered/)
 await page.reload();await page.getByText('CLINIC CHAPTER COMPLETE',{exact:true}).waitFor()
 await page.waitForFunction(()=>document.querySelector('.flood-ui')?.dataset.clinic==='18')
 ending=await page.locator('.flood-dialog').innerText();assert.match(ending,board==='sena'?/Sena holds/:/Nell retains/)
 assert.match(ending,new RegExp(pledge+'-first pledge'))
 console.log('PASS C03 '+pledge+'/'+speaker+'/'+board+' testimony, consent, roster, convoy capacity, raised clinic, Ivo discovery and saved consequence')
}
try{
 for(const pledge of process.argv.includes('--migration-only')?[]:process.argv.includes('--crew-only')?['crew']:process.argv.includes('--public-only')?['public']:['public','crew']){
 const context=await browser.newContext({viewport:{width:1280,height:800}})
 await context.addInitScript(()=>{if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.6,adaptive:0,shadow:0,density:0,volume:0}))})
 const page=await context.newPage();page.setDefaultTimeout(30000)
 page.on('pageerror',e=>{errors.push(e.message);console.log('pageerror',e.message)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log('error',m.text().slice(0,500))}})
 await page.goto(url)
 await page.getByRole('button',{name:'The Flood Dividend (Preview)',exact:true}).click()
 await page.getByRole('button',{name:'Begin story',exact:true}).waitFor()
 const ui=page.locator('.flood-ui')
 const state=()=>ui.evaluate(e=>({beat:e.dataset.beat,x:+e.dataset.x,z:+e.dataset.z,chapter:e.dataset.chapter}))
 console.log('initial',await state())
 await page.getByRole('button',{name:'Begin story',exact:true}).click()
 const walk=async(x,z,tol=.55)=>{
   let prev,stuck=0
   for(let i=0;i<100;i++){
     const q=await state(),dx=x-q.x,dz=z-q.z
     if(Math.hypot(dx,dz)<tol)return
     const keys=[];if(Math.abs(dx)>.24)keys.push(dx<0?'a':'d');if(Math.abs(dz)>.24)keys.push(dz<0?'w':'s')
     for(const k of keys)await page.keyboard.down(k)
     await page.waitForTimeout(Math.min(220,Math.max(50,Math.hypot(dx,dz)*120)))
     for(const k of keys)await page.keyboard.up(k)
     if(prev&&Math.hypot(q.x-prev.x,q.z-prev.z)<.035)stuck++;else stuck=0
     prev=q;if(stuck>7)throw Error('blocked '+JSON.stringify({q,x,z}))
   }
   throw Error('walk timeout '+JSON.stringify({q:await state(),x,z}))
 }
 const click=label=>page.getByRole('button',{name:label,exact:true}).click()
 const choose=async label=>{await page.getByRole('button',{name:label,exact:true}).focus();await page.keyboard.press('Enter')}
 const interact=async(label,next)=>{
  await page.locator('.flood-interact button:enabled').waitFor()
  await page.keyboard.press('e')
  if(label)await choose(label)
  await page.waitForFunction(next=>{const x=document.querySelector('.flood-ui');return x.dataset.beat===next&&x.dataset.busy==='false'},next)
  await page.getByText('Checkpoint saved',{exact:true}).waitFor()
  console.log('advanced',await state())
 }
 // Native keyboard focus is contained inside the intro dialog, then
 // Escape can pause/resume world input without changing the checkpoint.
 await page.keyboard.press('Escape');await page.getByRole('button',{name:'Resume',exact:true}).waitFor()
 await page.keyboard.press('Shift+Tab');assert.equal(await page.locator(':focus').innerText(),'Return to legacy Meridian')
 await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').innerText(),'Resume')
 await page.keyboard.press('Escape');await page.locator('.flood-dialog').waitFor({state:'hidden'})
 await walk(0,5.3);await walk(-3.7,5.5,1)
 await page.keyboard.press('e');await page.getByRole('button',{name:'Read the list',exact:true}).waitFor()
 await page.keyboard.press('Escape');await page.locator('.flood-dialog').waitFor({state:'hidden'})
 assert.equal((await state()).beat,'claim')
 await interact('Read the list','ivo')
 await page.reload();await click('Continue story');console.log('reload',await state())
 // Checkpoint reload respawns at the next authored objective.
 await interact('I will help first.','rescue-kit')
 await walk(0,-3.1);await walk(-6.6,-3.1,1);await interact(null,'rescue-delivery')
 await walk(-5,-6);await walk(-5.5,-10,1);await interact(null,'tamsin')
 await page.reload();await click('Continue story')
 assert.equal(await ui.getAttribute('data-supply'),'-6.20,0.90,-11.25','delivered supplies persist visually after reload')
 await walk(-3.7,-10.8,1);await interact('You have my word.','pledge')
 await walk(0,-10);await walk(4.05,-10.8,1);await interact(pledge==='public'?'Public issue first':'Guarantee the crew a share first',pledge+'-reply')
 // Automatic reply dialog.
 await choose(pledge==='public'?'We will tell them the truth.':'I understand.')
 await page.waitForFunction(()=>document.querySelector('.flood-ui').dataset.beat==='drill-start')
 console.log('advanced',await state())
 await walk(3,-6);await walk(4.9,-5.6,1);await interact('Start the rehearsal','drill-stop')
 await page.keyboard.press('e');assert.equal((await state()).beat,'drill-stop','early stop does not skip the call')
 await page.waitForTimeout(3000);await interact(null,'rooftop')
 await walk(0,-17.2,1);await interact('Continue to the ferry','ferry-arrival')
 await page.reload();await click('Continue story');console.log('ferry reload',await state())
 await walk(0,-26.5,1);await interact('Continue into Orra','delegation')
 assert.equal(await ui.getAttribute('data-actor'),'tamsin')
 await walk(0,-39.5,1);await interact('We will find her together.','reunion')
 await walk(-5,-43.3,1);await interact('Stay close. We go together.','escort')
 await walk(0,-44.5,1);await walk(0,-48.5,1);await interact(null,'brace-intro')
 await page.reload();await click('Continue story')
 assert.equal(await ui.getAttribute('data-actor'),'tamsin')
 await walk(4.7,-53.5,1);await interact('I will hold until everyone is clear.','brace')
 // Deliberate interruption must leave the checkpoint and permit a retry.
 await page.keyboard.down('e');await page.waitForTimeout(550);await page.keyboard.up('e')
 assert.equal((await state()).beat,'brace')
 await page.keyboard.press('Escape');await page.getByRole('button',{name:'Resume',exact:true}).waitFor()
 await page.keyboard.press('Escape');await page.locator('.flood-dialog').waitFor({state:'hidden'})
 await page.keyboard.down('e');await page.waitForTimeout(4500);await page.keyboard.up('e')
 await page.waitForFunction(()=>{const x=document.querySelector('.flood-ui');return x.dataset.beat==='headcount'&&x.dataset.busy==='false'})
 console.log('brace complete',await state())
 await walk(0,-56,1);await walk(-5,-57.8,1)
 await page.keyboard.press('e');await choose('12 people')
 assert.equal((await state()).beat,'headcount')
 await choose('Confirm the full count')
 await choose('18 people accounted for')
 await page.waitForFunction(()=>{const x=document.querySelector('.flood-ui');return x.dataset.beat==='handoff'&&x.dataset.busy==='false'})
 assert.equal(await ui.getAttribute('data-occupants'),'18')
 await walk(3,-57,1);await interact('Switch to Nell','speaker-choice')
 assert.equal(await ui.getAttribute('data-actor'),'nell')
 assert.equal(await ui.getAttribute('data-tamsin'),'3.85,0.03,-57.15','Tamsin stays physically in the hall after handoff')
 await walk(0,-59.2,1)
 const speaker=pledge==='public'?'cal':'nell'
 await interact(speaker==='cal'?'Give Cal the floor':'Nell admits why she came',speaker+'-reply')
 await choose(speaker==='cal'?'We accept your help.':'Tell them exactly what I said.')
 await page.waitForFunction(()=>{const x=document.querySelector('.flood-ui');return x.dataset.beat==='hall-stabilized'&&x.dataset.busy==='false'})
 await walk(-2,-59.6,.6);await walk(-2,-62.5,.6);await walk(0,-63.1,1)
 await interact('Continue to the clinic','clinic-intake')
 await runClinic(page,pledge,speaker,pledge==='public'?'sena':'nell')
 assert.deepEqual(errors,[])
 console.log('PASS full '+pledge+' pledge through C01, C02 and C03')
 await context.close()
 }
 const migrationContext=await browser.newContext({viewport:{width:1280,height:800}})
 await migrationContext.addInitScript(()=>{if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.6,adaptive:0,shadow:0,density:0,volume:0}))})
 const migrationPage=await migrationContext.newPage();migrationPage.setDefaultTimeout(30000)
 await migrationPage.goto(url)
 await migrationPage.getByRole('button',{name:'The Flood Dividend (Preview)',exact:true}).waitFor()
 const original=await migrationPage.evaluate(async()=>{
  const {floodPreviewGraph:g}=await import('/src/story/flood-preview-v1.js')
  const {createStorySession,completeStoryBeat,completionEvent,consumeStoryResult}=await import('/src/story/session.js')
  const {openStorySaves}=await import('/src/story/saves.js')
  let s=createStorySession(g,{runId:'old-preview-migration'})
  while(s.status!=='ended'){
   if(s.status==='result'){s=consumeStoryResult(g,s,s.pending.key).state;continue}
   const beat=g.beat(s.beatId),outcome=s.beatId==='pledge'?'crew-first':s.beatId==='ferry-arrival'?'crew':beat.outcomes[0].id
   s=completeStoryBeat(g,s,completionEvent(s,'nell',outcome)).state
  }
  const store=await openStorySaves(g),result=await store.save('story',s,null);store.close()
  if(!result.ok)throw Error(result.reason)
  return s
 })
 await migrationPage.getByRole('button',{name:'The Flood Dividend (Preview)',exact:true}).click()
 await migrationPage.getByRole('button',{name:'Continue story',exact:true}).click()
 await migrationPage.waitForFunction(()=>document.querySelector('.flood-ui')?.dataset.actor==='tamsin')
 const migrated=await migrationPage.locator('.flood-ui').evaluate(e=>({beat:e.dataset.beat,actor:e.dataset.actor}))
 assert.deepEqual(migrated,{beat:'delegation',actor:'tamsin'})
 const old=await migrationPage.evaluate(async()=>{
  const {floodPreviewGraph:g}=await import('/src/story/flood-preview-v1.js'),{openStorySaves}=await import('/src/story/saves.js')
  const store=await openStorySaves(g),result=await store.load('story');store.close();return result.state
 })
 assert.deepEqual(old,original,'v1 IndexedDB slot remains untouched')
 console.log('PASS actual v1 completed save migration into v3, old slot byte-equivalent logical state intact')
 await migrationContext.close()
 // Actual version-2 completed save migration, entering the different C03
 // branch in the game rather than creating a synthetic gameplay checkpoint.
 for(const [v2Pledge,v2Speaker,v2Board] of process.argv.includes('--v2-public-only')?[['public','cal','sena']]:process.argv.includes('--v2-crew-only')?[['crew','nell','nell']]:[['public','cal','sena'],['crew','nell','nell']]){
 const v2Context=await browser.newContext({viewport:{width:1280,height:800}})
 await v2Context.addInitScript(()=>{if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.6,adaptive:0,shadow:0,density:0,volume:0}))})
 const v2Page=await v2Context.newPage();v2Page.setDefaultTimeout(30000)
 v2Page.on('pageerror',e=>errors.push(e.message));v2Page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await v2Page.goto(url);await v2Page.getByRole('button',{name:'The Flood Dividend (Preview)',exact:true}).waitFor()
 const v2Original=await v2Page.evaluate(async({pledge,speaker})=>{
  const {floodPreviewGraphV2:g}=await import('/src/story/flood-preview-v2.js')
  const {createStorySession,completeStoryBeat,completionEvent,consumeStoryResult}=await import('/src/story/session.js')
  const {openStorySaves}=await import('/src/story/saves.js')
  let s=createStorySession(g,{runId:'old-v2-'+pledge})
  while(s.status!=='ended'){
   if(s.status==='result'){s=consumeStoryResult(g,s,s.pending.key).state;continue}
   const beat=g.beat(s.beatId),outcome=s.beatId==='pledge'?pledge+'-first':s.beatId==='ferry-arrival'?pledge:s.beatId==='speaker-choice'||s.beatId==='hall-stabilized'?speaker:beat.outcomes[0].id
   s=completeStoryBeat(g,s,completionEvent(s,beat.actors[0],outcome)).state
  }
  const store=await openStorySaves(g),result=await store.save('story',s,null);store.close()
  if(!result.ok)throw Error(result.reason);return s
 },{pledge:v2Pledge,speaker:v2Speaker})
 await v2Page.getByRole('button',{name:'The Flood Dividend (Preview)',exact:true}).click()
 await v2Page.getByRole('button',{name:'Continue story',exact:true}).click()
 await v2Page.waitForFunction(()=>document.querySelector('.flood-ui')?.dataset.beat==='clinic-intake')
 await runClinic(v2Page,v2Pledge,v2Speaker,v2Board)
 const v2Old=await v2Page.evaluate(async()=>{
  const {floodPreviewGraphV2:g}=await import('/src/story/flood-preview-v2.js'),{openStorySaves}=await import('/src/story/saves.js')
  const store=await openStorySaves(g),result=await store.load('story');store.close();return result.state
 })
 assert.deepEqual(v2Old,v2Original,'v2 IndexedDB slot remains untouched')
 assert.deepEqual(errors,[]);console.log('PASS actual v2 migration into C03 and read-only old save')
 await v2Context.close()
 }
}finally{await browser.close();await server.close()}
