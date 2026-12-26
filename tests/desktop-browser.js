import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser
try{
 await server.listen()
 const url='http://127.0.0.1:'+server.httpServer.address().port
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 const phone=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148'})
 await phone.goto(url)
 await phone.getByText('The Grand Heist is a PC game.',{exact:false}).waitFor()
 assert.equal(await phone.locator('canvas,#touchPad,#rotationNotice').count(),0)
 assert.equal(await phone.locator('main').isVisible(),false)
 await phone.setViewportSize({width:844,height:390})
 assert.equal(await phone.locator('canvas,#touchPad,#rotationNotice').count(),0)
 assert.equal(await phone.locator('main').isVisible(),false)
 console.log('PASS phone portrait and landscape excluded before WebGL allocation or mobile HUD creation')
 await phone.close()
}finally{await browser?.close();await server.close()}
