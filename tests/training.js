import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'

const browser=await chromium.launch({channel:'chrome'})
const p=await browser.newPage({viewport:{width:1440,height:810}})
const report={chrome:browser.version(),errors:[],sessions:[]}
p.on('pageerror',e=>{console.error(e);report.errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
const key=k=>p.keyboard.press(k),click=name=>p.getByRole('button',{name,exact:true}).click({timeout:9000})
const wait=t=>p.waitForTimeout(t),until=(fn,t=7000)=>p.waitForFunction(fn,null,{timeout:t})
const snap=async name=>{await p.screenshot({path:'docs/stage3/'+name+'.jpg',quality:94})}
const right={button:'right'}
const read=()=>p.evaluate(()=>{
 const {sim:s,hero,v,camera}=qa
 return {state:qa.state,time:s.time,level:s.level?.name,hp:s.hp,score:s.score,units:s.remaining,aim:s.aim,
 slot:s.slot,ammo:s.ammo,charge:s.charge,side:camera.side,fov:v.camera.fov,pos:hero.p,
 bots:s.bots.pool.filter(a=>a.active).map(a=>[a.spec.name,a.state,a.hp,a.p.x,a.p.z]),
 ...v.renderer.info.memory,programs:v.renderer.info.programs.length}
})
async function start(level,count=0){
 await click('Training facility')
 await p.locator('select').first().selectOption(String(level))
 await p.locator('select').last().selectOption(String(count))
 await click('Start training')
 await until(()=>qa.sim.time>.45)
 const r=await read();console.log('start',r.level,r.units,r.hp)
 assert.equal(r.units,count||[3,5,7][level]);assert.equal(r.hp,[145,115,100][level])
 assert.equal(r.state,'Game');assert.equal(r.score,0)
}
// Only rotate the normal camera. No changes to health, hit tests, time or score.
async function faceNext(){
 return p.evaluate(()=>{
   const {sim:s,camera,hero}=qa
   const a=s.bots.pool.find(a=>a.active&&a.hp)
   if(!a)return false
   const dx=a.p.x-hero.p.x,dz=a.p.z-hero.p.z
   const d=Math.hypot(dx,dz)
   const yaw=Math.atan2(-dx,-dz)+Math.asin(.68*camera.side/d)
   const pitch=Math.atan2(hero.p.y+1.52-a.p.y,Math.sqrt(d*d-.68*.68))
   camera.look((camera.yaw-yaw)/.002,(pitch-camera.pitch)/.002,1)
   return true
 })
}
try{
 await p.goto('http://127.0.0.1:5197/?test')
 await until(()=>window.qa,30000);await wait(620);await snap('menu')
 await click('Controls');await snap('controls');await click('Back')
 await click('Settings')
 for(const field of ['Music','Master volume','Sound effects','Dialogue','Ambient','Aim sensitivity','Field of view']){
   await p.locator('label').filter({hasText:field}).locator('input').press('ArrowLeft')
 }
 await p.locator('label').filter({hasText:'Camera shake'}).locator('input').press('Home')
 assert(await p.evaluate(()=>qa.cfg.shake===0&&qa.cfg.effects<.85&&qa.cfg.dialogue<.83&&qa.cfg.ambient<.78&&qa.cfg.aimSpeed<.63))
 await snap('settings');await click('Back');await click('Free exploration');await wait(630)
 await snap('exploration')
 await key('3');await key('q');await p.mouse.click(500,400)
 assert(await p.evaluate(()=>!qa.sim.active&&!qa.kit.mount.visible&&qa.camera.side===1))
 await key('Escape');await click('Main menu')
 await start(1);await snap('facility')
 await p.mouse.down(right);await until(()=>qa.camera.aim>.98)
 let r=await read();assert(r.aim&&r.fov<43);await snap('aim')
 await p.mouse.down();await until(()=>qa.sim.remaining===4)
 await p.mouse.up();await snap('impact')
 r=await read();assert(r.score>=470&&r.ammo[0]<=10)
 await key('r');await until(()=>qa.sim.charge>0);await wait(380);await snap('recharge')
 await until(()=>qa.sim.ammo[0]===12)
 await key('2');await wait(500);assert.equal((await read()).slot,1)
 await key('q');await wait(520);assert.equal((await read()).side,-1)
 await snap('left-shoulder')
 await key('q');await wait(500)
 await p.mouse.down();await until(()=>qa.sim.ammo[1]<31)
 await snap('pulses')
 await p.mouse.up();await key('3');await wait(510);await snap('eclipse')
 await p.mouse.up(right)
 await p.keyboard.down('c');await wait(420);assert(await p.evaluate(()=>qa.hero.crouch));await snap('crouch')
 await p.keyboard.up('c')
 await key('Escape');r=await read();await wait(410)
 assert.equal(r.state,'Paused');assert.equal((await read()).time,r.time)
 await click('Resume');await until(()=>qa.state==='Game')
 await p.keyboard.down('s');await until(()=>qa.hero.p.z>12.46);await p.keyboard.up('s');await wait(210)
 assert(await p.evaluate(()=>qa.v.camera.position.z<12.92))
 await key('Escape');await click('Restart')
 await until(()=>qa.sim.time>.2)
 r=await read();assert.equal(r.hp,115);assert.equal(r.units,5);assert.equal(r.score,0)
 await p.keyboard.down('w');await until(()=>qa.hero.p.z<6.65);await p.keyboard.up('w')
 await wait(180);await snap('archetypes')
 const old=await read();await wait(500);r=await read()
 assert(r.bots.some((a,i)=>a[3]!==old.bots[i][3]||a[4]!==old.bots[i][4]))
 assert(await p.evaluate(()=>qa.hall.children.some(o=>o.isGroup&&o.children[0]?.rotation.z)))
 await p.mouse.down();await until(()=>qa.sim.empty>0);await p.mouse.up()
 assert.equal((await read()).ammo[0],0);await snap('empty')
 await key('Escape');await click('Main menu')
 await start(2)
 await until(()=>qa.sim.hurt>0,15000)
 await snap('damage')
 assert((await read()).hp<100)
 await until(()=>qa.state==='Simulation failed',45000)
 await snap('defeat');assert.equal((await read()).hp,0)
 await click('Restart');await wait(500)
 for(let i=0;i<6;i++){
   await key('Escape');await click('Restart');await until(()=>qa.sim.time>.36)
   const a=await read()
   report.sessions.push([a.units,a.geometries,a.textures,a.programs])
   assert.equal(a.units,7);assert.equal(a.hp,100)
 }
 console.log('Restart resources',report.sessions)
 assert.deepEqual(report.sessions.at(-1),report.sessions[0])
 await key('Escape');await click('Main menu')
 await start(0)
 await key('3');await p.mouse.down(right);await wait(490)
 for(let i=0;i<5&&await faceNext();i++){
   await wait(50);await p.mouse.down();await wait(48);await p.mouse.up()
   if(i===1)await snap('action')
   await wait(730)
 }
 await p.mouse.up(right)
 console.log('clear',await read())
 await until(()=>qa.state==='Training complete')
 await snap('complete');r=await read();assert.equal(r.units,0);assert(r.score>2600)
 report.easyScore=r.score
 await click('Main menu');await click('Settings')
 await p.locator('select').first().selectOption('0')
 await p.locator('select').last().selectOption('0')
 await click('Back');await start(1,8)
 await p.mouse.down(right);await p.mouse.down();await wait(580);await p.mouse.up();await p.mouse.up(right)
 assert(await p.evaluate(()=>qa.cfg.quality===0&&qa.cfg.fx===0&&qa.sim.ammo[0]<12))
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
 await click('Resume');await wait(370)
 assert(await p.evaluate(()=>!qa.sim.trigger&&!qa.sim.aim))
 await key('Escape');await click('Main menu');await click('Free exploration');await wait(570)
 assert(await p.evaluate(()=>qa.hero.p.x<1&&!qa.sim.active&&!qa.hall.visible&&!qa.kit.mount.visible))
 assert.deepEqual(report.errors,[])
 await writeFile('docs/stage3/sessions.json',JSON.stringify(report,null,2))
 console.log('Training passed',report)
}finally{console.log('Last state',await read().catch(()=>null),report.errors);await browser.close()}
