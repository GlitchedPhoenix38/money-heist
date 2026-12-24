// Recovery from malformed browser settings through real game menus.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page
const errors=[]
try{
 await server.listen()
 const origin='http://127.0.0.1:'+server.httpServer.address().port
 const args=['--mute-audio',...(process.env.PROFILE_SW==='1'?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote']:[])]
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
 page=await browser.newPage({viewport:{width:640,height:440}})
 page.setDefaultTimeout(90000)
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(()=>{
   if(sessionStorage.getItem('settings-recovery-seeded'))return
   sessionStorage.setItem('settings-recovery-seeded','1')
   localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,mouse:1.4,shake:0,difficulty:99,count:-2,missionLevel:99,preset:{count:99},stage:{},unexpected:'legacy data'}))
   localStorage.setItem('meridian.mission.v1.crimson-dawn.best','12345')
   localStorage.setItem('meridian.field.v1',JSON.stringify({print:3,tram:0,issue:0,completed:['print'],relayBest:19.5}))
 })
 const ready=()=>page.waitForFunction(()=>window.qa&&document.querySelector('#load').hidden,null,{timeout:90000,polling:100})
 const click=name=>page.getByRole('button',{name,exact:true}).click()
 await page.goto(origin+'/?test');await ready();await click('Training facility')
 let cfg=await page.evaluate(()=>({...qa.cfg}))
 assert.equal(cfg.difficulty,1,'invalid stored difficulty should be recovered before the training menu opens')
 assert.equal(cfg.count,0);assert.equal(cfg.missionLevel,1)
 assert.equal(cfg.mouse,1.4);assert.equal(cfg.volume,0);assert.equal(cfg.shake,0)
 assert(!('preset' in cfg)&&!('stage' in cfg)&&!('unexpected' in cfg))
 await page.getByRole('button',{name:'Start training',exact:true}).waitFor()
 await page.locator('select').first().selectOption('2')
 await page.locator('select').last().selectOption('8')
 await click('Back');await click('Play mission')
 assert.equal(await page.locator('select').inputValue(),'1')
 await page.locator('select').selectOption('0');await click('Cancel')
 await page.reload();await ready()
 cfg=await page.evaluate(()=>({...qa.cfg}))
 assert.equal(cfg.difficulty,2);assert.equal(cfg.count,8);assert.equal(cfg.missionLevel,0)
 assert.equal(cfg.mouse,1.4);assert.equal(cfg.volume,0)
 assert.equal(await page.evaluate(()=>localStorage.getItem('meridian.mission.v1.crimson-dawn.best')),'12345')
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('meridian.field.v1'))),{print:3,tram:0,issue:0,completed:['print'],relayBest:19.5})
 assert.deepEqual(errors,[])
 console.log('Settings recovery, real training and mission menus, saved preferences and unrelated saves passed')
}catch(e){console.error('Last state',await page?.evaluate(()=>({state:window.qa?.state,body:document.body.innerText.slice(0,1000)})).catch(()=>null),errors);throw e}
finally{try{await browser?.close()}finally{await server.close()}}
