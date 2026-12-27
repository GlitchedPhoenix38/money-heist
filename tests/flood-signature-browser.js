import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {clinicRoster} from '../src/story/flood-clinic.js'
import {releaseList} from '../src/story/flood-release.js'
import {witnessPosition,witnessDuration} from '../src/story/flood-signature.js'
const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen()
const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-zygote']})
try {
 for(const [pledge,speaker,board,disclosure,lots,admission] of [['public','cal','sena','disclose','two','public'],['crew','nell','nell','observer','one','closed']]){
 const context=await browser.newContext({viewport:{width:1280,height:800}})
 await context.addInitScript(()=>{if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.6,adaptive:0,shadow:0,density:0,volume:0}))})
 const page=await context.newPage();page.setDefaultTimeout(180000)
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port)
 const menu=page.getByRole('button',{name:'The Flood Dividend (Preview)',exact:true});await menu.waitFor()
 const old=await page.evaluate(async({pledge,speaker,board,disclosure,lots})=>{
  const {floodPreviewGraphV6:g}=await import('/src/story/flood-preview-v6.js'),{createStorySession,completeStoryBeat,completionEvent,consumeStoryResult}=await import('/src/story/session.js'),{openStorySaves}=await import('/src/story/saves.js')
  let s=createStorySession(g,{runId:'old-v6-'+pledge})
  while(s.status!=='ended'&&(pledge!=='crew'||s.beatId!=='issue-choice')){
   if(s.status==='result'){s=consumeStoryResult(g,s,s.pending.key).state;continue}
   const b=g.beat(s.beatId),outcome=s.beatId==='pledge'?pledge+'-first':s.beatId==='ferry-arrival'?pledge:s.beatId==='speaker-choice'||s.beatId==='hall-stabilized'?speaker:s.beatId==='board-choice'||s.beatId==='discovery'?board:s.beatId==='rusk'||s.beatId==='medical-agreement'?disclosure:s.beatId==='issue-register'?pledge:s.beatId==='issue-choice'?lots:b.outcomes[0].id
   const next=completeStoryBeat(g,s,completionEvent(s,b.actors[0],outcome));if(!next.applied)throw Error(next.reason);s=next.state
  }
  const store=await openStorySaves(g),r=await store.save('story',s,null);store.close();if(!r.ok)throw Error(r.reason);return s
 },{pledge,speaker,board,disclosure,lots})
 const ui=page.locator('.flood-ui'),dialog=page.locator('.flood-dialog')
 const get=()=>ui.evaluate(e=>({beat:e.dataset.beat,actor:e.dataset.actor,x:+e.dataset.x,y:+e.dataset.y,z:+e.dataset.z,listen:+e.dataset.listenTime,phase:e.dataset.releasePhase}))
 const ready=b=>page.waitForFunction(b=>{const e=document.querySelector('.flood-ui');return e?.dataset.beat===b&&e.dataset.busy==='false'},b)
 const choose=async label=>{await page.getByRole('button',{name:label,exact:true}).focus();await page.keyboard.press('Enter')}
 const walk=async(x,z,tol=.65)=>{let prev,stuck=0
  for(let i=0;i<160;i++){
   const q=await get(),dx=x-q.x,dz=z-q.z;if(Math.hypot(dx,dz)<tol)return
   const keys=[];if(Math.abs(dx)>.22)keys.push(dx<0?'a':'d');if(Math.abs(dz)>.22)keys.push(dz<0?'w':'s')
   for(const k of keys)await page.keyboard.down(k);await page.waitForTimeout(Math.min(220,Math.max(50,Math.hypot(dx,dz)*120)));for(const k of keys)await page.keyboard.up(k)
   if(prev&&Math.hypot(q.x-prev.x,q.z-prev.z)<.035)stuck++;else stuck=0;prev=q;if(stuck>10)throw Error('signature path blocked '+JSON.stringify({q,x,z}))
  }throw Error('walk timeout '+JSON.stringify({q:await get(),x,z}))
 }
 const step=async(label,next)=>{await page.locator('.flood-interact button:enabled').waitFor();await page.keyboard.press('e');if(label)await choose(label);await ready(next);console.log('signature',await get())}
 const verifyRoster=async()=>assert.deepEqual(JSON.parse(await ui.getAttribute('data-shelter-roster')),clinicRoster.map(p=>({id:p.id,position:p.id==='birn'?witnessPosition:releaseList.find(r=>r.id===p.id)?.destination??p.destination})))
 await menu.focus();await page.keyboard.press('Enter');console.log('Booting Flood story');await choose('Continue story');console.log('Flood story loaded')
 if(pledge==='crew'){await ready('issue-choice');await step('One lot / keep the lift available','signature-call')}
 await ready('signature-call');assert.equal((await get()).actor,'tamsin');await verifyRoster()
 await page.keyboard.press('e');assert.match(await dialog.innerText(),pledge==='crew'?/Ivo has stepped away/:/Ivo has offered/)
 await choose(lots==='one'?'Continue by the available lift':'Continue by the upper ramp');await ready(lots==='one'?'lift-crossing':'ramp-crossing')
 await walk(24.8,-84.4);assert((await get()).x>24)
 if(lots==='one'){
  await walk(26.1,-82.4);await step(null,'witness-listen');assert((await get()).y>2,'lift arrival to balcony')
 }else{
  await walk(26.5,-81);await walk(26.5,-79.3,.28);await walk(29.5,-79.3,.28);await walk(29.5,-84);assert((await get()).y>1.4,'actual ramp ascent')
  await walk(29.5,-87.35);await step(null,'witness-listen');assert((await get()).y>2)
  await walk(33.8,-87.4);await walk(35.5,-85.5)
 }
 await walk(36.4,-85.4)
 await page.keyboard.press('e');assert.equal((await get()).beat,'witness-listen')
 await page.keyboard.press('Escape');await page.getByRole('button',{name:'Resume',exact:true}).waitFor();const paused=(await get()).listen;await page.waitForTimeout(900);assert.equal((await get()).listen,paused);await page.keyboard.press('Escape')
 await walk(34.4,-86.8);const away=(await get()).listen;await page.waitForTimeout(900);assert.equal((await get()).listen,away)
 await page.reload();await choose('Continue story');await ready('witness-listen');assert((await get()).listen<1)
 await walk(36.4,-85.4)
 if(pledge==='public')await page.screenshot({path:'.cache/flood07-listening.png',timeout:60000})
 await page.waitForFunction(d=>+document.querySelector('.flood-ui').dataset.listenTime>=d,witnessDuration)
 await step('Record his statement accurately','signed-order');await verifyRoster();await page.keyboard.press('l');assert.match(await dialog.innerText(),/missing district on the roster/);await page.keyboard.press('Escape')
 await walk(39.15,-84);await step('Record the signature without inventing a motive','admission-choice');assert.equal((await get()).actor,'nell')
 await step(admission==='public'?'Make a public admission':'Give Sena custody for closed review',admission==='public'?'public-record':'closed-record')
 await step(admission==='public'?'Confirm the public admission':'Confirm independent custody','ada-review');assert.equal((await get()).actor,'ada');assert((await get()).z<-100)
 await page.reload();await choose('Continue story');await ready('ada-review')
 await page.keyboard.press('e');assert.match(await dialog.innerText(),disclosure==='observer'?/independent observer is present/:/disclosed name/);await choose('Authenticate the two distinct records');await ready('witness-secure')
 await walk(0,-117);await walk(0,-122);await walk(4.7,-123);await step(admission==='public'?'Confirm the public record':'Confirm the sealed review','six-call')
 await page.reload();await choose('Continue story');await ready('six-call');await page.waitForFunction(()=>document.querySelector('.flood-ui')?.dataset.releasePhase==='received');await verifyRoster()
 const previous=await page.evaluate(async()=>{const {floodPreviewGraphV6:g}=await import('/src/story/flood-preview-v6.js'),{openStorySaves}=await import('/src/story/saves.js');const store=await openStorySaves(g),r=await store.load('story');store.close();return r.state})
 assert.deepEqual(previous,old);assert.deepEqual(errors,[]);console.log('PASS C06 '+pledge+'/'+lots+'/'+admission+' actual lift/ramp, interrupted witness presence and reload, protected record, v6 save preservation and exact 13/5 roster')
 await context.close()
 }
}finally{await browser.close();await server.close()}
