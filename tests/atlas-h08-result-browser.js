// Real rendered menu/route resolver with synthetic result data (no WebGL).
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const html=(await readFile(new URL('../index.html',import.meta.url),'utf8')).replace(/<script type="module"[^>]*><\/script>/,'').replace('./src/ui/style.css','/src/ui/style.css')
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{name:'result-ui-fixture',configureServer(s){s.middlewares.use('/__h08_result',(_req,res)=>{res.setHeader('Content-Type','text/html');res.end(html)})}}]})
let browser
try{
 await server.listen()
 browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),args:['--no-zygote','--mute-audio']})
 for(const [width,height,textScale,hasTouch] of [[568,320,100,true],[568,320,200,true],[844,390,200,true],[1280,720,200,false]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch,isMobile:hasTouch,deviceScaleFactor:1,reducedMotion:'reduce'})
  page.setDefaultTimeout(12000)
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  try{
   await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/__h08_result')
   await page.evaluate(async({textScale,hasTouch})=>{
    const {menu}=await import('/src/ui/menu.js'),{defaultSettings}=await import('/src/settings.js'),{definitions}=await import('/src/missions/definitions.js')
    await import('/src/ui/touch.css')
    await import('/src/missions/mission.css')
    const root=document.querySelector('#gameRoot');document.querySelector('#load').hidden=true
    if(hasTouch)for(const [side,n] of [['top',6],['bottom',12],['left',24],['right',16]])root.style.setProperty('--safe-'+side,n+'px')
    const cfg={...defaultSettings(0),textScale,leftHanded:1,fx:0}
    const calls=[];const run={def:definitions[0],data:{level:1,elapsed:165.7,arcade:42},saveStatus:'saved',recoveryPending:false,saved:true,best:999999}
    const mission={run,entries:[],score:{total:1234567,rating:'EXCELLENT',loot:123456,count:12,required:12,opts:11,optional:12},continuous:false,replaying:false,archive:{completed:12,rows:[{title:'Meridian',status:'Complete',original:'Original route',best:999999,outcomes:['All clues recorded']}],epilogue:'End of the synthetic campaign.'},lastAward:32,rewards:{tokens:64},
      startStory:level=>calls.push(['story',level]),launch:(intent,opts)=>calls.push([intent,opts.difficulty]),retry:restart=>calls.push([restart?'restart':'retry']),hasResume:false}
    const ui=menu(cfg,page=>calls.push(['page',page]),{start(){},click(){}},()=>{},{ending:''},mission,{}, {visit:()=>calls.push(['hub'])})
    window.qa={ui,mission,calls,scenario(kind){
      calls.length=0
      const complete=kind==='final'
      run.def=complete?definitions.at(-1):definitions[0]
      run.saveStatus=kind==='protected'?'protected':'saved'
      run.saved=kind!=='restart'
      run.recoveryPending=kind==='protected'
      mission.entries=definitions.map((def,i)=>({def,best:complete||i===0?999999:0,available:true,saved:false}))
      ui.show(kind==='retry'||kind==='restart'?'Mission failed':'Mission completed')
      calls.length=0
    }}
   },{textScale,hasTouch})
   const scenario=kind=>page.evaluate(k=>qa.scenario(k),kind)
   const button=label=>page.getByRole('button',{name:label,exact:true})
   const hit=async loc=>loc.evaluate(e=>{
     const r=e.getBoundingClientRect(),root=document.querySelector('#gameRoot'),s=getComputedStyle(root)
     const top=parseFloat(s.getPropertyValue('--safe-top'))||0,bottom=parseFloat(s.getPropertyValue('--safe-bottom'))||0,left=parseFloat(s.getPropertyValue('--safe-left'))||0,right=parseFloat(s.getPropertyValue('--safe-right'))||0
     return {w:r.width,h:r.height,x:r.left,y:r.top,r:r.right,b:r.bottom,inset:[top,bottom,left,right],onscreen:r.x>=left&&r.y>=top&&r.right<=innerWidth-right+1&&r.bottom<=innerHeight-bottom+1,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
   })
   const first=async(label)=>{
     const loc=button(label);assert.equal(await loc.count(),1,label)
     let g=await hit(loc)
     assert(g.w>=47.9&&g.h>=47.9&&g.onscreen&&g.hit,label+' must be initially reachable '+JSON.stringify(g))
     assert(await loc.evaluate(e=>e===document.activeElement),'primary focus '+label)
     return loc
   }
   const activate=async loc=>hasTouch?loc.tap():loc.click()
   await scenario('next')
   const primary=await first('Continue story')
   const recap=page.locator('.resultRecap')
   assert.equal(await recap.count(),1,'independent resultRecap')
   const summary=recap.locator('summary')
   await summary.scrollIntoViewIfNeeded()
   let summaryRect=await hit(summary)
   assert(summaryRect.onscreen&&summaryRect.hit&&summaryRect.h>=47.9,'recap summary clipped or occluded: '+JSON.stringify(summaryRect))
   await activate(summary)
   assert(await recap.locator('details').evaluate(e=>e.open))
   const last=recap.locator('.row').filter({hasText:'Personal best'});assert.equal(await last.count(),1)
   await last.scrollIntoViewIfNeeded()
   const lastRect=await hit(last)
   assert(lastRect.onscreen&&lastRect.hit,'last recap row cannot be fully scrolled into safe viewport '+JSON.stringify(lastRect))
   // Scroll within the recap to its last content; the route action remains a genuine target.
   await recap.evaluate(e=>{e.scrollTop=e.scrollHeight;const d=e.querySelector('details');d.scrollTop=d.scrollHeight})
   let g=await hit(primary)
   if(!g.hit)console.log(await page.evaluate(()=>{const box=sel=>{const e=document.querySelector(sel);return {rect:e.getBoundingClientRect().toJSON(),client:e.clientHeight,scroll:e.scrollHeight,top:e.scrollTop,overflow:getComputedStyle(e).overflow,flex:getComputedStyle(e).flex,position:getComputedStyle(e).position}};const r=document.querySelector('.resultActions button.primary').getBoundingClientRect();return {main:box('main'),nav:box('nav.results'),actions:box('.resultActions'),recap:box('.resultRecap'),details:box('.resultRecap details'),center:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.outerHTML.slice(0,300)}}))
   assert(g.onscreen&&g.hit,'recap displaced primary '+JSON.stringify(g))
   await activate(primary)
   assert.deepEqual(await page.evaluate(()=>qa.calls),[['story',1]])
   // Other route actions remain reachable and route exactly once.
   await scenario('next')
   const replay=button('Replay mission');await replay.scrollIntoViewIfNeeded();assert((await hit(replay)).hit);await activate(replay)
   assert.deepEqual(await page.evaluate(()=>qa.calls),[['replay',1]])
   await scenario('final')
   const epilogue=await first('View epilogue');await activate(epilogue)
   assert.match(await page.locator('nav').innerText(),/End of the synthetic campaign/)
   assert.deepEqual(await page.evaluate(()=>qa.calls),[['page','Campaign archive']])
   await scenario('retry')
   const retry=await first('Retry checkpoint');await activate(retry)
   assert.deepEqual(await page.evaluate(()=>qa.calls),[['retry']])
   await scenario('restart')
   const restart=await first('Restart mission');await activate(restart)
   assert.deepEqual(await page.evaluate(()=>qa.calls),[['restart']])
   // Protected completion must not expose advance/replay that could lose data.
   await scenario('protected')
   const menuButton=await first('Main menu')
   assert.equal(await button('Continue story').count(),0)
   assert.equal(await button('Replay mission').count(),0)
   assert.match(await page.locator('nav').innerText(),/Completion recovery pending/i)
   await activate(menuButton)
   assert.deepEqual(await page.evaluate(()=>qa.calls),[['page','Home']])
   assert.deepEqual(errors,[])
   console.log('PASS result initial sticky action/hit-testing, recap, exact advance/replay/epilogue/retry/restart/protected routes:',width,height,textScale)
  }finally{await page.close()}
 }
}finally{await browser?.close();await server.close()}
