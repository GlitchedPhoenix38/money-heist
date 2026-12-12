import {chromium} from 'playwright-core'
const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',e=>console.log(e.message));page.on('console',m=>console.log(m.type(),m.text().slice(0,1300)))
try{
await page.goto('http://127.0.0.1:5197/?test')
await page.waitForFunction(()=>window.qa,{},{timeout:20000})
await page.waitForTimeout(700)
console.log(await page.evaluate(()=>[qa.v.gpu,qa.cfg,qa.hero.p]))
await page.screenshot({path:'docs/menu.jpg'})
await page.getByText('Free exploration',{exact:true}).click()
await page.waitForTimeout(650)
await page.screenshot({path:'docs/outside.jpg'})
console.log(await page.evaluate(()=>[qa.state,qa.hero.p,qa.hero.ground]))
}finally{await browser.close()}