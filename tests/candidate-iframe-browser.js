// Hosted locally from the actual candidate ZIP, in a distinct-origin iframe.
// No publisher SDK, external access, deployment, QA hook or render suppression.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {resolve,sep} from 'node:path'
import {execFileSync} from 'node:child_process'

const extract=await mkdtemp(resolve(tmpdir(),'meridian-candidate-'))
const servers=[]
let browser
const errors=[]
const start=async handler=>{
 const s=createServer(handler);servers.push(s)
 await new Promise((ok,fail)=>{s.once('error',fail);s.listen(0,'127.0.0.1',ok)})
 return 'http://127.0.0.1:'+s.address().port
}
try{
 execFileSync(process.env.PYTHON||'python',['-m','zipfile','-e','The Grand Heist - Web Candidate.zip',extract])
 const child=await start(async(req,res)=>{
   try{
     const prefix='/nested/meridian/',url=new URL(req.url,'http://localhost')
     assert(url.pathname.startsWith(prefix))
     const name=url.pathname.slice(prefix.length)||'index.html',file=resolve(extract,name)
     assert(file.startsWith(extract+sep))
     const data=await readFile(file)
     res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',css:'text/css',glb:'model/gltf-binary',txt:'text/plain'})[file.split('.').pop()]||'application/octet-stream')
     res.end(data)
   }catch{res.writeHead(404);res.end()}
 })
 const host=await start((req,res)=>{
   res.setHeader('Content-Type','text/html')
   res.end('<!doctype html><link rel="icon" href="data:,"><style>body{margin:0}iframe{border:0;width:100%;height:100vh}</style><iframe title="Game candidate" sandbox="allow-scripts allow-same-origin allow-pointer-lock" allow="fullscreen" allowfullscreen src="'+child+'/nested/meridian/?test"></iframe>')
 })
 const args=['--mute-audio',...(process.env.PROFILE_SW==='1'?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote']:[])]
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
 const page=await browser.newPage({viewport:{width:640,height:440}})
 page.setDefaultTimeout(60000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.on('requestfailed',r=>errors.push(r.url()))
 page.on('request',r=>{if(![child,host].some(o=>r.url().startsWith(o+'/'))&&!/^(data:|blob:)/.test(r.url()))errors.push(r.url())})
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 await page.addInitScript(child=>{
   if(location.origin!==child)return
   if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.65,shadow:0,density:0,volume:0,fx:0}))
   window.lifecycle=[]
   for(const type of ['ready','play','pause'])document.addEventListener('meridian:'+type,()=>lifecycle.push(type))
 },child)
 await page.goto(host,{waitUntil:'domcontentloaded'})
 const gameFrame=async()=>await (await page.locator('iframe').elementHandle()).contentFrame()
 let frame=await gameFrame()
 assert(frame,'Missing game frame')
 const click=name=>frame.getByRole('button',{name,exact:true}).click()
 const key=k=>page.keyboard.press(k)
 const ready=async()=>{
   await frame.getByRole('button',{name:'Free exploration',exact:true}).waitFor()
   assert(await frame.evaluate(()=>!window.qa&&document.querySelector('#load').hidden))
   assert.deepEqual(await frame.evaluate(()=>lifecycle),['ready'])
 }
 await ready()
 console.log('Candidate initial load and ready passed',browser.version())
 assert.notEqual(new URL(frame.url()).origin,new URL(page.url()).origin)
 await click('Free exploration')
 await frame.locator('#hud').waitFor()
 await frame.waitForFunction(()=>!!document.pointerLockElement&&lifecycle.at(-1)==='play')
 await key('Escape');await frame.getByRole('button',{name:'Resume',exact:true}).waitFor()
 await frame.waitForFunction(()=>!document.pointerLockElement&&lifecycle.at(-1)==='pause')
 await click('Resume');await frame.waitForFunction(()=>!!document.pointerLockElement&&lifecycle.at(-1)==='play')
 await key('Escape');await click('Main menu')
 assert.deepEqual(await frame.evaluate(()=>lifecycle),['ready','play','pause','play','pause'])
 console.log('Cross-origin pointer lock, pause/resume, lifecycle passed')
 await click('Play mission');await click('Start mission')
 await frame.locator('#film[data-film="briefing"]').waitFor();await key('Space')
 await frame.locator('#film[data-film="arrival"]').waitFor();await key('Space')
 await frame.waitForFunction(()=>document.querySelector('#film').hidden&&!document.querySelector('#hud').hidden)
 await key('Escape');await click('Main menu')
 const saved=await frame.evaluate(()=>localStorage.getItem('meridian.mission.v1.crimson-dawn.checkpoint'))
 assert(saved)
 console.log('Checkpoint written; reloading the parent host')
 await page.reload({waitUntil:'domcontentloaded'});frame=await gameFrame();await ready()
 assert.equal(await frame.evaluate(()=>localStorage.getItem('meridian.mission.v1.crimson-dawn.checkpoint')),saved)
 await click('Continue');await frame.locator('#hud').waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS actual candidate ZIP, cross-origin local iframe, nested assets, pointer lock, lifecycle, checkpoint reload; no external requests or browser errors')
}finally{
 console.log('Candidate iframe errors:',errors)
 await browser?.close()
 await Promise.all(servers.map(s=>new Promise(r=>s.close(r))))
 await rm(extract,{recursive:true,force:true})
}
