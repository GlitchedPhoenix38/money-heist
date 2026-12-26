// H06: actual Chromium WebGL root, camera and buffer, native entry/exit and
// host denial. Assertions use measured CSS pixels, not canvas buffer alone.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {createServer as httpServer} from 'node:http'
import {mkdir} from 'node:fs/promises'
const vite=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
await vite.listen()
const origin='http://127.0.0.1:'+vite.httpServer.address().port
const host=httpServer((req,res)=>{
 const allow=req.url==='/allow'
 res.setHeader('Content-Type','text/html')
 res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><style>body{margin:0;background:#222}iframe{display:block;border:0;width:568px;height:320px}</style><iframe '+(allow?'allow="fullscreen" allowfullscreen':'allow="fullscreen \'none\'"')+' src="'+origin+'/?test"></iframe>')
})
await new Promise(r=>host.listen(0,'127.0.0.1',r))
let browser
const errors=[],records=[]
try{
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 const options={viewport:{width:780,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true}
 const context=await browser.newContext(options)
 await context.addInitScript(()=>localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.5,adaptive:0,shadow:0,density:0,volume:0})))
 const page=await context.newPage();page.setDefaultTimeout(120000)
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>errors.push(r.url()))
 const capture=async name=>{
   if(!process.env.QA_CAPTURE_DIR)return
   await mkdir(process.env.QA_CAPTURE_DIR,{recursive:true})
   await page.screenshot({path:process.env.QA_CAPTURE_DIR+'/'+name+'.png'})
 }
 async function ready(frame){await frame.waitForFunction(()=>window.qa&&document.querySelector('#load').hidden)}
 async function check(frame,name,w,h,record=true){
   await frame.waitForFunction(([w,h])=>{
     if(!window.qa)return false
     const d=qa.v.viewportReport()
     return Math.abs(d.canvas.width-w)<=1&&Math.abs(d.canvas.height-h)<=1&&Math.abs(d.aspect-w/h)<=.005*w/h
   },[w,h])
   const d=await frame.evaluate(()=>qa.v.viewportReport())
   for(const key of ['left','top','width','height'])assert(Math.abs(d.canvas[key]-d.root[key])<=1,key+JSON.stringify(d))
   assert.equal(d.buffer[0],Math.floor(d.canvas.width*d.scale));assert.equal(d.buffer[1],Math.floor(d.canvas.height*d.scale))
   assert(Math.abs(d.aspect-d.canvas.width/d.canvas.height)<=.005*d.aspect)
   for(const [i,s] of d.samples.entries()){
     assert(s.world.every(Number.isFinite))
     assert(Math.abs(s.pixel[0]-(d.canvas.left+d.canvas.width*[.05,.5,.95][i]))<=2,JSON.stringify(s))
     assert(Math.abs(s.pixel[1]-(d.canvas.top+d.canvas.height*.5))<=2)
   }
   if(record){records.push({name,root:d.root,canvas:d.canvas,buffer:d.buffer,scale:d.scale,aspect:d.aspect,dpr:d.dpr});console.log('PASS',name,d.canvas.width,d.canvas.height,d.buffer)}
 }
 await page.goto(origin+'/?test');await ready(page)
 await check(page,'initial',780,390)
 await page.getByRole('button',{name:'Free exploration',exact:true}).tap()
 await page.locator('#touchPad').waitFor()
 await capture('landscape-780')
 // In software rendering, keep the real first frame and WebGL size/targets,
 // but optionally suppress repeated redraws while testing geometry and input.
 if(process.env.VIEWPORT_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 // Resize the actual camera and GL buffer (even in logic-only mode).
 for(const [w,h] of [[568,320],[667,375],[844,390],[932,430],[1024,768],[390,780],[780,390]]){
   await page.setViewportSize({width:w,height:h})
   await check(page,'mobile-'+w+'x'+h,w,h)
   assert.equal(await page.locator('#rotationNotice').isVisible(),h>w)
 }
 await page.getByRole('button',{name:'Pause',exact:true}).tap()
 await page.getByRole('button',{name:'Resume',exact:true}).waitFor()
 await capture('pause-780')
 // Native fullscreen from pause is an explicit gesture on the true game root.
 await page.locator('#screenAction').tap()
 await page.waitForFunction(()=>document.fullscreenElement?.id==='gameRoot')
 await page.waitForFunction(()=>document.querySelector('#screenAction').dataset.state==='exit')
 const full=await page.evaluate(()=>[innerWidth,innerHeight])
 await check(page,'fullscreen',...full)
 await capture('fullscreen')
 await page.evaluate(()=>document.exitFullscreen())
 await page.waitForFunction(()=>document.querySelector('#screenAction').dataset.state==='enter')
 await check(page,'after-native-exit',780,390)
 await page.getByRole('button',{name:'Main menu',exact:true}).tap()
 await page.getByRole('button',{name:'Settings',exact:true}).tap()
 await page.getByLabel('Fullscreen',{exact:true}).tap()
 await page.waitForFunction(()=>document.fullscreenElement?.id==='gameRoot')
 await page.waitForFunction(()=>document.querySelector('[data-setting=full]').checked)
 await page.evaluate(()=>document.exitFullscreen())
 await page.waitForFunction(()=>!document.querySelector('[data-setting=full]').checked)
 console.log('PASS real WebGL viewport sweep, rotation, fullscreen root, native exit and settings synchronization')
 await page.goto('http://127.0.0.1:'+host.address().port+'/deny')
 const frame=page.frames().find(f=>f.url().startsWith(origin))
 // Frame may not have navigated yet.
 const child=frame??await new Promise(resolve=>page.on('framenavigated',f=>{if(f.url().startsWith(origin))resolve(f)}))
 await ready(child)
 if(process.env.VIEWPORT_LOGIC_ONLY==='1')await child.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 await check(child,'denied-embed',568,320)
 await child.locator('#screenAction').waitFor()
 assert.equal(await child.locator('#screenAction').innerText(),'Fit to window')
 await child.locator('#screenAction').tap()
 assert.equal(await child.evaluate(()=>document.fullscreenElement),null)
 await page.locator('iframe').evaluate(el=>{el.style.width='740px';el.style.height='360px'})
 await check(child,'denied-embed-expanded',740,360)
 await capture('denied-embed')
 await child.getByRole('button',{name:'Free exploration',exact:true}).tap()
 await child.locator('#hud').waitFor()
 await check(child,'denied-embed-play',740,360)
 assert.deepEqual(errors,[])
 console.log('PASS denied cross-origin iframe fits, grows and remains playable',JSON.stringify(records))
 await context.close()
}finally{await browser?.close();await vite.close();host.close()}
