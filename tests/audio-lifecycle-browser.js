// Actual game/menu and native WebAudio, muted by Chromium. Observe original
// gain buses and document lifecycle only; no audio asset or score changes.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page
const errors=[]
try{
 await server.listen()
 const args=['--mute-audio',...(process.env.PROFILE_SW==='1'?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote']:[])]
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
 page=await browser.newPage({viewport:{width:480,height:320}})
 page.setDefaultTimeout(60000)
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('requestfailed',r=>errors.push(r.url()))
 await page.addInitScript(()=>{
   localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.5,density:0,volume:.5,effects:.6,dialogue:.7,ambient:.4,music:0,fx:0}))
   const Native=window.AudioContext
   window.audioContexts=[]
   window.AudioContext=class ObservedAudioContext extends Native{
     constructor(...args){super(...args);this.observedGains=[];window.audioContexts.push(this)}
     createGain(){const node=super.createGain();this.observedGains.push(node);return node}
   }
   window.lifecycle=[]
   for(const type of ['ready','play','pause'])document.addEventListener('meridian:'+type,()=>window.lifecycle.push(type))
 })
 const until=(fn,arg)=>page.waitForFunction(fn,arg,{polling:100,timeout:60000})
 const click=name=>page.getByRole('button',{name,exact:true}).click()
 const key=k=>page.keyboard.press(k)
 const stats=()=>page.evaluate(()=>({contexts:audioContexts.length,states:audioContexts.map(a=>a.state),gains:audioContexts[0]?.observedGains.slice(0,5).map(g=>g.gain.value),events:[...lifecycle]}))
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await until(()=>window.qa&&document.querySelector('#load').hidden)
 if(process.env.PROFILE_SW==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{}})
 assert.deepEqual((await stats()).events,['ready'])
 await click('Free exploration')
 await until(()=>audioContexts[0]?.state==='running'&&lifecycle.at(-1)==='play')
 const initial=await stats();assert.equal(initial.contexts,1)
 for(let i=0;i<5;i++)assert(Math.abs(initial.gains[i]-[.5,.6,.7,.4,0][i])<.025)
 await key('Escape')
 await until(()=>qa.state==='Paused'&&audioContexts[0].state==='suspended'&&lifecycle.at(-1)==='pause')
 await click('Settings')
 await until(()=>qa.state==='Settings'&&audioContexts[0].state==='suspended')
 const slider=async(name,k)=>{const input=page.getByLabel(name,{exact:true});await input.focus();await key(k)}
 await slider('Master volume','Home');await slider('Dialogue','Home');await slider('Sound effects','End')
 assert.equal(await page.evaluate(()=>qa.cfg.volume),0)
 assert.equal(await page.evaluate(()=>qa.cfg.dialogue),0)
 assert.equal(await page.evaluate(()=>qa.cfg.effects),1)
 await click('Back');await click('Resume')
 await until(()=>qa.state==='Game'&&audioContexts[0].state==='running'&&lifecycle.at(-1)==='play')
 await until(()=>audioContexts[0].observedGains[1].gain.value>.98)
 const mixed=await stats()
 assert.equal(mixed.gains[0],0);assert.equal(mixed.gains[2],0);assert.equal(mixed.gains[4],0)
 assert(Math.abs(mixed.gains[3]-.4)<.025);assert.equal(mixed.contexts,1)
 // Exercise the actual blur listener without claiming an OS focus-switch test.
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
 await until(()=>qa.state==='Paused'&&audioContexts[0].state==='suspended'&&lifecycle.at(-1)==='pause')
 assert.deepEqual((await stats()).events,['ready','play','pause','play','pause'])
 await click('Main menu')
 assert.deepEqual((await stats()).events,['ready','play','pause','play','pause'])
 const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('meridian-settings')))
 assert.equal(stored.volume,0);assert.equal(stored.dialogue,0);assert.equal(stored.effects,1)
 assert.deepEqual(errors,[])
 console.log('PASS actual game master/channel mixing, mute, pause/resume, blur fixture, settings and standalone events',mixed)
}catch(e){
 console.error('Failure',await page?.evaluate(()=>({state:window.qa?.state,contexts:window.audioContexts?.map(a=>a.state),gains:window.audioContexts?.[0]?.observedGains.slice(0,5).map(g=>g.gain.value),events:window.lifecycle})).catch(()=>null),errors)
 throw e
}finally{try{await browser?.close()}finally{await server.close()}}
