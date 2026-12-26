// Real WebGL 2 shader/pixel verification, followed by actual game entry point.
// CHROME_PATH=/usr/bin/chromium supports a software ANGLE run; that is not a GPU benchmark.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{name:'cinematic-fixture',configureServer(s){s.middlewares.use('/__cinematic',(_req,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><body>')})}}]})
let browser
try{
 await server.listen()
 const url='http://127.0.0.1:'+server.httpServer.address().port
 browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})})
 const fixture=await browser.newPage({viewport:{width:640,height:400}})
 const errors=[]
 const observe=page=>{page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})}
 observe(fixture);await fixture.goto(url+'/__cinematic')
 const pixels=await fixture.evaluate(async()=>{const m=await import('/tests/pc-cinematic-fixture.js');return m.pixelEvidence()})
 console.log('Real WebGL pixel evidence',pixels)
 assert(pixels.mirrorPixels>10,'reflected red cube must contribute actual floor pixels')
 assert(pixels.mirrorReport.renders>0)
 assert(pixels.blocked<=3,'opaque wall must occlude scattering along camera ray')
 assert(pixels.changed>100,'open rays receive scattered light')
 assert(pixels.gradeChanged>100,'grade changes the rendered image')
 assert.equal(pixels.glError,0);assert(!pixels.contextLost)
 assert.deepEqual(errors,[])
 await fixture.close()
 const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
 observe(page);page.setDefaultTimeout(180000)
 await page.addInitScript(()=>localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.5,shadow:0,density:0,adaptive:0,volume:0})))
 await page.goto(url+'/?test');await page.waitForFunction(()=>window.qa&&document.querySelector('#load').hidden,null,{timeout:180000,polling:400})
 await page.getByRole('button',{name:'Free exploration',exact:true}).click()
 assert.equal(await page.evaluate(()=>qa.state),'Game')
 const states=await page.evaluate(async()=>{const m=await import('/tests/pc-cinematic-fixture.js');return m.gameEvidence()})
 console.log('Actual game cinematic modes',JSON.stringify(states))
 assert(states.high.hdr&&states.high.postprocessing&&states.high.reflection.renders>0)
 assert.equal(states.high.depthVolume,'atrium');assert.equal(states.high.steps,6)
 assert.equal(states.ultra.reflection.region,'gallery');assert.equal(states.ultra.depthVolume,'gallery');assert.equal(states.ultra.steps,10)
 assert(states.ultra.reflection.renders>states.high.reflection.renders)
 assert.equal(states.disposed.postprocessing,false);assert.equal(states.disposed.reflection.buffer,null)
 assert(states.reenabled.postprocessing&&states.reenabled.reflection.renders>states.ultra.reflection.renders)
 for(const state of Object.values(states)){assert.equal(state.glError,0);assert(!state.contextLost)}
 if(process.env.PC_GRAPHICS_SCREENSHOT)await page.screenshot({path:process.env.PC_GRAPHICS_SCREENSHOT})
 assert.deepEqual(errors,[])
 console.log('PASS actual WebGL game loaded, public desktop exploration entry, shader output, planar reflection, depth volume, HDR quality toggles and disposal')
}finally{await browser?.close();await server.close()}
