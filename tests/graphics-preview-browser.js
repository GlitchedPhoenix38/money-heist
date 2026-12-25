// Software-rendered visual smoke, actual 3D draw (not a hardware benchmark).
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {mkdir,writeFile} from 'node:fs/promises'
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page;const errors=[]
try{
 await server.listen()
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 page=await browser.newPage({viewport:{width:960,height:540},reducedMotion:'reduce'})
 page.setDefaultTimeout(120000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(()=>localStorage.setItem('meridian-settings',JSON.stringify({quality:1,shadow:0,scale:.75,density:0,volume:0,fx:0,missionLevel:0,guides:1})))
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:120000,polling:250})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await wait(()=>window.qa&&document.querySelector('#load').hidden)
 // Freeze the expensive software draw loop as soon as the real world loads.
 // Then capture one actual game render synchronously from its WebGL canvas,
 // avoiding screenshot requests queued behind many software-rendered frames.
 await page.evaluate(()=>{window.originalDraw=qa.v.renderer.render.bind(qa.v.renderer);qa.v.renderer.render=()=>{}})
 await page.getByRole('button',{name:'Play story',exact:true}).click()
 await wait(()=>qa.tutorial.active)
 await page.evaluate(()=>{qa.v.renderer.render=(scene,camera)=>{
   if(window.capture)return
   window.originalDraw(scene,camera)
   window.capture=qa.v.renderer.domElement.toDataURL('image/png')
   window.counts={calls:qa.v.renderer.info.render.calls,triangles:qa.v.renderer.info.render.triangles}
 }})
 await wait(()=>window.capture&&window.counts?.calls>0)

 const data=await page.evaluate(()=>{
   const matches=[];qa.v.district.traverse(o=>{if(o.isInstancedMesh&&o.material?.name==='Meridian limestone')matches.push({count:o.count,ready:o.material.userData.textureReady,map:o.material.map.name,width:o.material.map.image?.width})})
   const details=[];qa.hero.actor.root.traverse(o=>{if(o.userData.crewDetail)details.push({name:o.name,parent:o.parent.name,material:o.material.name,visible:o.visible})});return {matches,details,...window.counts}
 })
 assert(data.matches.length>=3&&data.matches.every(o=>o.ready&&o.width===512&&o.map==='Meridian limestone albedo'));assert(data.calls>0&&data.triangles>0);assert.equal(data.details.length,4);assert(data.details.every(d=>d.visible&&['spine','foreL','foreR'].includes(d.parent)))
 const folder=process.env.QA_CAPTURE_DIR??'/tmp/grand-heist-visual';await mkdir(folder,{recursive:true})
 const png=await page.evaluate(()=>window.capture);assert(png.startsWith('data:image/png;base64,'));await writeFile(folder+'/tutorial-plaza.png',Buffer.from(png.split(',')[1],'base64'))
 await writeFile(folder+'/visual-smoke.json',JSON.stringify(data,null,2));assert.deepEqual(errors,[])
 console.log('PASS actual software-rendered tutorial plaza, generated limestone loaded on real instanced meshes;',JSON.stringify(data))
}catch(e){console.error('last state',await page?.evaluate(()=>({state:window.qa?.state,load:document.querySelector('#status')?.textContent,calls:window.qa?.v.renderer.info.render.calls})).catch(()=>null));throw e}finally{await browser?.close();await server.close()}
