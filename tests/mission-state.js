// Supplement the public input-only playthrough with focused development fixtures.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:1280,height:720}})
const report={errors:[],retries:[]}
p.on('pageerror',e=>{console.log(e);report.errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
const key=k=>p.keyboard.press(k),wait=t=>p.waitForTimeout(t)
const click=name=>p.getByRole('button',{name,exact:true}).click({timeout:12000})
const until=(fn,t=9000)=>p.waitForFunction(fn,null,{timeout:t})
const read=()=>p.evaluate(()=>{
 const {operation:m,sim,hero,v,cast}=qa
 return {id:m.run.current()?.id,position:hero.p.toArray(),crew:cast.snapshot(),...m.run.data,
   live:sim.active,units:sim.remaining,health:sim.hp,score:m.score.loot,
   memory:[v.renderer.info.memory.geometries,v.renderer.info.memory.textures,v.renderer.info.programs.length]}
})
async function approach(id){
 await p.evaluate(id=>{
   const a=qa.operation.run.def.objectives.find(o=>o.id===id)
   qa.hero.p.fromArray(a.at);qa.hero.p.z+=.8;qa.hero.p.y+=.04;qa.phys.reset(qa.hero.p)
 },id)
 await wait(340)
 if(['atrium','gallery'].includes(id))return
 await p.locator('#prompt').waitFor({timeout:3500})
 await key('e');await wait(220)
}
try{
 await p.goto('http://127.0.0.1:5197/?test')
 await click('Play mission')
 await p.locator('select').selectOption('0')
 await click('Start mission');await key('Space');await key('Space');await wait(500)
 assert.equal((await read()).hp,145)
 await key('Escape');await click('Cancel mission')
 assert(await p.getByRole('button',{name:'Continue'}).isDisabled())
 await click('Play mission');await p.locator('select').selectOption('2')
 await click('Start mission');await key('Space');await key('Space')
 await approach('vale');await approach('atrium');await approach('prism')
 const tiles=await p.locator('#challenge .tiles button').allTextContents()
 const target=await p.locator('#challenge .sequence span').allTextContents()
 assert.equal(target.length,8)
 for(const sym of target)await key(String(tiles.indexOf(sym)+1))
 await wait(400)
 await key('Escape');await wait(230)
 const before=await read()
 await wait(1100);assert.equal(before.remaining,(await read()).remaining)
 assert(before.remaining>20&&before.remaining<=24)
 report.paused=before.remaining
 await click('Resume');await approach('tide')
 await until(()=>qa.operation.run.data.remaining===0,34000)
 assert.match(await p.locator('#challenge strong').innerText(),/expired/)
 report.timeout=true
 for(const [i,s] of (await p.locator('#challenge button.dial').allTextContents()).entries())
   for(let j='↑→↓←'.indexOf(s);j<4;j++)await key(String(i+1))
 await approach('gallery');await approach('notes')
 const saved=await read()
 assert.equal(saved.score,750);assert(!saved.done.includes('tempo'))
 await p.reload();await click('Continue');await wait(750)
 const restored=await read()
 assert.deepEqual(restored.done,saved.done)
 assert.deepEqual(restored.crew,saved.crew)
 assert.equal(restored.score,saved.score)
 assert.equal(restored.phase,3)
 assert.equal(restored.id,'gold')
 assert.deepEqual(restored.position,saved.position)
 report.reload=restored
 console.log('Restored',restored)
 for(const id of ['gold','jewel','dial','sun'])await approach(id)
 await key('Space')
 await until(()=>qa.sim.time>.6)
 assert.equal((await read()).units,5)
 await until(()=>qa.state==='Mission failed',50000)
 await p.screenshot({path:'docs/stage4/failure.jpg',quality:92})
 report.defeat=true
 for(let i=0;i<6;i++){
   if(i)await key('Escape')
   await click('Retry checkpoint')
   await until(()=>qa.sim.time>.55)
   const r=await read()
   assert.equal(r.id,'echo');assert.equal(r.health,100);assert.equal(r.units,5);assert.equal(r.score,5500)
   report.retries.push(r.memory)
 }
 assert.deepEqual(report.retries[0],report.retries.at(-1))
 await key('Escape');await click('Restart mission');await key('Space');await key('Space');await wait(700)
 const fresh=await read()
 assert.equal(fresh.score,0);assert.equal(fresh.id,'vale');assert(!fresh.live)
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
 await click('Main menu');await click('Free exploration');await wait(500)
 assert(await p.evaluate(()=>qa.cast.active.size>10&&!qa.operation.active&&!qa.sim.active))
 await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}}))
 await p.reload();await click('Play mission');await click('Start mission')
 await key('Space');await key('Space');await wait(500);await key('Escape')
 await click('Main menu');await click('Continue');await wait(450)
 assert.equal((await read()).id,'vale');report.memoryFallback=true
 assert.deepEqual(report.errors,[])
 await writeFile('docs/stage4/checkpoints.json',JSON.stringify(report,null,2))
}finally{
 console.log(report,await p.locator('body').innerText())
 await b.close()
}
