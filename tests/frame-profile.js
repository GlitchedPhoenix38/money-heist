// Development-only frame diagnostics. Run npm run dev first.
// Optional CHROME_PATH and PROFILE_SW=1 select a local software-rendered browser.
// PROFILE_WIDTH / PROFILE_HEIGHT and PROFILE_MS control the sample workload.
// PROFILE_HEADED=1 opens installed Chrome visibly for hardware measurements.
// Timed calls measure wall time (including driver waits); physics is a subset of player.
// Short or heavily stalled samples are diagnostic only, not reliable FPS benchmarks.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const width=Number(process.env.PROFILE_WIDTH||1280)
const height=Number(process.env.PROFILE_HEIGHT||720)
const duration=Number(process.env.PROFILE_MS||5000)
const args=process.env.PROFILE_SW==='1'?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote']:[]
const headless=process.env.PROFILE_HEADED!=='1'
const launch=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args,headless}:{channel:'chrome',args,headless}
const browser=await chromium.launch(launch)
const page=await browser.newPage({viewport:{width,height}})
page.setDefaultTimeout(60000)
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
const click=name=>page.getByRole('button',{name,exact:true}).click()
const until=fn=>page.waitForFunction(fn)
const report={chrome:browser.version(),viewport:{width,height},durationMs:duration,errors,scenes:{}}
async function sample(name){
 report.scenes[name]=await page.evaluate(duration=>new Promise(resolve=>{
   const {v,phys,hero,cast}=qa,renderer=v.renderer
   const rows=[],restores=[]
   let frame={render:0,player:0,physics:0,crowd:0},last=performance.now()
   function wrap(owner,key,field){
     const original=owner[key]
     owner[key]=function(...args){
       const start=performance.now()
       try{return original.apply(this,args)}finally{frame[field]+=performance.now()-start}
     }
     restores.push(()=>{owner[key]=original})
   }
   wrap(v,'render','render');wrap(hero,'update','player');wrap(phys,'move','physics');wrap(cast,'update','crowd')
   const start=last,initialPrograms=renderer.info.programs.length
   let previousPrograms=initialPrograms
   const percentile=(a,p)=>a[Math.floor((a.length-1)*p)]??0
   const summary=key=>{
     const a=rows.map(r=>r[key]).sort((a,b)=>a-b)
     return {median:+percentile(a,.5).toFixed(2),p95:+percentile(a,.95).toFixed(2),max:+(a.at(-1)||0).toFixed(2)}
   }
   function collect(){
     const now=performance.now(),programs=renderer.info.programs.length
     rows.push({...frame,gap:now-last,draws:renderer.info.render.calls,programs:programs-previousPrograms})
     last=now;previousPrograms=programs;frame={render:0,player:0,physics:0,crowd:0}
     if(now-start<duration){requestAnimationFrame(collect);return}
     restores.reverse().forEach(fn=>fn())
     const hitches=rows.map((r,i)=>({...r,frame:i})).filter(r=>r.gap>80).sort((a,b)=>b.gap-a.gap)
     resolve({samples:rows.length,elapsedMs:Math.round(now-start),resolution:[renderer.domElement.width,renderer.domElement.height],
       quality:qa.cfg.quality,gapMs:summary('gap'),renderCpuMs:summary('render'),playerCpuMs:summary('player'),
       physicsCpuMs:summary('physics'),crowdCpuMs:summary('crowd'),drawCalls:summary('draws'),
       shaderPrograms:[initialPrograms,previousPrograms],hitches:hitches.length,
       worstHitches:hitches.slice(0,5).map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,+v.toFixed(2)])))})
   }
   requestAnimationFrame(collect)
 }),duration)
 console.log(name,JSON.stringify(report.scenes[name]))
}
try{
 await page.goto('http://127.0.0.1:5197/?test')
 await until(()=>window.qa&&document.querySelector('#load').hidden)
 report.gpu=await page.evaluate(()=>qa.v.gpu)
 console.log('GPU:',report.gpu)
 await sample('menu')
 await click('Free exploration');await until(()=>qa.state==='Game')
 await sample('explorationEntry')
 await sample('explorationSteady')
 await page.keyboard.press('Escape');await click('Main menu')
 await click('Training facility');await click('Start training');await until(()=>qa.sim.active&&qa.state==='Game')
 await sample('trainingEntry')
 await sample('trainingSteady')
 assert.deepEqual(errors,[])
}finally{
 console.log(JSON.stringify(report,null,2))
 await browser.close()
}
