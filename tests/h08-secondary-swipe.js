// Bounded actual Chromium touchscreen/DOM fixture with production HUD controls.
// No WebGL world, no fake action handlers beyond an action-edge observer.
// CHROME_PATH=/tmp/chromium node tests/h08-secondary-swipe.js
import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const html=(await readFile(new URL('../index.html',import.meta.url),'utf8')).replace(/<script type="module"[^>]*><\/script>/,'')
const server=await createServer({cacheDir:'/tmp/nova-h08-swipe-vite',server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{
 name:'nova-h08-swipe-fixture',configureServer(s){s.middlewares.use('/__nova_h08',(req,res)=>{res.setHeader('Content-Type','text/html');res.end(html)})}
}]})
const cases=[
 [568,320,0,0,0,0],[780,390,0,0,0,0],[844,390,0,0,0,0],
 [568,320,24,16,6,12],[780,390,24,16,6,12],[844,390,24,16,6,12],
 [667,375,24,16,6,12],
 // Short effective landscape viewport and varied inset sensitivity,
 // not a claim about exact insets on a physical device.
 [780,320,0,0,0,0],[667,375,18,18,20,20]
]
let browser,failures=[],overflowCases=0,layouts=0,normal=0
try{
 await server.listen()
 const origin='http://127.0.0.1:'+server.httpServer.address().port+'/__nova_h08'
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-zygote','--disable-dev-shm-usage','--mute-audio']}:{channel:'chrome'})
 console.log('Browser',browser.version(),'production CSS and touch controls; no WebGL')
 for(const [width,height,left,right,top,bottom] of cases.filter(([w,h])=>!process.env.H08_CASE||process.env.H08_CASE===w+'x'+h)){
   const viewport={width,height},page=await browser.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1})
   page.setDefaultTimeout(10000)
   const errors=[];page.on('pageerror',e=>errors.push(e.message))
   await page.goto(origin)
   await page.evaluate(async({left,right,top,bottom})=>{
     const {touchControls}=await import('/src/ui/touch.js')
     const {actionOwners}=await import('/src/input/actions.js')
     const {defaultSettings,applyUISettings}=await import('/src/settings.js')
     const root=document.querySelector('#gameRoot')
     for(const [k,v] of Object.entries({left,right,top,bottom}))root.style.setProperty('--safe-'+k,v+'px')
     document.body.className='play'
     document.querySelector('main').hidden=true;document.querySelector('#load').hidden=true
     const canvas=document.createElement('canvas');root.prepend(canvas)
     const cfg=defaultSettings(0),edges=[],held=new Set()
     const owners=actionOwners(code=>{edges.push([code,'down']);held.add(code)},(code,cancel)=>{edges.push([code,'up',cancel]);held.delete(code)})
     const update=touchControls(canvas,()=>{},owners,undefined,{enabled:()=>true,aimMode:()=>cfg.touchAimMode})
     window.nova={cfg,edges,held,update,applyUISettings}
   },{left,right,top,bottom})
   const cdp=await page.context().newCDPSession(page)
   const touch=(type,points=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y,id])=>({x,y,id,radiusX:3,radiusY:3,force:1}))})
   const tap=async point=>{await touch('touchStart',[[...point,101]]);await touch('touchEnd')}
   const boxCenter=async sel=>{const b=await page.locator(sel).boundingBox();assert(b);return [b.x+b.width/2,b.y+b.height/2]}
   const measure=()=>page.evaluate(()=>{
     const sheet=document.querySelector('.secondaryActions')
     const rect=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}}
     const buttons=[...sheet.querySelectorAll('button')].filter(el=>!el.hidden)
     const target=el=>{
       const r=rect(el),x=r.x+r.w/2,y=r.y+r.h/2
       const points=[[x,y],[r.x+4,r.y+4],[r.right-4,r.y+4],[r.x+4,r.bottom-4],[r.right-4,r.bottom-4]]
       return {...r,code:el.dataset.control||'more',hit:el.contains(document.elementFromPoint(x,y)),edgeHit:points.every(([px,py])=>el.contains(document.elementFromPoint(px,py)))}
     }
     const controls=buttons.map(target)
     const primary=[...document.querySelectorAll('.primaryActions button,.movementActions button')].filter(el=>!el.closest('[hidden]')).map(target)
     const stick=rect(document.querySelector('.virtualJoystick'))
     return {sheet:rect(sheet),client:[sheet.clientWidth,sheet.clientHeight],scroll:[sheet.scrollWidth,sheet.scrollHeight],offset:[sheet.scrollLeft,sheet.scrollTop],controls,primary,stick}
   })
   const drain=()=>page.evaluate(()=>({edges:nova.edges.splice(0),held:[...nova.held]}))
   for(const mode of ['mission-combat','tour','mission'])for(const scale of [100,200])for(const mirror of [0,1]){
     const name=[width,height,left,right,top,bottom,mode,scale,mirror].join('-')
     layouts++
     try{
       await page.evaluate(({mode,scale,mirror})=>{
         nova.update('');nova.cfg.textScale=scale;nova.cfg.leftHanded=mirror;nova.applyUISettings(nova.cfg);nova.update(mode,true,true,true,true,true)
         nova.edges.length=0
       },{mode,scale,mirror})
       const more='[data-h08-more]',closed=await measure();await tap(await boxCenter(more))
       assert.equal(await page.locator(more).getAttribute('aria-expanded'),'true')
       const before=await measure()
       assert.deepEqual(before.primary,closed.primary,'More changes primary positions or hit surface')
       assert.deepEqual(before.stick,closed.stick,'More changes movement grip position')
       assert(mirror?before.stick.x>=width*.5:before.stick.right<=width*.5,'stick does not mirror')
       for(const c of before.primary){
         assert(c.hit&&c.edgeHit&&c.w>=47.9&&c.h>=47.9,'primary target inaccessible '+JSON.stringify(c))
         assert(c.x>=left+7&&c.y>=top+7&&c.right<=width-right-7&&c.bottom<=height-bottom-7,'primary outside safe margins '+JSON.stringify(c))
       }
       const dx=before.scroll[0]-before.client[0],dy=before.scroll[1]-before.client[1]
       assert.equal(new Set(before.controls.map(c=>c.code)).size,before.controls.length,'duplicate actions')
       for(const c of before.controls)assert(c.w>=47.9&&c.h>=47.9,'undersized secondary '+JSON.stringify(c))
       if(dx>1||dy>1){
         overflowCases++
         const horizontal=dx>dy,axis=horizontal?'x':'y',start=before.controls.findLast(c=>c.hit)
         assert(start,'no visible secondary action')
         // Start on a real button, not the sheet's gap; a native swipe should
         // make the clipped end reachable without firing the initial action.
         const p=[start.x+start.w/2,start.y+start.h/2],end=[...p]
         end[horizontal?0:1]-=Math.max(45,(horizontal?before.sheet.w:before.sheet.h)*.45)
         if(end[horizontal?0:1]<3)end[horizontal?0:1]=3
         await touch('touchStart',[[...p,102]])
         for(let i=1;i<=6;i++)await touch('touchMove',[[p[0]+(end[0]-p[0])*i/6,p[1]+(end[1]-p[1])*i/6,102]])
         await touch('touchEnd')
         await page.waitForTimeout(250)
         const after=await measure(),actions=await drain()
         console.log('OVERFLOW swipe',JSON.stringify({name,axis,before,after,actions,start:p,end}))
         assert(after.offset[horizontal?0:1]>before.offset[horizontal?0:1]+1,'native swipe did not scroll overflowing sheet')
         assert.deepEqual(actions.edges,[],'swipe activated secondary action')
         assert.deepEqual(actions.held,[],'swipe left action latched')
         const last=after.controls.at(-1)
         assert(last.hit&&last.x>=after.sheet.x-1&&last.y>=after.sheet.y-1&&last.right<=after.sheet.right+1&&last.bottom<=after.sheet.bottom+1,'last secondary action not fully reachable after native swipe')
       }else{
         normal++
         for(const c of before.controls){
           assert(c.hit&&c.edgeHit,'no overflow but secondary target partly unreachable: '+JSON.stringify(c))
           assert(c.x>=left+7&&c.y>=top+7&&c.right<=width-right-7&&c.bottom<=height-bottom-7,'secondary outside safe margins '+JSON.stringify(c))
           await tap([c.x+c.w/2,c.y+c.h/2])
           const a=await drain()
           assert.deepEqual(a.held,[])
           assert.deepEqual(a.edges.map(e=>e.slice(0,2)),[[c.code,'down'],[c.code,'up']],'native tap did not produce exactly one action pair')
         }
       }
       // Close via another native contact while a secondary button is held.
       const hit=(await measure()).controls.find(c=>c.hit);assert(hit)
       const mp=await boxCenter(more)
       await touch('touchStart',[[hit.x+hit.w/2,hit.y+hit.h/2,103]])
       await touch('touchStart',[[hit.x+hit.w/2,hit.y+hit.h/2,103],[...mp,104]])
       await touch('touchEnd',[[hit.x+hit.w/2,hit.y+hit.h/2,103]])
       await touch('touchEnd')
       assert.equal(await page.locator(more).getAttribute('aria-expanded'),'false')
       const a=await drain();assert.deepEqual(a.held,[],'collapse left held action')
       assert.deepEqual(a.edges.map(e=>e.slice(0,2)),[[hit.code,'down'],[hit.code,'up']])
       console.log('PASS',name,'offset capacity',dx,dy,'all secondary hits and collapse')
     }catch(e){
       const d=await measure().catch(()=>null)
       failures.push({name,error:e.message,d})
       console.error('FAIL',name,e.message,JSON.stringify(d))
       if(process.env.H08_CAPTURE_DIR){await mkdir(process.env.H08_CAPTURE_DIR,{recursive:true});await page.screenshot({path:process.env.H08_CAPTURE_DIR+'/'+name+'.png'}).catch(()=>{})}
       await touch('touchCancel').catch(()=>{})
       await page.evaluate(()=>{nova.update.clear();nova.edges.length=0})
     }
   }
   assert.deepEqual(errors,[])
   await page.close()
 }
 console.log(JSON.stringify({layouts,normal,overflowCases,failures},null,2))
 if(failures.length)process.exitCode=1
}finally{await browser?.close();await server.close()}
