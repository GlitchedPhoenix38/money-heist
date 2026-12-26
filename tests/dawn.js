import {chromium} from 'playwright-core'
import {server} from './static.js'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage({viewport:{width:1280,height:720}})
const errors=[],report={chrome:browser.version(),errors,route:[]}
page.on('pageerror',e=>{console.log(e);errors.push(e.message)})
page.on('console',m=>{if(m.type()==='error'){console.log(m.text());errors.push(m.text())}})
page.on('requestfailed',r=>errors.push(r.url().slice(0,120)))
page.on('request',r=>{if(!/^(http:\/\/127\.0\.0\.1:|data:|blob:)/.test(r.url()))errors.push(r.url().slice(0,120))})
const t=Date.now(),quick=process.argv.includes('--quick')
const wait=n=>page.waitForTimeout(n),press=k=>page.keyboard.press(k)
let f
const click=name=>f.getByRole('button',{name,exact:true}).click({timeout:15000})
const snap=async name=>{
 console.log(name,await f.locator('#goal').textContent())
 await page.screenshot({path:'docs/stage4/'+name+'.jpg',quality:94})
}
const see=(s,n=12000)=>f.locator(s).waitFor({timeout:n})
async function walk(k,selector){
 await page.keyboard.down(k)
 try{await see(selector)}finally{await page.keyboard.up(k)}
 await wait(230)
}
async function interact(s){
 await walk('w','#prompt:has-text("'+s+'")')
 report.route.push(await f.locator('#prompt').innerText())
 console.log(report.route.at(-1))
 await press('e');await wait(170)
}
async function movie(id,ms){
 await see('#film[data-film="'+id+'"]')
 await wait(ms);await snap(id)
 if(id==='briefing'){await wait(quick?400:4380);await snap('crew')}
 if(quick)await press('Space')
}
try{
 await page.goto('http://127.0.0.1:'+server.address().port+'/')
 f=page.frames()[1]
 await see('button:has-text("Play mission")',30000)
 report.loadMs=Date.now()-t
 assert(await f.evaluate(()=>!window.qa))
 await wait(480);await snap('menu')
 await click('Mission selection');await click('Cancel')
 await click('Play mission')
 await f.locator('select').selectOption('2')
 await f.locator('select').selectOption('1')
 await wait(420);await snap('selection')
 await f.evaluate(()=>{
   const c=document.querySelector('canvas'),film=document.querySelector('#film'),panel=document.querySelector('#challenge')
   const gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
   const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'Unknown'
   const all={},hitches=[],start=performance.now()
   let last=start
   function record(){
     const now=performance.now(),d=c.dataset
     const part=!film.hidden?film.dataset.film:!panel.hidden?'puzzles':+d.units?'action':'travel'
     if(now-last>80)hitches.push({atMs:Math.round(now-start),part,gapMs:Math.round(now-last),goal:document.querySelector('#goal').textContent})
     ;(all[part]??=[]).push([now-last,+d.draws,+d.units,+d.cast,+d.visible,+d.geo,+d.textures,+d.balls])
     last=now;requestAnimationFrame(record)
   }
   requestAnimationFrame(record)
   window.measure=()=>{
     const pct=(a,q)=>+a[Math.floor(q*(a.length-1))].toFixed(2)
     const out={gpu,hitches,durationMs:Math.round(performance.now()-start),width:c.width,height:c.height,
       heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(2):null}
     for(const [name,rows] of Object.entries(all)){
       const series=i=>rows.map(row=>row[i]).sort((a,b)=>a-b)
       const range=i=>[series(i)[0],series(i).at(-1)]
       const dt=series(0),draw=series(1)
       out[name]={samples:rows.length,medianMs:pct(dt,.5),p95Ms:pct(dt,.95),p99Ms:pct(dt,.99),maxMs:pct(dt,1),
         drawCalls:[draw[0],pct(draw,.5),draw.at(-1)],drones:range(2),cast:range(3),visible:range(4),geometries:range(5),textures:range(6),orbs:range(7)}
     }
     return out
   }
 })
 await click('Start mission')
 await movie('briefing',1200)
 await movie('arrival',quick?460:1950)
 await see('body.play:not(.rolling) #hud')
 await wait(1050);await snap('markers')
 await interact('Speak with Vale')
 await wait(990);await snap('production')
 await interact('Play Prism');await snap('puzzle')
 const seq=()=>f.locator('#challenge .sequence span').allTextContents()
 const tiles=()=>f.locator('#challenge .tiles button').allTextContents()
 const order=await tiles()
 await press(String((order.indexOf((await seq())[0])+1)%4+1))
 await see('#challenge .wrong');await press('r')
 for(const x of await seq()){await press(String(1+order.indexOf(x)));await wait(140)}
 await interact('Tune the rings')
 await wait(300);await snap('energy')
 const rings=await tiles()
 for(const [i,s] of rings.entries())for(let j='↑→↓←'.indexOf(s);j<4;j++){
   await press(String(i+1));await wait(130)
 }
 await walk('w','#prompt:has-text("sky notes")')
 await snap('collectibles')
 report.route.push(await f.locator('#prompt').innerText())
 await press('e');await wait(740)
 await walk('d','#prompt:has-text("lost letter")')
 report.route.push(await f.locator('#prompt').innerText())
 await press('e');await wait(250)
 await page.keyboard.down('a');await wait(196);await page.keyboard.up('a');await wait(300)
 await interact('solar ingots');await interact('evening star');await interact('astrolabe')
 await interact('Lift the dawn core')
 await movie('complication',quick?470:1700)
 await see('#combat');await wait(3150)
 await press('2');await page.keyboard.down('f');await wait(530)
 await page.mouse.down();await wait(380);await snap('action')
 await see('#goal:has-text("Extract")',9200)
 await page.mouse.up();await page.keyboard.up('f')
 await wait(850);await snap('extraction')
 await walk('w','#film[data-film="finale"]')
 await movie('finale',1250)
 if(!quick){await wait(4000);await snap('sunrise')}
 await see('h1:has-text("MISSION COMPLETED")',13000)
 report.measurements=await f.evaluate(()=>window.measure())
 await f.locator('nav summary').click()
 report.results=await f.locator('nav').innerText()
 await snap('complete')
 assert.match(report.results,/6400/);assert.match(report.results,/12 \/ 12/);assert.match(report.results,/2 \/ 2/)
 await click('Replay mission');await see('#film')
 await press('Escape');await click('Main menu')
 await page.reload();f=page.frames()[1]
 await click('Mission selection')
 report.persisted=await f.locator('nav small').textContent()
 assert.match(report.persisted,/Completed.*Best [1-9]/)
 assert.deepEqual(errors,[])
 await writeFile('docs/stage4/production.json',JSON.stringify(report,null,2))
}finally{
 await page.screenshot({path:'.cache/last.jpg'}).catch(()=>{})
 console.log(report,await f?.locator('body').innerText({timeout:2000}).catch(()=>null))
 await browser.close();server.close()
}
