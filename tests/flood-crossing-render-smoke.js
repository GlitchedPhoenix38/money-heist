// Actual rendered checkpoint smoke only, not full route or hardware acceptance.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {crossingFixture,advance,consume} from './flood-crossing-fixture.js'
import {migrateFloodPreview} from '../src/story/flood-migration.js'
import {floodGraph} from '../src/story/flood-dividend.js'
const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen()
const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-zygote','--mute-audio']})
try{
 const layout=process.env.CROSS_LAYOUT_FIXTURE==='1'
 const context=await browser.newContext({viewport:{width:960,height:540}})
 await context.addInitScript(textScale=>{if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.5,adaptive:0,shadow:0,density:0,volume:0,textScale}))},layout?200:100)
 const page=await context.newPage();page.setDefaultTimeout(90000)
 if(layout){
  await page.route('**/src/rendering/view.js*',async route=>{
   const response=await route.fetch(),source=await response.text()
   const patched=source.replace(/function render\([^)]*\)\s*\{/,'$&return;').replace(/function renderStory\([^)]*\)\s*\{/,'$&return;')
   if((patched.match(/\{return;/g)?.length??0)!==(source.match(/\{return;/g)?.length??0)+2)throw Error('Unable to install renderer-only fixture')
   await route.fulfill({response,body:patched})
  })
  console.log('RENDER-SUPPRESSED 200% DOM layout; not rendered QA')
 }
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 const base='http://127.0.0.1:'+server.httpServer.address().port
 await page.route(base+'/__cross-render-seed',r=>r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Disposable C09 render fixture</title>'}))
 await page.goto(base+'/__cross-render-seed')
 const {state:old}=crossingFixture('ramp'),state=advance(floodGraph,migrateFloodPreview(old),'ramp')
 await page.evaluate(async state=>{
  const {floodGraph:g}=await import('/src/story/flood-dividend.js'),{openStorySaves}=await import('/src/story/saves.js')
  const store=await openStorySaves(g),r=await store.save('story',state,null);store.close();if(!r.ok)throw Error(r.reason)
  sessionStorage.setItem('grand-heist-flood-preview','1')
 },state)
 await page.goto(base);console.log(layout?'200% C09 guide layout checkpoint booting':'Actual rendered C09 guide checkpoint booting')
 const start=page.getByRole('button',{name:'Continue story',exact:true})
 await start.focus();await page.keyboard.press('Enter')
 await page.waitForFunction(()=>document.querySelector('.flood-ui')?.dataset.beat==='cross-guide')
 await page.locator('#load').waitFor({state:'hidden'})
 const canvas=page.locator('canvas[aria-label="The Flood Dividend game world"]');await canvas.waitFor({state:'visible'})
 const draw=await canvas.evaluate(e=>{const gl=e.getContext('webgl2'),debug=gl?.getExtension('WEBGL_debug_renderer_info');return {width:e.width,height:e.height,lost:gl?.isContextLost(),renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):null}})
 assert(draw.width>0&&draw.height>0&&!draw.lost)
 console.log(layout?'Actual browser DOM / renderer suppressed':'Actual rendered C09 guide checkpoint',draw)
 async function checkLayout(){
  const rects=await page.evaluate(()=>{
   const rect=selector=>{const e=document.querySelector(selector),r=e.getBoundingClientRect(),css=getComputedStyle(e);return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height,display:css.display,visibility:css.visibility,text:e.textContent}}
   const b=document.querySelector('.flood-interact button'),r=b.getBoundingClientRect()
   return {width:innerWidth,height:innerHeight,header:rect('.flood-head'),actor:rect('.flood-actor'),roster:rect('.flood-roster'),footer:rect('.flood-interact'),prompt:rect('.flood-interact p'),button:rect('.flood-interact button'),progress:rect('.flood-guide-progress'),controls:rect('.flood-controls'),hit:b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),scale:getComputedStyle(document.getElementById('gameRoot')).getPropertyValue('--ui-text-scale')}
  })
  for(const key of ['actor','roster','prompt','button','progress','controls']){
   const r=rects[key];assert(r.width>0&&r.height>0&&r.left>=0&&r.top>=0&&r.right<=rects.width&&r.bottom<=rects.height&&r.display!=='none'&&r.visibility==='visible',key+JSON.stringify(r))
  }
  assert.equal(rects.scale.trim(),'2')
  assert(rects.header.bottom<rects.footer.top);assert(rects.footer.bottom<rects.controls.top)
  assert(rects.button.height>=48&&rects.hit);assert.match(rects.roster.text,/7 IN SHELTER \/ 11 RECEIVED/);assert.match(rects.controls.text,/G \/ E Guide or pause.*Space Brake/)
  console.log('200% visible bounds',JSON.stringify(rects))
 }
 if(layout)await checkLayout()
 if(process.env.CROSS_CAPTURE)await page.screenshot({path:process.env.CROSS_CAPTURE,timeout:30000})
 await page.keyboard.press('g')
 await page.waitForFunction(()=>+document.querySelector('.flood-ui').dataset.guideDistance>.08)
 if(layout)await checkLayout()
 await page.keyboard.press('Space')
 const stopped=await page.locator('.flood-ui').getAttribute('data-guide-distance')
 assert(+stopped>0);assert.deepEqual(errors,[])
 if(layout){
  // A separate synthetic, replay-valid terminal fixture tests presentation
  // only. Full ramp/lift route evidence comes from flood-crossing-browser.js.
  let terminal=advance(floodGraph,state,'guided-tamsin')
  terminal=advance(floodGraph,terminal,'reserved');terminal=consume(floodGraph,advance(floodGraph,terminal,'ready'))
  await page.goto(base+'/__cross-render-seed')
  await page.evaluate(async terminal=>{
   const {floodGraph:g}=await import('/src/story/flood-dividend.js'),{openStorySaves}=await import('/src/story/saves.js')
   const store=await openStorySaves(g),loaded=await store.load('story'),r=await store.save('story',terminal,loaded.revision);store.close();if(!r.ok)throw Error(r.reason)
  },terminal)
  await page.goto(base);await page.getByText('PRE-CROSSING / READY',{exact:true}).waitFor()
  const recap=page.getByRole('region',{name:'Pre-crossing readiness recap'}),back=page.getByRole('button',{name:'Return to legacy Meridian',exact:true})
  await recap.waitFor()
  const before=await page.evaluate(()=>{
   const p=document.querySelector('.flood-cross-recap-scroll'),b=document.querySelector('.flood-dialog .flood-choices button'),h=document.querySelector('.flood-dialog .flood-kicker')
   const box=e=>{const r=e.getBoundingClientRect();return [r.top,r.bottom,r.left,r.right]}
   return {scrollHeight:p.scrollHeight,height:p.clientHeight,scroll:p.scrollTop,focused:document.activeElement===p,head:box(h),recap:box(p),button:box(b),viewport:innerHeight,hit:b.contains(document.elementFromPoint((box(b)[2]+box(b)[3])/2,(box(b)[0]+box(b)[1])/2))}
  })
  assert(before.focused&&before.scroll===0&&before.scrollHeight>before.height&&before.hit)
  assert(before.head[0]>=0&&before.head[1]<=before.recap[0]&&before.recap[1]<=before.button[0]&&before.button[1]<=before.viewport)
  if(process.env.CROSS_CAPTURE)await page.screenshot({path:process.env.CROSS_CAPTURE.replace(/\.png$/,'-recap.png'),timeout:30000})
  await page.keyboard.press('PageDown')
  await page.waitForFunction(()=>document.querySelector('.flood-cross-recap-scroll').scrollTop>0)
  await page.keyboard.press('Tab');assert(await back.evaluate(e=>document.activeElement===e))
  await page.keyboard.press('Shift+Tab');assert(await recap.evaluate(e=>document.activeElement===e))
  const after=await page.evaluate(()=>{const b=document.querySelector('.flood-dialog .flood-choices button'),h=document.querySelector('.flood-dialog .flood-kicker'),box=e=>{const r=e.getBoundingClientRect();return [r.top,r.bottom,r.left,r.right]};return {head:box(h),button:box(b)}})
  assert.deepEqual(after,{head:before.head,button:before.button});assert.deepEqual(errors,[])
  console.log('PASS 200% recap pinned heading/Return, visible scroll bounds, PageDown and Tab/Shift+Tab focus',JSON.stringify(before))
 }else console.log('PASS actual rendered C09 empty carriage checkpoint and public G/Space start/brake, not full rendered route')
 await context.close()
}finally{await browser.close();await server.close()}
