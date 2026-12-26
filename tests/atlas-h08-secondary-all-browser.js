import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser
try{
 await server.listen()
 const origin='http://127.0.0.1:'+server.httpServer.address().port
 browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),args:['--no-zygote','--mute-audio']})
 for(const [scale,left] of [[100,0],[200,0],[100,1],[200,1]]){
  const page=await browser.newPage({viewport:{width:568,height:320},hasTouch:true,isMobile:true,deviceScaleFactor:2})
  await page.route(origin+'/__h08_secondary',r=>r.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/src/ui/style.css"><body class="play"><div id="gameRoot"><canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas></div></body>'}))
  await page.goto(origin+'/__h08_secondary')
  await page.evaluate(async({scale,left})=>{
   const {touchControls}=await import('/src/ui/touch.js'),{actionOwners}=await import('/src/input/actions.js')
   const root=document.querySelector('#gameRoot')
   root.dataset.leftHanded=String(!!left);root.dataset.textScale=String(scale);root.style.setProperty('--ui-text-scale',String(scale/100))
   for(const [side,n] of [['top',6],['bottom',12],['left',24],['right',16]])root.style.setProperty('--safe-'+side,n+'px')
   window.edges=[]
   const change=touchControls(document.querySelector('canvas'),()=>{},actionOwners(code=>edges.push([code,true]),code=>edges.push([code,false])),undefined,{enabled:()=>true,aimMode:()=>0})
   change('mission-combat')
  },{scale,left})
  await page.locator('[data-h08-more]').tap()
  const report=await page.locator('.secondaryActions').evaluate(el=>({
   client:el.clientHeight,scroll:el.scrollHeight,rect:{x:el.getBoundingClientRect().x,y:el.getBoundingClientRect().y},
   controls:[...el.querySelectorAll('button:not([hidden])')].map(e=>{const r=e.getBoundingClientRect();return {label:e.textContent,w:r.width,h:r.height,inside:r.left>=32&&r.top>=14&&r.right<=544+1&&r.bottom<=300+1,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}})
  }))
  console.log(scale,left,JSON.stringify(report))
  assert(report.scroll<=report.client+1&&report.controls.every(c=>c.w>=47.9&&c.h>=47.9&&c.inside&&c.hit),'not all 5 secondaries simultaneously reachable without scrolling')
  // No Playwright scrollIntoView: tap every real control by its current center.
  for(const button of await page.locator('.secondaryActions button:not([hidden])').all()){
   const r=await button.boundingBox();await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)
  }
  assert.equal(await page.evaluate(()=>edges.length),10)
  await page.close()
 }
}finally{await browser?.close();await server.close()}
