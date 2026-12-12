import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {server} from './static.js'
const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage({viewport:{width:1280,height:720}})
const errors=[],report={chrome:browser.version(),errors}
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
page.on('requestfailed',r=>errors.push(r.url().slice(0,100)))
page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:')&&!r.url().startsWith('data:'))errors.push(r.url().slice(0,100))})
try{
 const t=Date.now()
 await page.goto('http://127.0.0.1:'+server.address().port+'/')
 const f=page.frames()[1]
 const click=name=>f.getByRole('button',{name,exact:true}).click({timeout:20000})
 const wait=ms=>page.waitForTimeout(ms)
 const key=k=>page.keyboard.press(k)
 await f.getByRole('button',{name:'Free exploration',exact:true}).waitFor()
 report.readyMs=Date.now()-t
 assert(await f.evaluate(()=>!window.qa))
 report.gpu=await f.evaluate(()=>{
    const gl=document.querySelector('canvas').getContext('webgl2')
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'Unavailable'
 })
 await click('Training facility')
 await f.locator('select').last().selectOption('7')
 const start=Date.now()
 await click('Start training')
 await f.waitForFunction(()=>document.querySelector('canvas').dataset.units==='7'&&document.querySelectorAll('.tag:not([hidden])').length>=3)
 report.trainingReadyMs=Date.now()-start
 await wait(580)
 await key('2')
 await page.mouse.down({button:'right'})
 await wait(460)
 await page.mouse.down()
 await page.keyboard.down('a')
 const capture=f.evaluate(()=>new Promise(resolve=>{
   const data=[],canvas=document.querySelector('canvas'),begin=performance.now()
   function take(){
     const {draws,geo,textures,units,balls}=canvas.dataset
     data.push([performance.now(),+draws,+units,+balls])
     if(performance.now()-begin<5600)return requestAnimationFrame(take)
     const sorted=a=>a.sort((a,b)=>a-b)
     const dt=sorted(data.slice(1).map((a,i)=>a[0]-data[i][0]))
     const draw=sorted(data.map(a=>a[1]))
     const range=i=>[Math.min(...data.map(a=>a[i])),Math.max(...data.map(a=>a[i]))]
     const pct=(a,f)=>+a[Math.floor(a.length*f)].toFixed(2)
     resolve({width:canvas.width,height:canvas.height,units:range(2),liveOrbs:range(3),
       hitches:data.slice(1).flatMap((a,i)=>a[0]-data[i][0]>40?[{atMs:Math.round(a[0]-begin),durationMs:Math.round(a[0]-data[i][0]),units:a[2],orbs:a[3]}]:[]),
       samples:dt.length,elapsedMs:Math.round(data.at(-1)[0]-data[0][0]),
       medianMs:pct(dt,.5),p95Ms:pct(dt,.95),p99Ms:pct(dt,.99),maxMs:pct(dt,.99999),
       drawCalls:{min:draw[0],median:pct(draw,.5),max:draw.at(-1)},geometries:+geo,textures:+textures,
       usedJSHeapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null})
   }
   requestAnimationFrame(take)
 }))
 await wait(870);await page.keyboard.up('a');await page.keyboard.down('d')
 await wait(1640);await page.keyboard.up('d');await page.keyboard.down('a')
 await wait(850);await page.keyboard.up('a')
 await wait(490);await key('r')
 report.combat=await capture
 assert(report.combat.liveOrbs[1]>0&&report.combat.drawCalls.median>0)
 await page.screenshot({path:'docs/stage3/production.jpg',quality:95})
 await page.mouse.up();await page.mouse.up({button:'right'})
 await key('Escape');await click('Restart')
 await wait(680);await key('Escape');await click('Main menu')
 // Full public completion, standard controls only, no test hook or camera positioning.
 await click('Training facility')
 await f.locator('select').first().selectOption('0')
 await f.locator('select').last().selectOption('1')
 await click('Start training')
 await wait(520)
 await page.mouse.down({button:'right'});await wait(360)
 await page.mouse.down();await wait(60);await page.mouse.up()
 await page.mouse.up({button:'right'})
 await f.getByText('TRAINING COMPLETE',{exact:true}).waitFor({timeout:6000})
 await page.screenshot({path:'docs/stage3/public-clear.jpg',quality:94})
 await click('Main menu')
 assert.deepEqual(errors,[])
 report.publicClear=true
 await writeFile('docs/stage3/production.json',JSON.stringify(report,null,2))
}finally{console.log(report);await browser.close();server.close()}
