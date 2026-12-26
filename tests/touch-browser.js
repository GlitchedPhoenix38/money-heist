// Exercise the real touch input module without loading the WebGL scene.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'

const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
await server.listen()
let browser
try{
 const origin='http://127.0.0.1:'+server.httpServer.address().port
 const args=['--mute-audio',...(process.env.PROFILE_SW==='1'?['--no-zygote']:[])]
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
 const page=await browser.newPage({viewport:{width:640,height:360},hasTouch:true,isMobile:true,deviceScaleFactor:1})
 page.setDefaultTimeout(15000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route(origin+'/__touch_test',route=>route.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width,initial-scale=1"><body class="play"><canvas style="position:fixed;inset:0;width:100%;height:100%"></canvas></body>'}))
 await page.goto(origin+'/__touch_test')
 await page.evaluate(async()=>{
   const {touchControls}=await import('/src/ui/touch.js')
   const canvas=document.querySelector('canvas')
   window.events=[]
   for(const type of ['mousedown','mouseup'])canvas.addEventListener(type,e=>events.push([type,e.button]))
   for(const type of ['keydown','keyup'])window.addEventListener(type,e=>events.push([type,e.code]))
   const {actionOwners}=await import('/src/input/actions.js')
   const record=(code,down)=>events.push(['fire','aim'].includes(code)?[code,down]:[down?'keydown':'keyup',code])
   const owners=actionOwners(code=>record(code,true),code=>record(code,false))
   window.aimMode=0;window.changeTouch=touchControls(canvas,(dx,dy)=>events.push(['look',dx,dy]),owners,undefined,{aimMode:()=>window.aimMode})
   window.movement=changeTouch.movement
   changeTouch('combat')
 })
 const read=()=>page.evaluate(()=>events.splice(0))
 const more=page.locator('[data-h08-more]')
 const expand=async()=>{if(await more.getAttribute('aria-expanded')!=='true')await more.tap()}
 const collapse=async()=>{if(await more.getAttribute('aria-expanded')==='true')await more.tap()}
 await page.locator('#touchPad').waitFor()
 await page.touchscreen.tap(320,110)
 assert.deepEqual(await read(),[],'a touch on the view must not emit combat mouse-button events')
 await page.mouse.click(320,110)
 assert.deepEqual(await read(),[['mousedown',0],['mouseup',0]],'actual mouse remains usable on a touch device')
 await page.getByRole('button',{name:'Pulse',exact:true}).tap()
 assert.deepEqual(await read(),[['fire',true],['fire',false]])
 await page.getByRole('button',{name:'Aim',exact:true}).tap()
 assert.deepEqual(await read(),[['aim',true],['aim',false]])
 const cdp=await page.context().newCDPSession(page)
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:320,y:110}]})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:345,y:113}]})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 assert.deepEqual(await read(),[['look',25,3]],'look drag works without firing')
 const pulse=await page.getByRole('button',{name:'Pulse',exact:true}).boundingBox()
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pulse.x+pulse.width/2,y:pulse.y+pulse.height/2}]})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
 assert.deepEqual(await read(),[['fire',true],['fire',false]],'pointer cancellation releases fire')
 await page.evaluate(()=>changeTouch('tour'))
 await expand()
 await page.getByRole('button',{name:'Book',exact:true}).tap()
 assert.deepEqual(await read(),[['keydown','KeyJ'],['keyup','KeyJ']])
 // Crew switching is contextual and does not rebuild the tour movement pad.
 assert.equal(await page.getByRole('button',{name:'Crew',exact:true}).count(),0)
 await page.evaluate(()=>changeTouch('tour',false,true))
 const crew=page.getByRole('button',{name:'Crew',exact:true})
 await crew.tap()
 assert.deepEqual(await read(),[['keydown','KeyX'],['keyup','KeyX']])
 await page.evaluate(()=>changeTouch('tour',false,false,true))
 assert(!(await crew.isVisible()))
 const role=page.getByRole('button',{name:'Role',exact:true})
 await role.tap()
 assert.deepEqual(await read(),[['keydown','KeyG'],['keyup','KeyG']])
 await page.evaluate(()=>changeTouch('tour',false,false,false,true))
 assert(!(await role.isVisible()))
 const hub=page.getByRole('button',{name:'Hub',exact:true})
 assert(await page.locator('.secondaryActions').isVisible(),'contextual actions occupy the expanded secondary sheet')
 await hub.tap();assert.deepEqual(await read(),[['keydown','KeyB'],['keyup','KeyB']])
 await page.evaluate(()=>changeTouch('tour',false,false,false,false));assert(!(await hub.isVisible()))
 // The mission radio remains available, but Vale must only appear for
 // the explicit Dawn escort objective (not Echo or later Dawn objectives).
 await page.evaluate(()=>changeTouch('mission',false))
 await expand()
 assert.equal(await page.getByRole('button',{name:'Vale',exact:true}).count(),0,'Unavailable escort action shown')
 await page.getByRole('button',{name:'Radio',exact:true}).tap()
 assert.deepEqual(await read(),[['keydown','KeyH'],['keyup','KeyH']])
 await page.evaluate(()=>changeTouch('mission',false,true))
 const missionCrew=page.getByRole('button',{name:'Crew',exact:true})
 await missionCrew.tap();assert.deepEqual(await read(),[['keydown','KeyX'],['keyup','KeyX']])
 await page.evaluate(()=>changeTouch('mission',true,false,false,false,true));assert(!(await missionCrew.isVisible()))
 const link=page.getByRole('button',{name:'Link',exact:true});await link.tap();assert.deepEqual(await read(),[['keydown','KeyT'],['keyup','KeyT']])
 await page.evaluate(()=>changeTouch('mission',true,false,false,false,false));assert(!(await link.isVisible()))
 const vale=page.getByRole('button',{name:'Vale',exact:true})
 await vale.tap()
 assert.deepEqual(await read(),[['keydown','KeyV'],['keyup','KeyV']])
 // A held movement pointer must survive the escort objective ending.
 const move=await page.locator('.virtualJoystick').boundingBox()
 const point={x:move.x+move.width/2,y:move.y+move.height/2,id:1}
 const lookPoint={x:320,y:110,id:2}
 const send=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points})
 await send('touchStart',[point,lookPoint])
 point.y-=move.height*.3
 await send('touchMove',[point,lookPoint])
 await page.evaluate(()=>changeTouch('mission',false))
 assert(!(await vale.isVisible()))
 const heldMove=await page.evaluate(()=>({...movement}))
 assert(Math.abs(heldMove.z)>.1)
 await page.evaluate(()=>changeTouch('mission-combat'))
 assert.equal(await more.getAttribute('aria-expanded'),'false','context transition closes secondary sheet')
 assert.deepEqual(await page.evaluate(()=>({...movement})),heldMove)
 await read()
 lookPoint.x+=15
 await send('touchMove',[point,lookPoint])
 await page.waitForFunction(()=>events.some(e=>e[0]==='look'&&Math.abs(e[1]-15)<.1))
 await read()
 await send('touchEnd',[])
 assert.deepEqual(await page.evaluate(()=>({...movement})),{x:0,z:0})
 await expand()
 await page.getByRole('button',{name:'Focus',exact:true}).tap()
 assert.deepEqual(await read(),[['keydown','KeyF'],['keyup','KeyF']])
 await page.getByRole('button',{name:'Radio',exact:true}).tap()
 assert.deepEqual(await read(),[['keydown','KeyH'],['keyup','KeyH']])
 await collapse()
 const aimBox=await page.getByRole('button',{name:'Aim',exact:true}).boundingBox()
 const fireBox=await page.getByRole('button',{name:'Pulse',exact:true}).boundingBox()
 const touches=[{x:aimBox.x+aimBox.width/2,y:aimBox.y+aimBox.height/2,id:1},{x:fireBox.x+fireBox.width/2,y:fireBox.y+fireBox.height/2,id:2}]
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:touches})
 assert.deepEqual((await read()).map(e=>JSON.stringify(e)).sort(),[['aim',true],['fire',true]].map(e=>JSON.stringify(e)).sort())
 // Changing mode while two contacts are held releases both exactly once.
 await page.evaluate(()=>changeTouch(''))
 assert.deepEqual((await read()).map(e=>JSON.stringify(e)).sort(),[['aim',false],['fire',false]].map(e=>JSON.stringify(e)).sort())
 await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
 assert.deepEqual(await read(),[])
 // Toggle is a completed tap, persists through release, leaves an independent
 // Pulse contact unaffected, and clears on interruption/mode change.
 await page.evaluate(()=>{window.aimMode=1;changeTouch('combat')})
 const aim=page.getByRole('button',{name:'Aim',exact:true})
 await aim.tap()
 assert.deepEqual(await read(),[['aim',true]])
 assert.equal(await aim.getAttribute('aria-pressed'),'true')
 await page.getByRole('button',{name:'Pulse',exact:true}).tap()
 assert.deepEqual(await read(),[['fire',true],['fire',false]])
 await aim.tap();assert.deepEqual(await read(),[['aim',false]])
 assert.equal(await aim.getAttribute('aria-pressed'),'false')
 const toggleBox=await aim.boundingBox()
 const togglePoint={x:toggleBox.x+toggleBox.width/2,y:toggleBox.y+toggleBox.height/2,id:1}
 await send('touchStart',[togglePoint]);assert.deepEqual(await read(),[])
 await send('touchCancel',[]);assert.deepEqual(await read(),[],'cancel cannot latch')
 await aim.tap();assert.deepEqual(await read(),[['aim',true]])
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
 assert.deepEqual(await read(),[['aim',false]])
 await aim.tap();assert.deepEqual(await read(),[['aim',true]])
 await page.evaluate(()=>changeTouch('mission'))
 assert.deepEqual(await read(),[['aim',false]])
 await page.setViewportSize({width:360,height:640})
 await page.evaluate(()=>changeTouch('mission',true))
 assert(await page.locator('#touchPad').isHidden())
 assert.deepEqual(errors,[])
 console.log('Touch look/mouse, cancellation, mission-specific controls, held movement, multitouch aim/pulse and orientation passed')
}finally{
 try{await browser?.close()}finally{await server.close()}
}
