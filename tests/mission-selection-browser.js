// Render the real dossier UI/CSS and catalog, independent of WebGL cost.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {mkdir} from 'node:fs/promises'
const fixture='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><link rel="stylesheet" href="/src/ui/style.css"><main><div id="logo"></div><h1></h1><nav></nav><footer></footer></main><div id="hud" hidden></div>'
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{name:'mission-dossier-fixture',configureServer(s){s.middlewares.use('/__mission_ui',(_req,res)=>{res.setHeader('Content-Type','text/html');res.end(fixture)})}}]})
let browser
try{
 await server.listen()
 const args=['--mute-audio',...(process.env.PROFILE_SW==='1'?['--no-zygote']:[])]
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
 for(const mobile of [false,true]){
   const page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1})
   page.setDefaultTimeout(15000)
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/__mission_ui')
   await page.evaluate(async()=>{
     const {menu}=await import('/src/ui/menu.js'),{missionCatalog}=await import('/src/missions/catalog.js')
     const {definitions}=await import('/src/missions/definitions.js')
     const {kits}=await import('/src/training/config.js')
     await import('/src/missions/mission.css');await import('/src/ui/touch.css')
     const catalog=missionCatalog(definitions)
     const mission={get run(){return catalog.selected},get entries(){return catalog.entries},select:id=>catalog.select(id),get hasResume(){return !!catalog.resume}}
     const audio={start(){},click(){}},cfg={missionLevel:1}
     window.ui=menu(cfg,()=>{},audio,()=>{},{ending:''},mission)
     window.finishDawn=()=>{
       const r=catalog.selected;r.begin(0,{hp:145,slot:0,ammo:kits.map(k=>k.capacity)})
       while(r.current()){const o=r.current();o.type==='choice'?r.choose(o.id,o.options[0]):r.emit(o.type,o.id)}r.finish()
       ui.show('Mission selection')
     }
     ui.show('Mission selection')
   })
   const choice=name=>page.getByRole('button',{name,exact:true})
   assert(await choice('02 · LANTERN ECHO · Locked').isDisabled())
   assert(await choice('03 · SILENT VAULT · Locked').isDisabled())
   assert(await choice('04 · PHANTOM EXPRESS · Locked').isDisabled())
   assert(await choice('05 · MASQUERADE · Locked').isDisabled())
   assert(await choice('06 · GLASS EMPIRE · Locked').isDisabled())
   assert(await choice('07 · BELOW MERIDIAN · Locked').isDisabled())
   assert(await choice('08 · BROKEN ALLEGIANCE · Locked').isDisabled())
   assert(await choice('09 · BLACK TIDE · Locked').isDisabled())
   assert.match(await page.locator('.missionChoices small').first().innerText(),/unlock LANTERN ECHO/)
   assert.match(await page.locator('nav>small').first().textContent(),/Unfinished.*Best 0/)
   const capture=async name=>{
     if(!process.env.QA_CAPTURE_DIR)return
     await mkdir(process.env.QA_CAPTURE_DIR,{recursive:true})
     await page.screenshot({path:process.env.QA_CAPTURE_DIR+'/'+(mobile?'touch':'desktop')+'-'+name+'.png'})
   }
   await capture('locked')
   await page.evaluate(()=>finishDawn())
   assert(await choice('02 · LANTERN ECHO').isEnabled())
   assert(await choice('03 · SILENT VAULT · Locked').isDisabled())
   assert(await choice('04 · PHANTOM EXPRESS · Locked').isDisabled())
   assert(await choice('05 · MASQUERADE · Locked').isDisabled())
   assert(await choice('06 · GLASS EMPIRE · Locked').isDisabled())
   assert(await choice('07 · BELOW MERIDIAN · Locked').isDisabled())
   assert(await choice('08 · BROKEN ALLEGIANCE · Locked').isDisabled())
   assert(await choice('09 · BLACK TIDE · Locked').isDisabled())
   if(mobile)await choice('02 · LANTERN ECHO').tap();else await choice('02 · LANTERN ECHO').click()
   assert.equal(await choice('02 · LANTERN ECHO').getAttribute('aria-pressed'),'true')
   assert.match(await page.locator('h1').innerText(),/LANTERN ECHO/)
   assert.match(await page.locator('#brief').innerText(),/4 drones.*Untimed puzzles/)
   await page.locator('select').selectOption('2')
   assert.match(await page.locator('#brief').innerText(),/5 drones.*Untimed puzzles/)
   assert(await page.evaluate(()=>{const nav=document.querySelector('nav');return nav.scrollWidth<=nav.clientWidth+1}))
   await capture('echo')
   await choice('Start mission').scrollIntoViewIfNeeded()
   assert(await choice('Start mission').isVisible())
   if(mobile)assert((await choice('02 · LANTERN ECHO').boundingBox()).height>=44)
   await page.evaluate(()=>finishDawn()) // selected Lantern Echo now finishes through its original route
   assert(await choice('03 · SILENT VAULT').isEnabled())
   await choice('03 · SILENT VAULT').click()
   assert.match(await page.locator('h1').innerText(),/SILENT VAULT/)
   await page.evaluate(()=>finishDawn())
   assert(await choice('04 · PHANTOM EXPRESS').isEnabled())
   await choice('04 · PHANTOM EXPRESS').click()
   assert.match(await page.locator('h1').innerText(),/PHANTOM EXPRESS/)
   await page.evaluate(()=>finishDawn())
   assert(await choice('05 · MASQUERADE').isEnabled())
   await choice('05 · MASQUERADE').click()
   assert.match(await page.locator('#brief').innerText(),/No combat/)
   await page.evaluate(()=>finishDawn())
   assert(await choice('06 · GLASS EMPIRE').isEnabled())
   await choice('06 · GLASS EMPIRE').click()
   assert.match(await page.locator('#brief').innerText(),/No combat/)
   await page.evaluate(()=>finishDawn())
   assert(await choice('07 · BELOW MERIDIAN').isEnabled())
   await choice('07 · BELOW MERIDIAN').click()
   assert.match(await page.locator('#brief').innerText(),/No combat/)
   await page.evaluate(()=>finishDawn())
   assert(await choice('08 · BROKEN ALLEGIANCE').isEnabled())
   await choice('08 · BROKEN ALLEGIANCE').click()
   assert.match(await page.locator('#brief').innerText(),/5 drones/)
   await page.evaluate(()=>finishDawn())
   assert(await choice('09 · BLACK TIDE').isEnabled())
   await choice('09 · BLACK TIDE').click()
   assert.match(await page.locator('#brief').innerText(),/No combat.*28s tuning bonus/)
   await choice('01 · CRIMSON DAWN').click()
   assert.match(await page.locator('nav>small').first().textContent(),/Completed.*Best [1-9]/)
   assert.match(await page.locator('#brief').innerText(),/24s tuning bonus/)
   assert.deepEqual(errors,[])
   await page.close()
   console.log('Mission dossier locked/unlocked selection and difficulty UI passed',mobile?'landscape touch':'desktop')
 }
}finally{try{await browser?.close()}finally{await server.close()}}
