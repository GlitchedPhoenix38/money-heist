// Cloud-suitable cinematic director contract test with the real DOM, Three.js
// camera and authored film definitions. Synthetic simulation time, no WebGL
// scene, hardware frame pacing, or full playthrough claim.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'

const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{
 name:'cinematic-director-fixture',
 configureServer(s){s.middlewares.use('/__cinematic',(_req,res)=>{
   res.setHeader('Content-Type','text/html')
   res.end('<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><body></body>')
 })}
}]})
let browser
try{
 await server.listen()
 const args=['--mute-audio',...(process.env.PROFILE_SW==='1'?['--no-zygote']:[])]
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
 for(const reducedMotion of ['no-preference','reduce']){
   const page=await browser.newPage({reducedMotion})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/__cinematic')
   const result=await page.evaluate(async()=>{
     const {PerspectiveCamera,Vector3}=await import('/node_modules/three/build/three.module.js')
     const {director}=await import('/src/missions/director.js')
     const {definitions}=await import('/src/missions/definitions.js')
     const camera=new PerspectiveCamera(60,16/9,.1,1000)
     const lines=[],failures=[]
     let completions=0,natural=0,skipped=0
     const movie=director(camera,(...line)=>lines.push(line))
     const panel=document.querySelector('#film')
     const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
     const check=(value,label)=>{if(!value)failures.push(label)}
     const exact=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
     const finite=()=>[...camera.position.toArray(),...camera.quaternion.toArray(),camera.fov].every(Number.isFinite)
     for(const def of definitions){
       for(const [name,path] of Object.entries(def.films)){
         const label=def.id+'/'+name
         const before=completions
         lines.length=0
         movie.play(name,def.captions[name],path,()=>completions++)
         check(movie.active&&!panel.hidden&&panel.dataset.film===name&&panel.firstChild.textContent===def.captions[name],label+' start/caption')
         for(const [index,[duration,start,end,,speaker,line]] of path.entries()){
           check(movie.index===index,label+' index '+index)
           check(exact(lines.at(-1),[speaker,line]),label+' speaker/line '+index)
           movie.frame(duration*.25)
           const first=camera.position.clone()
           movie.frame(duration*.25)
           check(finite(),label+' finite camera '+index)
           if(reduced){
             const midpoint=new Vector3().fromArray(start).lerp(new Vector3().fromArray(end),.5)
             check(first.distanceTo(camera.position)<1e-8&&midpoint.distanceTo(camera.position)<1e-8,label+' reduced motion '+index)
             check(panel.lastChild.style.opacity==='0',label+' reduced flash '+index)
           }else{
             check(first.distanceTo(camera.position)>1e-8,label+' moving camera '+index)
           }
           movie.frame(duration*.5+.001)
         }
         check(!movie.active&&panel.hidden&&completions===before+1,label+' natural completion')
         check(exact(lines,path.map(s=>[s[4],s[5],s[0]])),label+' all lines in order')
         movie.skip()
         check(completions===before+1,label+' no duplicate natural completion')
         natural++
         // Skip before the first frame and after a rendered frame. Both should
         // complete once without advancing subsequent shot captions.
         for(const framed of [false,true]){
           lines.length=0
           const count=completions
           movie.play(name,def.captions[name],path,()=>completions++)
           if(framed)movie.frame(.2)
           movie.skip();movie.skip();movie.release(.1)
           check(panel.hidden&&!movie.active&&completions===count+1&&lines.length===1&&finite(),label+' skip '+framed)
           skipped++
         }
         const count=completions
         movie.play(name,def.captions[name],path,()=>completions++)
         movie.stop();movie.skip()
         check(!movie.active&&panel.hidden&&completions===count,label+' stop without continuation')
       }
     }
     return {reduced,natural,skipped,failures}
   })
   assert.equal(result.reduced,reducedMotion==='reduce')
   assert.equal(result.natural,65);assert.equal(result.skipped,130)
   assert.deepEqual(result.failures,[]);assert.deepEqual(errors,[])
   await page.close()
   console.log('Cinematic director contract passed:',reducedMotion,result.natural,'natural sequences,',result.skipped,'skip paths')
 }
}finally{try{await browser?.close()}finally{await server.close()}}
