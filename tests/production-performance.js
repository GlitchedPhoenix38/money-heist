// Actual production build nested-path/desktop browser soak with local diagnostics.
// No developer globals, no suppressed renderer, no synthetic game state.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {server} from './static.js'
const seconds=Number(process.env.PERF_SECONDS||75)
let browser
try{
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 const page=await browser.newPage({viewport:{width:960,height:540}})
 page.setDefaultTimeout(180000)
 const errors=[],failed=[],external=[]
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push(r.url()))
 page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:')&&!r.url().startsWith('data:'))external.push(r.url())})
 await page.goto('http://127.0.0.1:'+server.address().port+'/games/meridian/?benchmark')
 await page.getByRole('button',{name:'Play story',exact:true}).click()
 await page.locator('#tutorialInstruction').waitFor()
 await page.keyboard.press('ArrowLeft')
 await page.waitForFunction(()=>document.querySelector('#objective small').textContent.includes('2 / 5'),null,{timeout:120000,polling:500})
 console.log('Actual production tutorial input passed; rendering for '+seconds+'s')
 await page.waitForTimeout(seconds*1000)
 const report=await page.evaluate(()=>({benchmark:document.querySelector('#performanceStats')?.textContent,draws:Number(document.querySelector('#gameRoot>canvas').dataset.draws),width:document.querySelector('#gameRoot>canvas').width,loaded:document.querySelector('#load').hidden,devHook:!!window.qa}))
 assert(report.loaded&&report.draws>0&&!report.devHook)
 assert.match(report.benchmark,/FPS/);assert.match(report.benchmark,/SwiftShader|GPU|renderer/i)
 assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);assert.deepEqual(external,[])
 console.log(JSON.stringify(report,null,2))
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve))}
