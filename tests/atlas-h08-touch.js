// H08 actual browser fixture of the production touch module. Optional
// fixture-only geometry allows runtime ownership to be checked before the
// separately assigned CSS patch is integrated; it is NOT layout acceptance.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
await server.listen()
let browser
try{
 const origin='http://127.0.0.1:'+server.httpServer.address().port
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-zygote','--mute-audio']}:{channel:'chrome'})
 const page=await browser.newPage({viewport:{width:568,height:320},hasTouch:true,isMobile:true,deviceScaleFactor:1})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.route(origin+'/__atlas_h08',route=>route.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width,initial-scale=1"><body class="play"><div id="gameRoot" style="position:fixed;inset:0;container-type:size"><canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas></div></body>'}))
 await page.goto(origin+'/__atlas_h08')
 await page.evaluate(async()=>{
   const {touchControls}=await import('/src/ui/touch.js')
   const {actionOwners}=await import('/src/input/actions.js')
   window.edges=[];window.aimMode=0;window.enabled=true
   const owners=actionOwners(code=>edges.push([code,true]),(code,cancelled)=>edges.push([code,false,cancelled]))
   window.change=touchControls(document.querySelector('canvas'),(dx,dy)=>edges.push(['look',dx,dy]),owners,undefined,{enabled:()=>enabled,aimMode:()=>aimMode})
   window.change('mission-combat')
 })
 if(process.env.ATLAS_H08_RUNTIME_ONLY==='1'){
   await page.addStyleTag({content:'#touchPad .actionGroups{display:flex;flex-direction:column-reverse;align-items:end;gap:8px}#touchPad .primaryActions,#touchPad .secondaryActions{display:grid;grid-template-columns:repeat(3,48px);gap:8px}#touchPad .secondaryActions[hidden]{display:none}#touchPad button{min-height:48px;padding:0}#touchPad .actionGroups button{min-width:48px}'})
 }
 const read=()=>page.evaluate(()=>edges.splice(0)),more=page.locator('[data-h08-more]')
 const secondary=page.locator('.secondaryActions'),aim=page.getByRole('button',{name:'Aim',exact:true}),focus=page.getByRole('button',{name:'Focus',exact:true})
 const cdp=await page.context().newCDPSession(page)
 const center=async(b,id)=>{const rect=await b.boundingBox();assert(rect);return {x:rect.x+rect.width/2,y:rect.y+rect.height/2,id,radiusX:3,radiusY:3,force:1}}
 const send=(type,points=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points})
 assert(await secondary.isHidden());assert.equal(await more.getAttribute('aria-expanded'),'false')
 const before=await aim.boundingBox()
 await more.tap();assert(await secondary.isVisible());assert.equal(await more.getAttribute('aria-expanded'),'true')
 assert.deepEqual(await aim.boundingBox(),before,'primary position must not reflow when sheet opens')
 const a=await center(aim,1), f=await center(focus,2), m=await center(more,3)
 await send('touchStart',[a,f])
 assert.deepEqual((await read()).map(JSON.stringify).sort(),[['aim',true],['KeyF',true]].map(JSON.stringify).sort())
 await page.mouse.click(m.x,m.y)
 assert(await secondary.isHidden());assert.deepEqual(await read(),[['KeyF',false,true]],'closing sheet cancels only secondary contact, not held aim')
 await send('touchEnd');assert.deepEqual(await read(),[['aim',false,false]])
 await more.focus();await page.keyboard.press('Enter');assert(await secondary.isVisible())
 await focus.focus();await page.keyboard.press('Escape');assert(await secondary.isHidden())
 assert(await more.evaluate(el=>document.activeElement===el),'closing via keyboard restores focus to More')
 await more.tap();await page.evaluate(()=>change('mission'));assert(await secondary.isHidden())
 await page.evaluate(()=>change('tour'));assert(await secondary.isHidden())
 await more.tap();await page.evaluate(()=>window.dispatchEvent(new Event('blur')));assert(await secondary.isHidden())
 await more.tap();await page.evaluate(()=>{enabled=false;change('tour')});assert(await page.locator('#touchPad').isHidden())
 await page.evaluate(()=>{enabled=true;change('tour')});assert(await secondary.isHidden())
 assert.deepEqual(await read(),[]);assert.deepEqual(errors,[])
 console.log('PASS H08 secondary sheet explicit expansion, stable primary, multi-contact owner cancellation, keyboard focus, mode/blur/profile interruption'+(process.env.ATLAS_H08_RUNTIME_ONLY==='1'?' (fixture-only geometry)':''))
}finally{await browser?.close();await server.close()}
