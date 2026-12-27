import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0}})
await server.listen()
const url='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 for(const pledge of ['public','crew']){
 const context=await browser.newContext({viewport:{width:1280,height:800}})
 await context.addInitScript(()=>{if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.6,adaptive:0,shadow:0,density:0,volume:0}))})
 const page=await context.newPage();page.setDefaultTimeout(30000)
 page.on('pageerror',e=>{errors.push(e.message);console.log('pageerror',e.message)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log('error',m.text().slice(0,500))}})
 await page.goto(url)
 await page.getByRole('button',{name:'The Flood Dividend (Preview)',exact:true}).click()
 await page.getByRole('button',{name:'Begin story',exact:true}).waitFor()
 const ui=page.locator('.flood-ui')
 const state=()=>ui.evaluate(e=>({beat:e.dataset.beat,x:+e.dataset.x,z:+e.dataset.z,chapter:e.dataset.chapter}))
 console.log('initial',await state())
 await page.getByRole('button',{name:'Begin story',exact:true}).click()
 const walk=async(x,z,tol=.55)=>{
   let prev,stuck=0
   for(let i=0;i<100;i++){
     const q=await state(),dx=x-q.x,dz=z-q.z
     if(Math.hypot(dx,dz)<tol)return
     const keys=[];if(Math.abs(dx)>.24)keys.push(dx<0?'a':'d');if(Math.abs(dz)>.24)keys.push(dz<0?'w':'s')
     for(const k of keys)await page.keyboard.down(k)
     await page.waitForTimeout(Math.min(220,Math.max(50,Math.hypot(dx,dz)*120)))
     for(const k of keys)await page.keyboard.up(k)
     if(prev&&Math.hypot(q.x-prev.x,q.z-prev.z)<.035)stuck++;else stuck=0
     prev=q;if(stuck>7)throw Error('blocked '+JSON.stringify({q,x,z}))
   }
   throw Error('walk timeout '+JSON.stringify({q:await state(),x,z}))
 }
 const click=label=>page.getByRole('button',{name:label,exact:true}).click()
 const choose=async label=>{await page.getByRole('button',{name:label,exact:true}).focus();await page.keyboard.press('Enter')}
 const interact=async(label,next)=>{
  await page.locator('.flood-interact button:enabled').waitFor()
  await page.keyboard.press('e')
  if(label)await choose(label)
  await page.waitForFunction(next=>{const x=document.querySelector('.flood-ui');return x.dataset.beat===next&&x.dataset.busy==='false'},next)
  await page.getByText('Checkpoint saved',{exact:true}).waitFor()
  console.log('advanced',await state())
 }
 // Native keyboard focus is contained inside the intro dialog, then
 // Escape can pause/resume world input without changing the checkpoint.
 await page.keyboard.press('Escape');await page.getByRole('button',{name:'Resume',exact:true}).waitFor()
 await page.keyboard.press('Shift+Tab');assert.equal(await page.locator(':focus').innerText(),'Return to legacy Meridian')
 await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').innerText(),'Resume')
 await page.keyboard.press('Escape');await page.locator('.flood-dialog').waitFor({state:'hidden'})
 await walk(0,5.3);await walk(-3.7,5.5,1)
 await page.keyboard.press('e');await page.getByRole('button',{name:'Read the list',exact:true}).waitFor()
 await page.keyboard.press('Escape');await page.locator('.flood-dialog').waitFor({state:'hidden'})
 assert.equal((await state()).beat,'claim')
 await interact('Read the list','ivo')
 await page.reload();await click('Continue story');console.log('reload',await state())
 // Checkpoint reload respawns at the next authored objective.
 await interact('I will help first.','rescue-kit')
 await walk(0,-3.1);await walk(-6.6,-3.1,1);await interact(null,'rescue-delivery')
 await walk(-5,-6);await walk(-5.5,-10,1);await interact(null,'tamsin')
 await page.reload();await click('Continue story')
 assert.equal(await ui.getAttribute('data-supply'),'-6.20,0.90,-11.25','delivered supplies persist visually after reload')
 await walk(-3.7,-10.8,1);await interact('You have my word.','pledge')
 await walk(0,-10);await walk(4.05,-10.8,1);await interact(pledge==='public'?'Public issue first':'Guarantee the crew a share first',pledge+'-reply')
 // Automatic reply dialog.
 await choose(pledge==='public'?'We will tell them the truth.':'I understand.')
 await page.waitForFunction(()=>document.querySelector('.flood-ui').dataset.beat==='drill-start')
 console.log('advanced',await state())
 await walk(3,-6);await walk(4.9,-5.6,1);await interact('Start the rehearsal','drill-stop')
 await page.keyboard.press('e');assert.equal((await state()).beat,'drill-stop','early stop does not skip the call')
 await page.waitForTimeout(3000);await interact(null,'rooftop')
 await walk(0,-17.2,1);await interact('Continue to the ferry','ferry-arrival')
 await page.reload();await click('Continue story');console.log('ferry reload',await state())
 await walk(0,-26.5,1);await interact('End preview','ended')
 assert.match(await page.locator('.flood-dialog').innerText(),new RegExp(pledge+'-first promise'))
 await page.reload();await page.getByText('PREVIEW COMPLETE',{exact:true}).waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS full '+pledge+' route, keyboard modal/pause, persistent supplies and checkpoint reloads')
 await context.close()
 }
}finally{await browser.close();await server.close()}
