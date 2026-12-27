// Rendered software/hardware smoke of the new gallery from an authentic
// authored checkpoint. Not a complete rendered route or a GPU benchmark.
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen()
const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-zygote','--mute-audio']})
try{
 const context=await browser.newContext({viewport:{width:960,height:600}})
 await context.addInitScript(()=>{if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.5,adaptive:0,shadow:0,density:0,volume:0}))})
 const page=await context.newPage();page.setDefaultTimeout(240000)
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port)
 const menu=page.getByRole('button',{name:'The Flood Dividend (Preview)',exact:true});await menu.waitFor()
 await page.evaluate(async()=>{
  const {floodPreviewGraphV8:g}=await import('/src/story/flood-preview-v8.js'),{floodGraph}=await import('/src/story/flood-dividend.js'),{migrateFloodPreview}=await import('/src/story/flood-migration.js'),{createStorySession,completeStoryBeat,completionEvent,consumeStoryResult}=await import('/src/story/session.js'),{openStorySaves}=await import('/src/story/saves.js')
  let s=createStorySession(g,{runId:'rendered-water-gallery'})
  const choices={'six-group-choice':'omi','six-omi-privacy':'request'}
  while(s.status!=='ended'){
   if(s.status==='result'){s=consumeStoryResult(g,s,s.pending.key).state;continue}
   const b=g.beat(s.beatId),r=completeStoryBeat(g,s,completionEvent(s,b.actors[0],choices[s.beatId]??b.outcomes[0].id));if(!r.applied)throw Error(r.reason);s=r.state
  }
  const old=await openStorySaves(g);const saved=await old.save('story',s,null);old.close();if(!saved.ok)throw Error(saved.reason)
  s=migrateFloodPreview(s)
  for(const outcome of ['listen','glow']){
   const b=floodGraph.beat(s.beatId),r=completeStoryBeat(floodGraph,s,completionEvent(s,b.actors[0],outcome));if(!r.applied)throw Error(r.reason);s=r.state
  }
  if(s.beatId!=='water-stripe')throw Error('wrong smoke checkpoint')
  const slot=await openStorySaves(floodGraph),r=await slot.save('story',s,null);slot.close();if(!r.ok)throw Error(r.reason)
 })
 await menu.focus();await page.keyboard.press('Enter');console.log('Booting rendered gallery smoke')
 await page.getByRole('button',{name:'Continue story',exact:true}).focus();await page.keyboard.press('Enter')
 await page.waitForFunction(()=>document.querySelector('.flood-ui')?.dataset.beat==='water-stripe')
 const canvas=page.locator('canvas[aria-label="The Flood Dividend game world"]');await canvas.waitFor({state:'visible'})
 assert(await canvas.evaluate(e=>e.width>0&&e.height>0))
 await fs.mkdir('.cache',{recursive:true});await page.screenshot({path:'.cache/flood09-gallery.png',timeout:240000})
 await page.locator('.flood-interact button:enabled').waitFor();await page.keyboard.press('e')
 assert.match(await page.locator('.flood-dialog').innerText(),/raised line leads to the gallery/)
 await page.getByRole('button',{name:'Record the raised-gallery clue',exact:true}).focus();await page.keyboard.press('Enter')
 await page.waitForFunction(()=>document.querySelector('.flood-ui')?.dataset.beat==='water-seven')
 assert.deepEqual(errors,[])
 console.log('PASS actual rendered C08 illuminated gallery checkpoint, screenshot, keyboard clue and continuation; not full rendered gameplay')
 await context.close()
}finally{await browser.close();await server.close()}
