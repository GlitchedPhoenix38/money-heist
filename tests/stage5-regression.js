// Deterministic campaign and energy-combat regression; not a replacement for browser playthroughs.
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {campaign} from '../src/missions/campaign.js'
import {dawn} from '../src/missions/dawn.js'
import {combat} from '../src/training/combat.js'
import {center,kits,levels} from '../src/training/config.js'
import {physics} from '../src/physics/world.js'

const store=new Map()
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
function emit(run,id){
 const obj=dawn.objectives.find(o=>o.id===id)
 return run.emit(obj.type,id)
}
const required=dawn.objectives.filter(o=>!o.optional)
for(let level=0;level<dawn.levels.length;level++){
 for(const bonuses of [false,true]){
   let run=campaign(dawn)
   run.begin(level,{hp:dawn.levels[level].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
   assert.equal(emit(run,'seal'),undefined,'required objectives cannot be skipped')
   assert.equal(emit(run,'tempo'),undefined,'bonus requires Prism')
   assert.equal(emit(run,'letter'),undefined,'letter requires gallery')
   assert.throws(()=>run.finish(),/unfinished/)
   for(const obj of required){
     assert.equal(run.current().id,obj.id)
     assert(emit(run,obj.id),obj.id)
     assert.equal(emit(run,obj.id),undefined,'repeated objectives must not score twice')
     if(obj.id==='prism'){
       run.data.remaining=bonuses?dawn.levels[level].seconds:0
       if(bonuses)assert(emit(run,'tempo'))
     }
     if(obj.id==='gallery'&&bonuses)assert(emit(run,'letter'))
     if(obj.id==='tide')assert.equal(emit(run,'tempo'),undefined,'expired bonus cannot be collected')
     if(obj.id==='sun')assert.equal(emit(run,'letter'),undefined,'late letter not available')
     if(obj.id==='notes'){
       run.save([0,-4.5,-30],[['vale',1,0,4,0]])
       const expected=structuredClone(run.data)
       run.data.hp=1;run.data.elapsed=99
       run=campaign(dawn)
       assert(run.saved)
       assert.deepEqual(run.restore(),expected,'checkpoint must restore snapshot, not unsaved mutations')
     }
   }
   run.data.elapsed=100
   run.data.arcade=4000
   const stats=run.stats()
   assert.equal(stats.count,12)
   assert.equal(stats.opts,bonuses?2:0)
   assert.equal(stats.loot,bonuses?6400:5500)
   assert.equal(stats.total,stats.loot+4000+(bonuses?1200:0))
   assert.match(stats.rating,bonuses?/^S /:/^C /)
   const before=run.best
   run.finish()
   const fresh=campaign(dawn)
   assert(!fresh.saved)
   assert.equal(fresh.best,Math.max(before,stats.total))
 }
}
console.log('All three mission difficulties: objective order, bonuses, retry snapshot, score and best passed')

const phys=await physics()
try{
 phys.box(center,-.5,0,26,1,32)
 const hero={p:new Vector3(center,0,10),crouch:false}
 phys.reset(hero.p)
 const events=[]
 const sim=combat(phys,[],type=>events.push(type))
 const cam=new PerspectiveCamera()
 cam.position.copy(hero.p).add(new Vector3(0,1.5,0))
 const origin=cam.position.clone()
 const tick=(n,aim=false)=>{
   for(let i=0;i<n;i++){
     const target=sim.bots.pool.find(a=>a.active&&a.hp)
     if(aim&&target)cam.lookAt(target.p)
     sim.tick(1/90,hero,cam,origin)
   }
 }
 for(let level=0;level<levels.length;level++){
   sim.start({difficulty:level,count:0})
   assert.equal(sim.remaining,levels[level].count)
   assert.equal(sim.hp,levels[level].tolerance)
   assert.deepEqual(sim.ammo,kits.map(k=>k.capacity))
   assert.equal(sim.score,0)
 }
 sim.start({difficulty:1,count:1})
 sim.trigger=true;tick(1,true);sim.trigger=false
 assert.equal(sim.ammo[0],11)
 assert(sim.bots.pool[0].hp<sim.bots.pool[0].max,'normal energy pulse hits aimed drone')
 sim.recharge();assert(sim.charge>0)
 tick(100);assert.equal(sim.ammo[0],12);assert.equal(sim.charge,0)
 sim.select(2);tick(40)
 sim.trigger=true;tick(100,true);sim.trigger=false
 assert.equal(sim.remaining,0)
 assert.equal(sim.ending,'Training complete')
 assert(sim.score>0)
 assert(events.includes('down')&&events.includes('full'))
 sim.start({difficulty:2,count:7})
 // No shots: real AI and orb collision drive the defeat state.
 for(let i=0;i<90*90&&!sim.ending;i++)tick(1)
 assert.equal(sim.hp,0)
 assert.equal(sim.ending,'Simulation failed')
 sim.start({difficulty:1,count:5})
 assert.equal(sim.ending,'')
 assert.equal(sim.hp,115)
 assert.equal(sim.remaining,5)
 assert.equal(sim.score,0)
 assert(sim.orbs.every(o=>!o.live))
 sim.stop()
 assert(!sim.active&&sim.bots.pool.every(a=>!a.active&&!a.body))
 console.log('All three training difficulties, aimed hit, recharge, completion, defeat and reset passed')
}finally{phys.dispose()}
