// Real DOM/Canvas2D presentation fixture, independent of WebGL and hardware.
// Use CHROME_PATH for a supported headless Chromium executable.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {mkdir} from 'node:fs/promises'
const server=await createServer({server:{host:'127.0.0.1',port:0},plugins:[{
 name:'pixelfx-presentation-fixture',configureServer(s){s.middlewares.use('/__pixelfx',(_req,res)=>{
   res.setHeader('Content-Type','text/html');res.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><body class="play"><main hidden><div id="logo"></div><h1></h1><nav></nav><footer></footer></main><div id="hud"><aside id="operation"><div id="notice">✓ &nbsp; Archive restored &nbsp; +250 PTS</div></aside></div></body>')
 })}}]})
let browser
try{
 await server.listen()
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-zygote']}:{channel:'chrome'})
 const shots='/tmp/heist52-visuals';await mkdir(shots,{recursive:true})
 for(const [name,width,height] of [['desktop',1280,720],['landscape',844,390],['portrait',390,844]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'})
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/__pixelfx')
   await page.evaluate(async()=>{
     await import('/src/ui/style.css');await import('/src/missions/mission.css')
     const {PerspectiveCamera}=await import('/node_modules/three/build/three.module.js')
     const {director}=await import('/src/missions/director.js')
     const {rewardFX,preloadVisuals}=await import('/src/rendering/film-effects.js')
     const {menu}=await import('/src/ui/menu.js')
     const scene=document.createElement('div');scene.style.cssText='position:absolute;inset:0;background:linear-gradient(120deg,#202e40,#675043 45%,#1c252f);z-index:-1';document.body.prepend(scene)
     const camera=new PerspectiveCamera(),cfg={fx:1};await preloadVisuals(cfg)
     const run={def:{title:'The Grand Heist',levels:[{name:'Easy'}],bonus:50},data:{level:0,elapsed:43,arcade:0},best:250}
     const mission={run,score:{loot:250,count:3,required:3,opts:0,optional:1,total:250,rating:'S'},active:false,begin(){}}
     const ui=menu(cfg,()=>{},{start(){},click(){}},()=>{},{ending:''},mission)
     const film=director(camera,()=>{},cfg),reward=rewardFX(document.querySelector('#operation'))
     window.fixture={film,reward,cfg,ui}
     film.play('briefing','The Grand Heist / Briefing',[[4,[0,1,0],[1,1,0],[0,1,3],'vale','Test']],()=>{})
     document.body.classList.add("rolling");film.frame(.22)
   })
   const overlay=page.locator('#film canvas')
   assert(await overlay.isVisible(),name+' opening overlay')
   const visible=await overlay.evaluate(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).pointerEvents==='none'&&el.getContext('2d').getImageData(0,0,el.width,el.height).data.some(v=>v>0)})
   assert(visible,name+' visible effect pixels')
   assert.equal(await overlay.getAttribute('data-atlas-name'),'diamond.png')
   await page.screenshot({path:shots+'/'+name+'-transition.png'})
   await page.evaluate(()=>fixture.film.frame(1))
   assert(!(await overlay.isVisible()),name+' idle gap')
   await page.emulateMedia({reducedMotion:'reduce'})
   await page.evaluate(()=>fixture.film.frame(.1))
   assert(!(await overlay.isVisible()),name+' reduce')
   await page.evaluate(()=>fixture.film.skip())
   assert(!(await page.locator('#film').isVisible()),name+' skip')
   await page.emulateMedia({reducedMotion:'no-preference'})
   await page.evaluate(()=>{fixture.film.play('transit','Memory transit',[[4,[0,1,0],[1,1,0],[0,1,3],'vale','Test']],()=>{});fixture.film.frame(.22)})
   assert.equal(await overlay.getAttribute('data-atlas-name'),'memory.png')
   await page.screenshot({path:shots+'/'+name+'-memory.png'})
   await page.evaluate(()=>fixture.film.skip())
   await page.evaluate(()=>{document.body.classList.remove("rolling");fixture.reward.start();fixture.reward.tick(.2)})
   const reward=page.locator('#operation canvas')
   assert(await reward.isVisible(),name+' reward')
   assert.equal(await reward.getAttribute('data-atlas-name'),'reward.png')
   await page.screenshot({path:shots+'/'+name+'-reward.png'})
   await page.evaluate(()=>fixture.reward.tick(2))
   assert(!(await reward.isVisible()),name+' cleanup')
   await page.evaluate(()=>{fixture.ui.show('Mission completed');fixture.ui.tick(.8)})
   const badge=page.locator('.pixel-achievement')
   assert(await badge.isVisible(),name+' completed badge')
   assert.equal(await badge.getAttribute('data-atlas-name'),'achievement.png')
   await badge.scrollIntoViewIfNeeded();await page.screenshot({path:shots+'/'+name+'-result.png'})
   const mainMenu=page.getByRole('button',{name:'Main menu',exact:true});await mainMenu.scrollIntoViewIfNeeded();assert(await mainMenu.isVisible())
   if(height<=550)assert(await mainMenu.evaluate(el=>el.getBoundingClientRect().height>=44))
   await page.evaluate(()=>fixture.ui.tick(3));assert(!(await badge.isVisible()),name+' badge expiry')
   await page.evaluate(()=>{fixture.ui.show('Mission completed');fixture.ui.tick(.5);fixture.ui.show('Mission failed')})
   assert.equal(await badge.count(),0,name+' no badge on failure')
   await page.emulateMedia({reducedMotion:'reduce'})
   await page.evaluate(()=>{fixture.ui.show('Mission completed');fixture.ui.tick(.5)})
   assert.equal(await badge.count(),0,name+' no badge reduced motion')
   assert.deepEqual(errors,[])
   await page.close()
 }
 console.log('PASS real desktop/landscape/portrait Canvas2D overlays, CSS, reduced motion, skip, expiry and no console errors; presentation fixture only')
}finally{await browser?.close();await server.close()}
