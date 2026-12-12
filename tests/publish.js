import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const server=createServer(async(req,res)=>{
 try{
  if(req.url==='/'){
    res.setHeader('Content-Type','text/html')
    res.end('<link rel="icon" href="data:,"><style>*{margin:0;border:0}</style><iframe width="1280" height="720" allowfullscreen src="./games/meridian/?benchmark"></iframe>');return
  }
  const file=req.url.split('?')[0].replace(/^\/games\/meridian\//,'')||'index.html'
  if(!/^[a-zA-Z0-9._/-]+$/.test(file)||file.includes('..'))throw Error()
  const data=await readFile('dist/'+file)
  res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',css:'text/css',glb:'model/gltf-binary'})[file.split('.').pop()]||'application/octet-stream')
  res.end(data)
 }catch{console.log("missing",req.url);res.writeHead(404);res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage({viewport:{width:1280,height:720}})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:')&&!r.url().startsWith('data:'))errors.push(r.url().slice(0,80))})
async function moving(frame,page,duration){
 await page.keyboard.down('w')
 try{
  return await frame.evaluate(ms=>new Promise(resolve=>{
    const stamps=[],visible=[],canvas=document.querySelector('canvas')
    const startZ=Number(canvas.dataset.z)
    function step(){
     const now=performance.now()
     stamps.push(now);visible.push(+canvas.dataset.visible)
     if(now-stamps[0]<ms)return requestAnimationFrame(step)
     const delta=stamps.slice(1).map((t,i)=>t-stamps[i]).sort((a,b)=>a-b)
     const quantile=q=>+delta[Math.floor(delta.length*q)].toFixed(2)
     resolve({width:canvas.width,height:canvas.height,startZ,endZ:Number(canvas.dataset.z),
       npcCount:Number(canvas.dataset.cast),visible:[Math.min(...visible),Math.max(...visible)],
       samples:delta.length,elapsedMs:Math.round(now-stamps[0]),callbacksPerSecond:+(1000*delta.length/(now-stamps[0])).toFixed(1),
       medianMs:quantile(.5),p95Ms:quantile(.95),p99Ms:quantile(.99),maxMs:quantile(.999999),
       heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null})
    }
    requestAnimationFrame(step)
  }),duration)
 }finally{await page.keyboard.up('w')}
}
const report={chrome:browser.version(),errors}
try{
 const t=Date.now()
 await page.goto('http://127.0.0.1:'+server.address().port+'/')
 const frame=page.frames()[1]
 await frame.getByRole('button',{name:'Play'}).waitFor()
 report.readyMs=Date.now()-t
 await frame.getByRole('button',{name:'Play'}).click()
 await frame.locator('#hud').waitFor()
 await page.waitForTimeout(800)
 async function sample(){
  return frame.evaluate(()=>new Promise(resolve=>{
    const stamps=[]
    function step(now){
     stamps.push(now)
     if(now-stamps[0]<5000)return requestAnimationFrame(step)
     const delta=stamps.slice(1).map((t,i)=>t-stamps[i]).sort((a,b)=>a-b)
     resolve({width:document.querySelector('canvas').width,height:document.querySelector('canvas').height,frames:delta.length,fps:Math.round(delta.length*10000/(now-stamps[0]))/10,p95_ms:Math.round(delta[Math.floor(delta.length*.95)]*10)/10})
    }
    requestAnimationFrame(step)
  }))
 }
 report.square=await sample()
 await page.keyboard.down('Alt')
 report.walkSquare=await moving(frame,page,3500)
 await page.keyboard.up('Alt')
 assert(report.walkSquare.startZ-report.walkSquare.endZ>4)
 assert(report.walkSquare.visible[1]>0)
 await page.keyboard.down('a');await page.waitForTimeout(560);await page.keyboard.up('a')
 await page.keyboard.down('d');await page.waitForTimeout(560);await page.keyboard.up('d')
 await page.keyboard.down('w')
 await frame.locator('#prompt').waitFor({timeout:7000})
 await page.keyboard.up('w')
 await page.keyboard.press('e');await page.waitForTimeout(950)
 await page.keyboard.down('w')
 await frame.getByText('Grand Atrium',{exact:true}).waitFor({timeout:5000})
 await page.keyboard.up('w')
 await page.keyboard.down('Alt')
 report.walkAtrium=await moving(frame,page,5300)
 await page.keyboard.up('Alt')
 assert(report.walkAtrium.startZ-report.walkAtrium.endZ>6)
 assert(report.walkAtrium.visible[1]>0)
 report.atrium=await sample()
 await page.screenshot({path:'docs/production.jpg',quality:93})
 await page.keyboard.press('Escape')
 await frame.getByRole('button',{name:'Resume'}).waitFor()
 await page.setViewportSize({width:960,height:540})
 await frame.getByRole('button',{name:'Restart'}).click()
 await frame.getByText('Meridian Square',{exact:true}).waitFor()
 assert.equal(errors.length,0)
 await writeFile('docs/benchmark.json',JSON.stringify(report,null,2))
}finally{console.log(report);await browser.close();server.close()}