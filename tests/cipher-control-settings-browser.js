// H07.2 Cipher: the real menu DOM/CSS and settings storage, without the
// expensive world renderer. The lead verifies live input switching separately.
import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const html=(await readFile(new URL('../index.html',import.meta.url),'utf8')).replace(/<script type="module"[^>]*><\/script>/,'')
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{
 name:'cipher-control-settings-fixture',configureServer(s){s.middlewares.use('/__cipher-controls',(req,res)=>{res.setHeader('Content-Type','text/html');res.end(html)})}
}]})
let browser
try{
 await server.listen()
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/__cipher-controls'
 const args=['--mute-audio','--no-zygote','--disable-dev-shm-usage']
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
 for(const [name,viewport,hasTouch,isMobile] of [['desktop',{width:1280,height:720},false,false],['landscape',{width:568,height:320},true,true],['hybrid',{width:780,height:390},true,false]]){
   const page=await browser.newPage({viewport,hasTouch,isMobile,deviceScaleFactor:1})
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await page.addInitScript(()=>{
     if(sessionStorage.getItem('cipher-seeded'))return
     sessionStorage.setItem('cipher-seeded','1')
     localStorage.setItem('meridian-settings',JSON.stringify({quality:0,mouse:1.4,subtitles:0,volume:0}))
     localStorage.setItem('meridian.field.v1','saved-field-data')
   })
   const mount=async()=>page.evaluate(async()=>{
     const {menu}=await import('/src/ui/menu.js')
     const {loadSettings,saveSettings}=await import('/src/settings.js')
     await import('/src/ui/touch.css')
     document.querySelector('#load').hidden=true
     const cfg=loadSettings(0),audio={start(){},click(){}},mission={hasResume:false}
     const applied=[]
     window.fixture={cfg,applied,ui:menu(cfg,()=>{},audio,k=>{applied.push(k);saveSettings(cfg)},{ending:''},mission)}
     fixture.ui.show('Home')
   })
   const button=label=>page.getByRole('button',{name:label,exact:true})
   const control=page.getByLabel('Control mode',{exact:true}),aim=page.getByLabel('Touch aim mode',{exact:true})
   const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('meridian-settings')))
   const click=async label=>hasTouch?button(label).tap():button(label).click()
   await page.goto(url);await mount();await click('Settings')
   assert.equal(await control.inputValue(),'0')
   assert.equal(await aim.inputValue(),'0')
   assert.deepEqual(await control.locator('option').allTextContents(),['Auto','Touch','Keyboard & mouse'])
   assert.deepEqual(await aim.locator('option').allTextContents(),['Hold','Toggle'])
   for(const select of [control,aim]){
     await select.scrollIntoViewIfNeeded()
     const box=await select.boundingBox()
     assert(box.width>=48&&box.height>=48,name+' preference target too small '+JSON.stringify(box))
     assert(box.x>=0&&box.y>=0&&box.x+box.width<=viewport.width+1&&box.y+box.height<=viewport.height+1,name+' preference clipped after scrolling '+JSON.stringify(box))
     assert(await select.evaluate(el=>{
       const r=el.getBoundingClientRect()
       return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el
     }),name+' preference obscured')
   }
   if(!hasTouch){
     await control.focus();await page.keyboard.press('ArrowDown')
     assert.equal(await control.inputValue(),'1')
     assert(await control.evaluate(el=>document.activeElement===el),'control-mode focus lost')
   }else await control.selectOption('1')
   await aim.selectOption('1')
   assert.deepEqual(await page.evaluate(()=>fixture.applied),['controlProfile','touchAimMode'])
   assert.equal((await save()).controlProfile,1);assert.equal((await save()).touchAimMode,1)
   // An invalid DOM selection is ignored, not converted to Auto.
   await control.evaluate(el=>{el.value='9';el.dispatchEvent(new Event('change',{bubbles:true}))})
   assert.equal(await control.inputValue(),'1');assert.equal((await save()).controlProfile,1)
   await click('Back');await button('Free exploration').waitFor()
   // Pause transition is fixture-driven; settings entry/back are public buttons.
   await page.evaluate(()=>fixture.ui.show('Paused'));await click('Settings')
   assert.equal(await control.inputValue(),'1');assert.equal(await aim.inputValue(),'1')
   await control.selectOption('2')
   if(process.env.QA_CAPTURE_DIR){
     await mkdir(process.env.QA_CAPTURE_DIR,{recursive:true})
     await control.scrollIntoViewIfNeeded();await page.screenshot({path:process.env.QA_CAPTURE_DIR+'/'+name+'-control-settings.png'})
   }
   await click('Back');await button('Resume').waitFor()
   await page.reload();await mount();await click('Settings')
   assert.equal(await control.inputValue(),'2');assert.equal(await aim.inputValue(),'1')
   await control.selectOption('0');await aim.selectOption('0')
   const saved=await save()
   assert.equal(saved.controlProfile,0);assert.equal(saved.touchAimMode,0)
   assert.equal(saved.mouse,1.4);assert.equal(saved.subtitles,0);assert.equal(saved.volume,0)
   assert.equal(await page.evaluate(()=>localStorage.getItem('meridian.field.v1')),'saved-field-data')
   assert.deepEqual(errors,[])
   await page.close()
   console.log('PASS Cipher public settings controls and persistence:',name)
 }
}finally{try{await browser?.close()}finally{await server.close()}}
