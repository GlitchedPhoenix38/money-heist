import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen()
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try {
 for(const [pledge,speaker,board,disclose] of [['public','cal','sena',true],['crew','nell','nell',false]]){
 const context=await browser.newContext({viewport:{width:1280,height:800}})
 await context.addInitScript(()=>{if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.6,adaptive:0,shadow:0,density:0,volume:0}))})
 const page=await context.newPage();page.setDefaultTimeout(60000)
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port)
 const menu=page.getByRole('button',{name:'The Flood Dividend (Preview)',exact:true});await menu.waitFor()
 const old=await page.evaluate(async({pledge,speaker,board})=>{
  const {floodPreviewGraphV3:g}=await import('/src/story/flood-preview-v3.js'),{createStorySession,completeStoryBeat,completionEvent,consumeStoryResult}=await import('/src/story/session.js'),{openStorySaves}=await import('/src/story/saves.js')
  let s=createStorySession(g,{runId:'completed-v3-'+pledge})
  while(s.status!=='ended'&&(pledge!=='crew'||s.beatId!=='discovery')){
   if(s.status==='result'){s=consumeStoryResult(g,s,s.pending.key).state;continue}
   const b=g.beat(s.beatId),outcome=s.beatId==='pledge'?pledge+'-first':s.beatId==='ferry-arrival'?pledge:s.beatId==='speaker-choice'||s.beatId==='hall-stabilized'?speaker:s.beatId==='board-choice'||s.beatId==='discovery'?board:b.outcomes[0].id
   s=completeStoryBeat(g,s,completionEvent(s,b.actors[0],outcome)).state
  }
  const store=await openStorySaves(g);assertResult(await store.save('story',s,null));store.close();return s
  function assertResult(r){if(!r.ok)throw Error(r.reason)}
 },{pledge,speaker,board})
 const ui=page.locator('.flood-ui'),dialog=page.locator('.flood-dialog')
 const get=()=>ui.evaluate(e=>({beat:e.dataset.beat,actor:e.dataset.actor,x:+e.dataset.x,z:+e.dataset.z,clinic:e.dataset.clinic}))
 const ready=b=>page.waitForFunction(b=>{const e=document.querySelector('.flood-ui');return e?.dataset.beat===b&&e.dataset.busy==='false'},b)
 const choose=async label=>{await page.getByRole('button',{name:label,exact:true}).focus();await page.keyboard.press('Enter')}
 const walk=async(x,z,tol=.7)=>{let prev,stuck=0
  for(let i=0;i<145;i++){
   const q=await get(),dx=x-q.x,dz=z-q.z;if(Math.hypot(dx,dz)<tol)return
   const keys=[];if(Math.abs(dx)>.24)keys.push(dx<0?'a':'d');if(Math.abs(dz)>.24)keys.push(dz<0?'w':'s')
   for(const k of keys)await page.keyboard.down(k);await page.waitForTimeout(Math.min(220,Math.max(50,Math.hypot(dx,dz)*120)));for(const k of keys)await page.keyboard.up(k)
   if(prev&&Math.hypot(q.x-prev.x,q.z-prev.z)<.035)stuck++;else stuck=0;prev=q;if(stuck>10)throw Error('dispatch path blocked '+JSON.stringify({q,x,z}))
  }throw Error('walk timeout '+JSON.stringify({q:await get(),x,z}))
 }
 const step=async(label,next)=>{await page.locator('.flood-interact button:enabled').waitFor();await page.keyboard.press('e');await choose(label);await ready(next);console.log('dispatch',await get())}
 await menu.click();await choose('Continue story')
 if(pledge==='crew'){
  await ready('discovery');assert.equal((await get()).actor,'ivo')
  await step('Open the outside line','dispatch-call')
 }
 await ready('dispatch-call');assert.equal((await get()).actor,'ada');assert((await get()).z<-100,'Ada appeared in the dispatch office, not the clinic')
 await step('Investigate the report','empty-chair')
 if(pledge==='public')await page.screenshot({path:'.cache/flood04-dispatch.png',timeout:60000})
 await walk(5.4,-104.5);await step('Keep her direct testimony','notice')
 await walk(0,-104.5);await walk(0,-110);await walk(-5.6,-110.3);await step('Record the notice and its source','dispatch-log')
 await page.keyboard.press('l');assert.match(await dialog.innerText(),/Family: direct voice message/);assert.match(await dialog.innerText(),/Notice: plan drafted/);await page.keyboard.press('Escape')
 await page.reload();await choose('Continue story');await ready('dispatch-log');await page.keyboard.press('l');assert.match(await dialog.innerText(),/Notice: plan drafted/);await page.keyboard.press('Escape')
 await step('Record the limits of this evidence','transcript-review')
 await walk(0,-117);await walk(-4.8,-117);await page.keyboard.press('e')
 await choose('Everyone has already departed.');assert.match(await dialog.innerText(),/UNSUPPORTED CLAIM/);await choose('Review this statement');await choose('Omi spoke to her from inside.')
 await choose('A planned departure was printed before the bell.');await choose('The shelter record confirms eighteen; no reception arrivals are signed.');await ready('rusk')
 await walk(0,-117);await walk(0,-122);await walk(4.7,-123);await page.keyboard.press('e')
 assert.match(await dialog.innerText(),speaker==='cal'?/Cal described/:/frank statement/)
 assert.match(await dialog.innerText(),board==='sena'?/Sena independently/:/Nell personally/)
 await page.getByRole('button',{name:disclose?/Disclose Ada/:/Accept an independent observer/}).click();await ready(disclose?'disclose-reply':'observer-reply')
 await page.keyboard.press('e');await choose(disclose?'Keep my name on the record':'Accept the witness');await ready('medical-agreement')
 await walk(0,-123);await walk(0,-125.3);await step('Confirm the medical agreement','ended')
 assert.match(await dialog.innerText(),disclose?/longer medical pause/:/independent observer/)
 await page.reload();await page.getByText('DISPATCH CHAPTER COMPLETE',{exact:true}).waitFor();assert.match(await dialog.innerText(),/All eighteen remain sheltered/)
 const previous=await page.evaluate(async()=>{const {floodPreviewGraphV3:g}=await import('/src/story/flood-preview-v3.js'),{openStorySaves}=await import('/src/story/saves.js');const store=await openStorySaves(g),r=await store.load('story');store.close();return r.state})
 assert.deepEqual(previous,old);assert.deepEqual(errors,[]);console.log('PASS dispatch '+pledge+'/'+speaker+'/'+board+'/'+disclose+' physical route, wrong choice, transcript reload, disclosure and v3 save protection')
 await context.close()
 }
}finally{await browser.close();await server.close()}
