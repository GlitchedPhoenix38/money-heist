// Real conversation, journal and challenge UI with measured safe insets.
// This fixture verifies rendered DOM and native taps, not WebGL performance.
import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const html=(await readFile(new URL('../index.html',import.meta.url),'utf8')).replace(/<script type="module"[^>]*><\/script>/,'')
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{
 name:'h08-modal-fixture',configureServer(s){s.middlewares.use('/__h08_modal',(_req,res)=>{res.setHeader('Content-Type','text/html');res.end(html)})}
}]})
let browser
try{
 await server.listen()
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-zygote']}:{channel:'chrome'})
 const base='http://127.0.0.1:'+server.httpServer.address().port+'/__h08_modal'
 for(const [w,h,mobile] of [[568,320,true],[780,390,true],[844,390,true],[1280,720,false]]){
  const page=await browser.newPage({viewport:{width:w,height:h},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?2:1})
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  try{
   await page.goto(base)
   await page.evaluate(async({mobile})=>{
    await import('/src/ui/social.css');await import('/src/ui/fieldBook.css');await import('/src/ui/lattice.css');await import('/src/missions/mission.css')
    const {social}=await import('/src/interactions/social.js'),{challenge}=await import('/src/missions/challenge.js'),{sunriseStudy}=await import('/src/interactions/sunriseStudy.js')
    const root=document.querySelector('#gameRoot');document.querySelector('#load').hidden=true;document.body.className='play'
    if(mobile)for(const [side,n] of [['top',6],['bottom',12],['left',24],['right',16]])root.style.setProperty('--safe-'+side,n+'px')
    const actor={d:{id:'h08-test',name:'Mira of Meridian',role:'Archivist',line:'These old records belong to everyone. Read the letter carefully before choosing how to restore the archive together.',choices:[['What happened in the gallery?','The artists left their descriptions safely in the archive.'],['Which memory should we preserve?','Choose the one that keeps the whole story intact.'],['Can I read the other record?','Yes, you can return to the field notes.']]}}
    const audio={click(){},chime(){},line(){}},crowd={nearest:()=>actor,speak(){},photo:()=> 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs='}
    window.soc=social(crowd,audio,()=>{},sunriseStudy(()=>3))
    window.openSpeech=()=>{soc.scan({x:1000,y:0,z:1000},{prompt:document.querySelector('#prompt')},0);return soc.open()}
    window.openJournal=()=>soc.journal({routes:Array.from({length:6},(_,i)=>({title:'Archive entry '+(i+1)+' · Long record description',id:String(i),steps:[1,2]})),unlocked:()=>true,count:()=>0,choose(){},record:()=>'',trial(){},rewards:()=>[]})
    window.challengeUI=challenge(audio,()=>{})
    window.addEventListener('keydown',e=>{if(soc.opened)soc.key(e);else if(challengeUI.open)challengeUI.key(e)})
   },{mobile})
   const tap=async b=>{await b.scrollIntoViewIfNeeded();const hit=await b.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))});assert(hit,'unreachable button');if(mobile)await b.tap();else await b.click()}
   const measure=async(selector,expectedScale)=>{
    const result=await page.locator(selector).evaluate((el,{mobile,expectedScale})=>{
     const box=el.getBoundingClientRect(),checks=[...el.querySelectorAll('button:not([hidden])')].map(e=>{const r=e.getBoundingClientRect();return {text:e.textContent.trim(),width:r.width,height:r.height}})
     const text=el.querySelector('p')
     return {box:{x:box.x,y:box.y,right:box.right,bottom:box.bottom},width:innerWidth,height:innerHeight,overflow:el.scrollWidth-el.clientWidth,
      font:text?parseFloat(getComputedStyle(text).fontSize):null,checks,
      gaps:[...el.querySelectorAll('.answers,.commands,.levels,.tiles')].map(e=>parseFloat(getComputedStyle(e).gap)||0),expectedScale}
    },{mobile,expectedScale})
    assert(result.box.x>=(mobile?32:-1)&&result.box.y>=(mobile?14:-1)&&result.box.right<=w-(mobile?24:0)+1&&result.box.bottom<=h-(mobile?20:0)+1,JSON.stringify(result))
    assert(result.overflow<=1,'horizontal overflow: '+JSON.stringify(result))
    assert(result.checks.every(b=>b.width>=47.9&&b.height>=47.9),JSON.stringify(result.checks))
    assert(result.gaps.every(g=>g>=7.9),'gap below 8px: '+JSON.stringify(result))
    if(result.font!==null)assert(result.font>=14*expectedScale-.1,'text scale not applied')
    return result
   }
   for(const scale of [1,2]){
    await page.evaluate(scale=>document.querySelector('#gameRoot').style.setProperty('--ui-text-scale',String(scale)),scale)
    assert(await page.evaluate(()=>openSpeech()))
    await measure('#social .speech',scale)
    await tap(page.getByRole('button',{name:/What happened in the gallery/}))
    assert.match(await page.locator('#social p').innerText(),/artists left/)
    await tap(page.getByRole('button',{name:'Continue',exact:true}))
    await tap(page.getByRole('button',{name:'Leave',exact:true}))
    assert(await page.locator('#social').isHidden())
    await page.evaluate(()=>openJournal())
    await measure('#social .fieldBook',scale)
    const exit=page.locator('#social .answers button').last()
    await tap(exit)
    assert(await page.locator('#social').isHidden())
    assert(await page.evaluate(()=>soc.openStudy()))
    await measure('#social .study',scale)
    const grid=await page.locator('.studyBoard').evaluate(el=>[...el.children].map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom}}))
    for(let row=0;row<3;row++)for(let col=0;col<3;col++){
      const a=grid[row*3+col];if(col<2)assert(grid[row*3+col+1].x-a.right>=7.9,'mosaic horizontal gap');if(row<2)assert(grid[(row+1)*3+col].y-a.bottom>=7.9,'mosaic vertical gap')
    }
    await tap(page.locator('.studyTile').first())
    await tap(page.getByRole('button',{name:'Exit study',exact:true}))
    assert(await page.locator('#social').isHidden())
    await page.evaluate(()=>challengeUI.show('prism',2,4,false))
    await measure('#challenge .prism',scale)
    await tap(page.getByRole('button',{name:'Exit',exact:true}))
    assert(await page.locator('#challenge').isHidden())
   }
   assert.deepEqual(errors,[])
   console.log('PASS actual modal speech/response/leave, journal, mosaic & puzzle exit; 48px/8px, safe fit, 100/200%:',w,h)
  }finally{await page.close()}
 }
}finally{await browser?.close();await server.close()}
