// Real WebGL in a small cross-origin permitted embed. The full legacy world
// and public input are covered by viewport-browser and the production smoke.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {createServer as httpServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const html=(await readFile('index.html','utf8')).replace(/<script type="module"[^>]*><\/script>/,'')
const fixture=html.replace('</body>', `<script type="module">
import {viewportController} from '/src/platform/viewport.js'
import {platform} from '/src/platform/index.js'
import {view} from '/src/rendering/view.js'
import {BoxGeometry,Mesh,MeshBasicMaterial} from 'three'
const root=document.querySelector('#gameRoot')
const viewport=viewportController(root)
platform.attachScreen(root,viewport)
const v=view(viewport)
v.configure({quality:0,scale:.5,adaptive:0,shadow:0})
const cube=new Mesh(new BoxGeometry(),new MeshBasicMaterial({color:0xc53f25}))
cube.position.set(0,0,-4);v.scene.add(cube)
viewport.subscribe(()=>v.renderer.render(v.scene,v.camera))
window.fixture=v
document.querySelector('#load').hidden=true
document.querySelector('#screenActions').hidden=false
</script></body>`)
const vite=await createServer({server:{host:'127.0.0.1',port:0},plugins:[{name:'h06-embed-fixture',configureServer(s){s.middlewares.use('/__embed',(_req,res)=>{res.setHeader('Content-Type','text/html');res.end(fixture.replace('./src/ui/style.css','/src/ui/style.css').replace("from 'three'","from '/node_modules/three/build/three.module.js'"))})}}]})
await vite.listen()
const origin='http://127.0.0.1:'+vite.httpServer.address().port
const host=httpServer((_req,res)=>{
 res.setHeader('Content-Type','text/html')
 res.end('<!doctype html><link rel="icon" href="data:,"><style>body{margin:0}iframe{border:0;display:block;width:440px;height:640px}</style><iframe allowfullscreen allow="fullscreen" src="'+origin+'/__embed"></iframe>')
})
await new Promise(r=>host.listen(0,'127.0.0.1',r))
let browser
try{
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 for(const dpr of [1,3]){
   const page=await browser.newPage({viewport:{width:1024,height:768},deviceScaleFactor:dpr})
   page.setDefaultTimeout(30000)
   const errors=[];page.on('pageerror',e=>errors.push(e.message))
   await page.goto('http://127.0.0.1:'+host.address().port)
   const child=page.frames().find(f=>f.url().startsWith(origin))
   assert(child)
   await child.waitForFunction(()=>window.fixture)
   const check=async(w,h)=>{
     await child.waitForFunction(([w,h])=>{const d=fixture.viewportReport();return Math.abs(d.canvas.width-w)<=1&&Math.abs(d.canvas.height-h)<=1&&Math.abs(d.aspect-w/h)<.005*w/h},[w,h])
     const d=await child.evaluate(()=>fixture.viewportReport())
     assert.equal(d.dpr,dpr);assert.deepEqual(d.buffer,[Math.floor(w*.5),Math.floor(h*.5)])
     assert.deepEqual(d.root,d.canvas)
     for(const [i,s] of d.samples.entries())assert(Math.abs(s.pixel[0]-w*[.05,.5,.95][i])<=2)
   }
   await check(440,640)
   await child.locator('#screenAction').click()
   await child.waitForFunction(()=>document.fullscreenElement?.id==='gameRoot')
   await child.waitForFunction(()=>innerWidth>440&&innerHeight>=640)
   const full=await child.evaluate(()=>[innerWidth,innerHeight])
   await check(...full)
   await child.locator('#screenAction').click()
   await child.waitForFunction(()=>!document.fullscreenElement)
   await check(440,640)
   assert.deepEqual(errors,[])
   console.log('PASS permitted cross-origin fullscreen and exit, keyboard-width 440×640 → '+full.join('×')+' → 440×640, DPR '+dpr)
   await page.close()
 }
}finally{await browser?.close();await vite.close();host.close()}
