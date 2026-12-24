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
   window.changeTouch=touchControls(canvas,(dx,dy)=>events.push(['look',dx,dy]),down=>events.push(['fire',down]),down=>events.push(['aim',down]))
   changeTouch('combat')
 })
 const read=()=>page.evaluate(()=>events.splice(0))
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
 await page.getByRole('button',{name:'Book',exact:true}).tap()
 assert.deepEqual(await read(),[['keydown','KeyJ'],['keyup','KeyJ']])
 assert.deepEqual(errors,[])
 console.log('Touch view tap/drag, physical mouse, Pulse, Aim, cancellation and Book passed')
}finally{
 try{await browser?.close()}finally{await server.close()}
}
