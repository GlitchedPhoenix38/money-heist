import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addInitScript(()=>{
  const WebAudio=window.AudioContext
  window.AudioContext=class extends WebAudio{constructor(){super();window.testAudio=this}}
 })
 await p.goto('http://127.0.0.1:5197/?test')
 const click=name=>p.getByRole('button',{name,exact:true}).click()
 await click('Settings')
 for(let i=0;i<4;i++)await p.locator('input[type=range]').nth(i).press('ArrowLeft')
 await p.locator('select').nth(1).selectOption('1')
 await p.locator('input[type=checkbox]').click()
 await p.waitForFunction(()=>!!document.fullscreenElement)
 await p.locator('input[type=checkbox]').click()
 await p.waitForFunction(()=>!document.fullscreenElement)
 await p.setViewportSize({width:1070,height:630})
 await p.waitForTimeout(300)
 const cfg=await p.evaluate(()=>[qa.cfg,document.querySelector('canvas').width])
 console.log('settings',cfg)
 assert.equal(cfg[0].shadow,1);assert.equal(cfg[1],Math.floor(1070*cfg[0].scale))
 await click('Back');await click('Free exploration')
 await p.waitForFunction(()=>testAudio.state==='running')
 console.log('pointer lock',await p.evaluate(()=>!!document.pointerLockElement))
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>testAudio.state==='suspended')
 await click('Settings');await click('Back');await click('Resume')
 await p.waitForFunction(()=>testAudio.state==='running')
 await p.reload();await p.waitForFunction(()=>window.qa)
 assert.deepEqual(await p.evaluate(()=>qa.cfg),cfg[0])
 console.log('Audio, pause, fullscreen, resizing and settings persistence verified',errors)
 assert.equal(errors.length,0)
}finally{await b.close()}