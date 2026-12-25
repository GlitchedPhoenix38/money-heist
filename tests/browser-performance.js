// Sustained real WebGL render, not a synthetic logic-only FPS measurement.
// CHROME_PATH can select software Chromium; results are environment-specific.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {writeFile} from 'node:fs/promises'
if(process.argv[2]==='route'){
 const {performanceRoute}=await import('./performance-route.js')
 await performanceRoute()
}else{
const mode=process.argv[2]||'desktop',mobile=mode==='mobile'
const duration=Number(process.env.PERF_SECONDS||75)*1000
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page
const errors=[]
try{
 await server.listen()
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 page=await browser.newPage({viewport:mobile?{width:780,height:390}:{width:960,height:540},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?3:1})
 page.setDefaultTimeout(180000);page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(({mobile,baseline,quality})=>{
   if(!mobile||baseline)localStorage.setItem('meridian-settings',JSON.stringify({quality:quality??(mobile?1:2),scale:quality===0?.65:mobile?.85:1,shadow:quality??(mobile?1:2),density:quality===0?0:mobile?1:2,volume:.56}))
   window.taskEntries=[]
   try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.taskEntries.push(e.duration)}).observe({type:'longtask',buffered:true})}catch{}
 },{mobile,baseline:process.env.PERF_BASELINE==='1',quality:process.env.PERF_QUALITY===undefined?null:Number(process.env.PERF_QUALITY)})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await page.waitForFunction(()=>window.qa&&document.querySelector('#load').hidden,null,{timeout:180000,polling:500})
 console.log('Loaded actual WebGL game')
 await page.getByRole('button',{name:'Play story',exact:true}).click()
 await page.waitForFunction(()=>qa.tutorial.active,null,{timeout:180000,polling:500})
 console.log('Tutorial entered; recording real frames for '+duration+'ms')
 const stats=await page.evaluate(async duration=>{
   const renderer=qa.v.renderer, samples=[],longsAt=window.taskEntries.length
   let start=performance.now(),last=start,maxDraw=0,maxTriangles=0,frames=0,firstMemory=null,lastMemory=null
   const pct=(arr,p)=>arr[Math.min(arr.length-1,Math.floor(arr.length*p))]||0
   await new Promise(resolve=>{
    function tick(now){
      const delta=now-last;last=now
      if(frames++>3)samples.push(delta)
      maxDraw=Math.max(maxDraw,renderer.info.render.calls);maxTriangles=Math.max(maxTriangles,renderer.info.render.triangles)
      const memory=performance.memory?.usedJSHeapSize??null
      if(firstMemory===null)firstMemory=memory;lastMemory=memory
      if(now-start>=duration)resolve();else requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
   })
   samples.sort((a,b)=>a-b)
   const longTasks=window.taskEntries.slice(longsAt)
   return {durationMs:Math.round(last-start),samples:samples.length,p50Ms:pct(samples,.5),p95Ms:pct(samples,.95),p99Ms:pct(samples,.99),maxMs:pct(samples,1),over1000:samples.filter(x=>x>=1000).length,longTasks:longTasks.length,longestTask:Math.max(0,...longTasks),maxDraw,maxTriangles,firstMemory,lastMemory,settings:{quality:qa.cfg.quality,scale:qa.cfg.scale,shadow:qa.cfg.shadow,density:qa.cfg.density},width:renderer.domElement.width,height:renderer.domElement.height,gpu:qa.v.gpu,renderScale:qa.v.renderScale??null,contextLost:renderer.getContext().isContextLost(),tutorial:qa.tutorial.active}
 },duration)
 assert(stats.samples>0&&stats.maxDraw>0&&stats.maxTriangles>0&&!stats.contextLost&&stats.tutorial)
 if(mobile&&!process.env.PERF_BASELINE){
   await page.setViewportSize({width:390,height:780})
   await page.waitForFunction(()=>!document.querySelector('#rotationNotice').hidden,null,{timeout:120000,polling:500})
   const pos=await page.evaluate(()=>qa.hero.p.toArray())
   await page.waitForTimeout(1000)
   assert.deepEqual(await page.evaluate(()=>qa.hero.p.toArray()),pos)
   await page.setViewportSize({width:780,height:390})
   await page.waitForFunction(()=>document.querySelector('#rotationNotice').hidden&&!document.querySelector('#touchPad').hidden,null,{timeout:120000,polling:500})
   stats.rotation='portrait paused and landscape restored controls'
 }
 assert.deepEqual(errors,[])
 console.log(JSON.stringify({mode,...stats},null,2))
 if(process.env.PERF_OUT)await writeFile(process.env.PERF_OUT,JSON.stringify({mode,...stats},null,2))
}finally{await browser?.close();await server.close()}
}
