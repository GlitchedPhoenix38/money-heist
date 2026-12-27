import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {clinicRoster} from '../src/story/flood-clinic.js'
const server=await createServer({server:{host:'127.0.0.1',port:0}})
await server.listen()
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const context=await browser.newContext({viewport:{width:1280,height:800}}),errors=[]
 await context.addInitScript(()=>{if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.6,adaptive:0,shadow:0,density:0,volume:0}))})
 const page=await context.newPage();page.setDefaultTimeout(60000)
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port)
 await page.getByRole('button',{name:'The Flood Dividend (Preview)',exact:true}).waitFor()
 await page.evaluate(async()=>{
  const {floodGraph:g}=await import('/src/story/flood-dividend.js'),{createStorySession,completeStoryBeat,completionEvent,consumeStoryResult}=await import('/src/story/session.js')
  const {openStorySaves}=await import('/src/story/saves.js')
  let s=createStorySession(g,{runId:'cold-clinic-restore'})
  while(s.beatId!=='ivo-handoff'){
   if(s.status==='result'){s=consumeStoryResult(g,s,s.pending.key).state;continue}
   const b=g.beat(s.beatId),outcome=s.beatId==='pledge'?'public-first':s.beatId==='ferry-arrival'?'public':s.beatId==='speaker-choice'||s.beatId==='hall-stabilized'?'cal':s.beatId==='board-choice'?'sena':b.outcomes[0].id
   const result=completeStoryBeat(g,s,completionEvent(s,b.actors[0],outcome));if(!result.applied)throw Error(result.reason);s=result.state
  }
  const store=await openStorySaves(g),result=await store.save('story',s,null);store.close();if(!result.ok)throw Error(result.reason)
  localStorage.setItem('meridian-settings',JSON.stringify({quality:2,scale:.6,adaptive:0,shadow:0,density:0,volume:0}))
 })
 await page.getByRole('button',{name:'The Flood Dividend (Preview)',exact:true}).click()
 await page.getByRole('button',{name:'Continue story',exact:true}).click()
 const read=async()=>{
  await page.waitForFunction(()=>Boolean(document.querySelector('.flood-ui')?.dataset.shelterRoster))
  return JSON.parse(await page.locator('.flood-ui').getAttribute('data-shelter-roster'))
 }
 const expected=clinicRoster.map(p=>({id:p.id,position:[...p.destination]}))
 assert.deepEqual(await read(),expected)
 await fs.mkdir('.cache',{recursive:true});await page.screenshot({path:'.cache/flood03-clinic-high.png',timeout:60000})
 await page.reload();await page.getByRole('button',{name:'Continue story',exact:true}).click()
 assert.deepEqual(await read(),expected)
 assert.deepEqual(errors,[])
 console.log('PASS high-quality rendered cold restore, all eighteen exact physical roster IDs/positions, no page/console errors')
 await context.close()
}finally{await browser.close();await server.close()}
