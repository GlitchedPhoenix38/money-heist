// Real menu, puzzle and caption DOM/CSS in Chromium; no world renderer.
import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const html=(await readFile(new URL('../index.html',import.meta.url),'utf8')).replace(/<script type="module"[^>]*><\/script>/,'')
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{
 name:'accessibility-fixture',configureServer(s){s.middlewares.use('/__accessibility',(req,res)=>{res.setHeader('Content-Type','text/html');res.end(html)})}
}]})
let browser
try{
 await server.listen()
 const args=['--mute-audio',...(process.env.PROFILE_SW==='1'?['--no-zygote']:[])]
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
 for(const mobile of [false,true]){
   const page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1})
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/__accessibility')
   await page.evaluate(async()=>{
     const {menu}=await import('/src/ui/menu.js')
     const {defaultSettings}=await import('/src/settings.js')
     const {challenge}=await import('/src/missions/challenge.js')
     const {missionHUD}=await import('/src/missions/hud.js')
     const {missionCatalog}=await import('/src/missions/catalog.js'),{definitions}=await import('/src/missions/definitions.js')
     const {kits}=await import('/src/training/config.js')
     await import('/src/missions/mission.css');await import('/src/ui/social.css');await import('/src/ui/touch.css')
     document.querySelector('#load').hidden=true
     const cfg=defaultSettings(0),audio={start(){},click(){},chime(){},line(){}},catalog=missionCatalog(definitions)
     const completed=catalog.selected
     completed.begin(0,{hp:145,slot:0,ammo:kits.map(k=>k.capacity)})
     while(completed.current()){const o=completed.current();completed.emit(o.type,o.id)}completed.finish()
     const mission={get run(){return catalog.selected},get entries(){return catalog.entries},select:id=>catalog.select(id),get hasResume(){return !!catalog.resume}}
     window.ui=menu(cfg,()=>{},audio,()=>{},{ending:''},mission)
     window.solved=false
     window.puzzle=challenge(audio,success=>{window.solved=success})
     const original=new Map(['vale','lumen','rook','sable'].map(id=>[id,{d:{name:id,role:'Crew'}}]))
     window.hud=missionHUD(cfg,{active:original,cue(){},photo:()=> 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs='},audio,()=>catalog.selected)
     window.showCaption=()=>{const longest=definitions.flatMap(d=>Object.values(d.films).flat()).sort((a,b)=>b[5].length-a[5].length)[0];ui.show('Game');document.body.classList.add('rolling');hud.say(longest[4],longest[5])}
     window.addEventListener('keydown',e=>{if(puzzle.open&&!e.repeat)puzzle.key(e)})
     ui.show('Home')
   })
   const key=k=>page.keyboard.press(k),active=()=>page.evaluate(()=>document.activeElement.outerHTML)
   const capture=async name=>{if(process.env.QA_CAPTURE_DIR){await mkdir(process.env.QA_CAPTURE_DIR,{recursive:true});await page.screenshot({path:process.env.QA_CAPTURE_DIR+'/'+(mobile?'landscape':'desktop')+'-'+name+'.png'})}}
   await page.getByRole('button',{name:'Settings',exact:true}).focus();await key('Enter')
   const graphics=page.getByLabel('Graphics',{exact:true});await graphics.focus();await key('ArrowDown')
   assert.equal(await graphics.inputValue(),'1')
   assert(await graphics.evaluate(el=>document.activeElement===el),'Graphics selection replaced and lost keyboard focus: '+(await active()).slice(0,90))
   await key('Tab')
   assert(await page.getByLabel('Resolution',{exact:true}).evaluate(el=>document.activeElement===el))
   if(!mobile){
     // Native fullscreen may also be exited by browser/OS controls. Keep the
     // public checkbox truthful without rebuilding the Settings screen.
     const fullscreen=page.getByLabel('Fullscreen',{exact:true})
     await fullscreen.click()
     await page.waitForFunction(()=>!!document.fullscreenElement)
     assert(await fullscreen.isChecked())
     await page.evaluate(()=>document.exitFullscreen())
     await page.waitForFunction(()=>!document.fullscreenElement)
     await page.waitForFunction(()=>!document.querySelector('[data-setting=full]').checked,null,{timeout:3000})
     assert(!await fullscreen.isChecked(),'Fullscreen checkbox stayed checked after native exit')
   }
   await capture('settings')
   await page.getByRole('button',{name:'Back',exact:true}).click()
   await page.getByRole('button',{name:'Mission selection',exact:true}).focus();await key('Enter')
   const echo=page.getByRole('button',{name:'02 · LANTERN ECHO',exact:true});await echo.focus();await key('Enter')
   assert.equal(await echo.getAttribute('aria-pressed'),'true')
   assert(await echo.evaluate(el=>document.activeElement===el),'Dossier switch lost keyboard focus')
   await capture('dossier')
   await page.evaluate(()=>{ui.show('Game');document.body.classList.add('solving');puzzle.show('prism',0,2,false)})
   const tiles=page.locator('#challenge .tiles button')
   assert(await tiles.first().evaluate(el=>document.activeElement===el))
   await key('ArrowRight')
   assert(await tiles.nth(1).evaluate(el=>document.activeElement===el),'Arrow navigation did not move puzzle focus')
   await key('Shift+Tab');assert(await tiles.first().evaluate(el=>document.activeElement===el))
   await key('Shift+Tab');assert(await page.getByRole('button',{name:'Exit',exact:true}).evaluate(el=>document.activeElement===el),'Focus escaped the modal')
   await key('Tab');assert(await tiles.first().evaluate(el=>document.activeElement===el))
   assert(await tiles.first().getAttribute('aria-label'),'Puzzle symbol needs a spoken label')
   if(mobile){assert((await page.locator('#challenge .prism p').evaluate(el=>parseFloat(getComputedStyle(el).fontSize)))>=13);assert((await page.getByRole('button',{name:'Exit',exact:true}).boundingBox()).height>=44)}
   await capture('prism')
   const pattern=await page.locator('#challenge .sequence span').allTextContents(),symbols=await tiles.allTextContents()
   for(const symbol of pattern){
     const index=symbols.indexOf(symbol)
     for(let i=0;i<6&&!await tiles.nth(index).evaluate(el=>document.activeElement===el);i++)await key('ArrowRight')
     assert(await tiles.nth(index).evaluate(el=>document.activeElement===el));await key('e')
   }
   assert(await page.evaluate(()=>solved&&!puzzle.open))
   await page.evaluate(()=>puzzle.show('prism',2,4,false))
   assert.equal(await page.locator('#challenge .sequence span').count(),8)
   assert(await page.locator('#challenge .prism').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   await key('Escape')
   await page.evaluate(()=>puzzle.show('rings',0,2,true))
   assert.match(await page.locator('#challenge .dial').first().getAttribute('aria-label'),/Dial 1:/)
   await key('Escape');assert(await page.evaluate(()=>!puzzle.open&&!solved))
   await page.evaluate(()=>showCaption())
   const bounds=await page.locator('#radio').evaluate(el=>{const r=el.getBoundingClientRect();return {inside:r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1,noOverflow:el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1}})
   assert.deepEqual(bounds,{inside:true,noOverflow:true})
   if(mobile)assert((await page.locator('#radio div').evaluate(el=>parseFloat(getComputedStyle(el).fontSize)))>=13)
   await capture('caption')
   assert.deepEqual(errors,[]);await page.close()
   console.log('PASS menu focus, puzzle keyboard navigation/labels and longest caption',mobile?'landscape emulation':'desktop')
 }
}finally{try{await browser?.close()}finally{await server.close()}}
