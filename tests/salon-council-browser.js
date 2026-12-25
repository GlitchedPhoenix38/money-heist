// Seeded actual gameplay at the artists’ table, using native public controls.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {campaign} from '../src/missions/campaign.js'
import {definitions,masqueradeDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
for(const d of definitions.slice(0,4)){const r=campaign(d);r.begin(0,{hp:d.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)});while(r.current()){const o=r.current();assert(o.type==='choice'?r.choose(o.id,o.options[0]):r.emit(o.type,o.id))}r.finish()}
const r=campaign(def);r.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
while(r.current().id!=='constellation'){const o=r.current();assert(o.type==='choice'?r.choose(o.id,o.id==='record'?'letter':'listen'):r.emit(o.type,o.id))}
assert(r.save([-49.4,.032,12.8],[['vale',9.94,0,11.42,0],...r.castPositions]))
const key='meridian.mission.v1.'+def.id+'.checkpoint',initial=storage.get(key)
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}})
let browser,page;const errors=[]
try{
 await server.listen();browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--mute-audio']}:{channel:'chrome'})
 page=await browser.newPage({viewport:{width:640,height:440},reducedMotion:'reduce'})
 page.setDefaultTimeout(90000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(entries=>{if(sessionStorage.getItem('salon-seed'))return;sessionStorage.setItem('salon-seed','1');for(const [k,v] of entries)localStorage.setItem(k,v);localStorage.setItem('meridian-settings',JSON.stringify({quality:0,shadow:0,scale:.65,density:0,volume:0,fx:0,missionLevel:0}))},[...storage])
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:90000,polling:100})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?test')
 await wait(()=>window.qa&&document.querySelector('#load').hidden)
 if(process.env.SALON_LOGIC_ONLY==='1')await page.evaluate(()=>{qa.v.renderer.render=()=>{};qa.cast.photo=()=>''})
 await page.getByRole('button',{name:'Continue story',exact:true}).click()
 const open=async()=>{await wait(()=>qa.operation.run.current()?.id==='constellation'&&!document.querySelector('#prompt').hidden);await page.keyboard.press('e');await page.getByRole('dialog',{name:'Rose Salon conversation'}).waitFor()}
 await open()
 const panel=page.getByRole('dialog',{name:'Rose Salon conversation'}),act=id=>panel.locator('[data-action="'+id+'"]').click()
 await act('talk-author');await act('reply-display');assert.match(await panel.locator('.salonVoice').innerText(),/keeping that letter private/)
 assert(await panel.locator('[data-action="finish"]').isDisabled())
 await page.keyboard.press('Escape');await panel.waitFor({state:'hidden'});assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),initial)
 await open();await act('talk-curator');await act('reply-confirm');assert.match(await panel.locator('.salonVoice').innerText(),/hear both people/)
 await act('talk-artist');await act('reply-credit');await act('talk-author');await act('reply-return');await act('talk-curator');await act('reply-confirm')
 await act('finish');await wait(()=>qa.operation.run.current()?.id==='return'&&!qa.operation.modal)
 const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert(saved.done.includes('constellation'));assert.deepEqual(saved.choices,{record:'letter',clarify:'listen'})
 assert.deepEqual(errors,[]);console.log('PASS actual Rose Salon: refusal, curator dependency, cancellation preserves bytes, completed agreement advances and prior choices remain; seeded software-browser fixture')
}catch(e){console.error('last state',await page?.evaluate(()=>({state:window.qa?.state,current:window.qa?.operation.run.current()?.id})).catch(()=>null));throw e}finally{await browser?.close();await server.close()}
