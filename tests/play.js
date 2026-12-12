import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage({viewport:{width:1280,height:720}})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
const check=()=>page.evaluate(()=>[qa.state,...qa.hero.p.toArray().map(x=>+x.toFixed(2)),qa.hero.ground,qa.hero.crouch,qa.hero.stamina.toFixed(2),qa.camera.yaw,document.querySelector('#place').textContent])
const snap=async name=>{console.log(name,await check());await page.screenshot({path:'docs/'+name+'.jpg',quality:91})}
const click=name=>page.getByRole('button',{name,exact:true}).click()
const key=k=>page.keyboard.press(k)
const wait=t=>page.waitForTimeout(t)
const go=async (k,t)=>{await page.keyboard.down(k);await wait(t);await page.keyboard.up(k)}
const until=async (k,fn)=>{await page.keyboard.down(k);try{await page.waitForFunction(fn,null,{timeout:15000})}finally{await page.keyboard.up(k)}}
try{
await page.goto('http://127.0.0.1:5197/?test')
await page.waitForFunction(()=>window.qa)
await snap('menu')
for(let name of ['Controls','Credits','Settings']){
 await click(name)
 if(name==='Settings'){
  for(let q of [0,1,3,2]){await page.locator('select').first().selectOption(String(q));await wait(200)}
 }
 await click('Back')
}
await click('Free exploration');await wait(430);await snap('outside')
await page.keyboard.down('c');await wait(450);assert((await check())[5]);await snap('crouch');await page.keyboard.up('c')
await wait(210);await key('Space');await wait(250);assert((await check())[2]>.23);await snap('jump')
await wait(950);assert((await check())[4])
await page.keyboard.down('Shift');await until('w',()=>qa.hero.p.z<.59);await page.keyboard.up('Shift')
await go('w',450);await wait(210);await snap('closed')
assert((await check())[3]>.35)
await go('s',430);await wait(200);await key('e');await wait(850)
await until('w',()=>qa.hero.p.z<-4.3);await wait(260);await snap('atrium')
await until('w',()=>qa.hero.p.z<-14);await wait(260);await snap('stairs')
await until('w',()=>qa.hero.p.z<-28);await wait(360);await snap('vault')
await until('w',()=>qa.hero.p.z<-34.5)
await go('d',1100);await key('e');await wait(220);await snap('gold')
await until('a',()=>qa.hero.p.x<.26);await wait(300)
await page.keyboard.down('Shift');await until('s',()=>qa.hero.p.z>1);await page.keyboard.up('Shift')
await wait(300);await key('e');await wait(850);console.log('return',await check(),await page.evaluate(()=>qa.panels[0].g.position.x))
await key('Escape');await wait(300);await click('Restart');await wait(430)
assert(Math.abs((await check())[3]-10)<.1)
await page.mouse.move(100,200);await page.mouse.move(690,250,{steps:12});await wait(500);await snap('square')
assert(Math.abs((await check())[7])>.1)
await key('Escape');await wait(200);await click('Resume');await wait(400)
// Place at known inspection points in development only, then drive into walls.
for(const [x,z,label] of [[9,-17,'Boardroom'],[-9,-17,'Private Offices'],[9,-27,'Storage'],[-9,-27,'Maintenance']]){
 await page.evaluate(([x,z])=>{qa.camera.reset();qa.hero.p.set(x,.03,z);qa.phys.reset(qa.hero.p)},[x,z])
 await wait(450)
 assert.equal((await check())[8],label)
 if(x===9&&z===-17)await snap('office')
}
await page.evaluate(()=>{qa.hero.p.set(6,.03,-28);qa.phys.reset(qa.hero.p);qa.camera.reset()})
await page.keyboard.down('Alt');await go('w',480);await page.keyboard.up('Alt')
console.log('walk',await check());assert((await check())[3]<-28.33)
await go('w',1100);await wait(200);assert((await check())[3]>-30)
await page.evaluate(()=>qa.camera.look(Math.PI/.002,0,1));await wait(350)
const cameraZ=await page.evaluate(()=>qa.v.camera.position.z)
console.log('wall camera',cameraZ);assert(cameraZ>-30)
await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await click('Main menu')
console.log('Final',await check())
}finally{console.log('errors',errors.slice(0,3),await check().catch(()=>null));await browser.close()}
assert.equal(errors.length,0)