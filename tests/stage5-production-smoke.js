// Small built-artifact smoke; use npm run build first.
import {chromium} from 'playwright-core'
import {server} from './static.js'
import assert from 'node:assert/strict'
const args=process.env.PROFILE_SW==='1'?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote']:[]
const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
const page=await browser.newPage({viewport:{width:640,height:440}})
page.setDefaultTimeout(process.env.PROFILE_SW==='1'?120000:60000)
// Software rendering is a bounded compatibility smoke, not GPU performance.
if(process.env.PROFILE_SW==='1')await page.addInitScript(()=>localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.5,adaptive:0,volume:0,density:0,shadow:0})))
const origin='http://127.0.0.1:'+server.address().port
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
page.on('requestfailed',r=>errors.push(r.url()))
page.on('request',r=>{if(!r.url().startsWith(origin+'/')&&!/^(data:|blob:)/.test(r.url()))errors.push(r.url())})
const click=name=>page.getByRole('button',{name,exact:true}).click()
try{
 // Deliberately request the development-test query on a production subdirectory.
 await page.goto(origin+'/games/meridian/?test')
 await page.getByRole('button',{name:'Free exploration',exact:true}).waitFor()
 assert(await page.evaluate(()=>!window.qa&&document.querySelector('#load').hidden))
 await click('Free exploration')
 await page.locator('#hud').waitFor()
 await page.keyboard.press('Escape');await click('Main menu')
 await click('Play mission');await click('Start mission')
 await page.locator('#film[data-film="briefing"]').waitFor()
 await page.keyboard.press('Space')
 await page.locator('#film[data-film="arrival"]').waitFor()
 await page.keyboard.press('Space')
 await page.waitForFunction(()=>document.querySelector('#film').hidden&&!document.querySelector('#hud').hidden)
 await page.keyboard.press('Escape');await click('Main menu')
 await click('Continue')
 await page.locator('#hud').waitFor()
 assert.deepEqual(errors,[])
 console.log('Built subdirectory: assets, exploration, mission start/skip/continue, no QA and no external requests passed')
}finally{
 console.log('Production smoke errors:',errors)
 await browser.close();server.close()
}
