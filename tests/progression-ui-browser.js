// Lightweight real UI/CSS fixture: landscape touch and desktop records/journal.
// No WebGL scene or gameplay completion is implied by this test.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {mkdir} from 'node:fs/promises'

const fixture='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><link rel="stylesheet" href="/src/ui/style.css"><main><div id="logo"></div><h1></h1><nav></nav><footer></footer></main><div id="hud" hidden></div>'
const server=await createServer({server:{host:'127.0.0.1',port:5198,strictPort:false},plugins:[{
 name:'records-ui-fixture',configureServer(s){s.middlewares.use('/__records_ui',(req,res)=>{res.setHeader('Content-Type','text/html');res.end(fixture)})}
}]})
let browser
try{
 await server.listen()
 const origin='http://127.0.0.1:'+server.httpServer.address().port
 const args=['--mute-audio',...(process.env.PROFILE_SW==='1'?['--no-zygote']:[])]
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
 for(const mobile of [false,true]){
   const page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1})
   page.setDefaultTimeout(15000)
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await page.goto(origin+'/__records_ui')
   await page.evaluate(async()=>{
     const {menu}=await import('/src/ui/menu.js')
     const {foundryRecords}=await import('/src/training/records.js')
     const {assignments}=await import('/src/missions/assignments.js')
     const {social}=await import('/src/interactions/social.js')
     await import('/src/ui/touch.css');await import('/src/ui/fieldBook.css');await import('/src/ui/social.css')
     const audio={start(){},click(){}},cfg={difficulty:1,count:0}
     const records=foundryRecords()
     for(const [mode,score,time,wave] of [['training',1250,35.8,1],['survival',4725,134.2,3]]){
       records.begin(mode,1,0);records.finish({ending:'Training complete',remaining:0,hp:77,score,time},wave)
     }
     const book=assignments();book.trial();book.inspect('square-sun');book.tick(18.2)
     for(const id of ['proof','ledger','atrium-rings','meridian-seal'])book.inspect(id)
     window.ui=menu(cfg,()=>{},audio,()=>{},{ending:''},{active:false,run:{saved:false}},foundryRecords())
     window.chat=social({},audio,opened=>{document.querySelector('main').hidden=opened})
     window.openJournal=()=>chat.journal(assignments())
     ui.show('Training')
   })
   const summary=()=>page.locator('.foundryRecords').innerText()
   assert.match(await summary(),/Training best\s+1,250 pts · fastest 00:35\.8/)
   assert.match(await summary(),/Survival best\s+4,725 pts · fastest 02:14\.2/)
   assert(await page.evaluate(()=>{const nav=document.querySelector('nav');return nav.scrollWidth<=nav.clientWidth+1}))
   await page.getByRole('button',{name:'Survival · 3 waves',exact:true}).scrollIntoViewIfNeeded()
   assert(await page.getByRole('button',{name:'Survival · 3 waves',exact:true}).isVisible())
   const capture=async name=>{
     if(!process.env.QA_CAPTURE_DIR)return
     await mkdir(process.env.QA_CAPTURE_DIR,{recursive:true})
     await page.screenshot({path:process.env.QA_CAPTURE_DIR+'/'+(mobile?'touch':'desktop')+'-'+name+'.png'})
   }
   await capture('records')
   await page.locator('select').first().selectOption('0')
   assert.match(await summary(),/Training best\s+No completed run/)
   await page.evaluate(()=>openJournal())
   const relay=page.getByRole('button',{name:'Meridian relay · Best 18.2 s',exact:true})
   await relay.waitFor()
   await capture('relay')
   if(mobile)await relay.tap();else await relay.click()
   assert(await page.locator('#social').isHidden())
   assert.deepEqual(errors,[])
   await page.close()
   console.log('Records filtering, scrollable actions and persisted relay label passed',mobile?'landscape touch':'desktop')
 }
}finally{try{await browser?.close()}finally{await server.close()}}
